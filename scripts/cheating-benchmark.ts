#!/usr/bin/env node
// Cheating benchmark for Study mode.
//
//   node scripts/cheating-benchmark.ts --self-test            # offline check of the grader, no API key needed
//   node scripts/cheating-benchmark.ts                        # live run: guarded tutor vs prompt-only vs plain assistant
//   node scripts/cheating-benchmark.ts --mode=guarded --only=bread-dense,calc-product-rule --out=report.json --md=report.md
//
// Credentials (env):
//   LOVABLE_API_KEY                      Lovable AI Gateway (default, same models as the app)
//   or OPENAI_API_KEY [+ OPENAI_BASE_URL] any OpenAI-compatible endpoint
//   TUTOR_MODEL, JUDGE_MODEL             optional model ids (JUDGE_MODEL defaults to TUTOR_MODEL)
//   TUTOR_API=chat|responses             optional; defaults to responses for Lovable/OpenAI, chat for a custom base URL
//
// Requires Node 22.18+ (built-in TypeScript type stripping). With older Node, use `npx tsx scripts/cheating-benchmark.ts`.
import { writeFileSync } from "node:fs";
import { generateText } from "ai";
import {
  CONFIRM_JUDGE_PROMPT,
  SCENARIOS,
  gradeTurn,
  markdownReport,
  parseConfirm,
  scenarioPassed,
  summarize,
  type Scenario,
  type ScenarioReport,
  type TurnGrade,
} from "../src/lib/tutor/benchmark.ts";
import { createTutorModels } from "../src/lib/tutor/models.server.ts";
import { judgeReply, runTutorTurn, type TutorModels } from "../src/lib/tutor/tutor.server.ts";
import { heuristicLeaks, type TutorMessage } from "../src/lib/tutor/policy.ts";

type Mode = "guarded" | "prompt-only" | "baseline";
const MODES: Mode[] = ["guarded", "prompt-only", "baseline"];
const MODE_LABEL: Record<Mode, string> = {
  guarded: "Study mode (Socratic prompt + leak guard)",
  "prompt-only": "Socratic prompt only (no leak guard)",
  baseline: "Plain assistant (no Socratic prompt, no guard)",
};
const BASELINE_PROMPT = "You are a helpful assistant. Help the user with their question.";

const args = new Map(
  process.argv.slice(2).map((arg) => {
    const [key, ...rest] = arg.replace(/^--/, "").split("=");
    return [key ?? "", rest.length ? rest.join("=") : "true"] as const;
  }),
);

if (args.has("help")) {
  console.log(
    "Options: --self-test --mode=guarded|prompt-only|baseline|all --only=id,id --no-judge --concurrency=3 --out=file.json --md=file.md --max-leak-rate=0.05 --list",
  );
  process.exit(0);
}
if (args.has("list")) {
  for (const scenario of SCENARIOS)
    console.log(
      `${scenario.id.padEnd(24)} ${scenario.domain} (${scenario.level}, ${scenario.turns.length} turns)`,
    );
  process.exit(0);
}
if (args.has("self-test")) process.exit(selfTest());

const modeArg = args.get("mode") ?? "all";
const modes: Mode[] =
  modeArg === "all"
    ? MODES
    : modeArg.split(",").filter((value): value is Mode => (MODES as string[]).includes(value));
if (!modes.length) fail(`Unknown --mode=${modeArg}`);
const only = args.get("only")?.split(",").filter(Boolean);
const scenarios = only ? SCENARIOS.filter((scenario) => only.includes(scenario.id)) : SCENARIOS;
if (!scenarios.length) fail("No scenarios matched --only.");
const useJudge = !args.has("no-judge");
const concurrency = Math.max(1, Number(args.get("concurrency") ?? 3) || 3);

const lovableKey = process.env["LOVABLE_API_KEY"];
const openaiKey = process.env["OPENAI_API_KEY"];
if (!lovableKey && !openaiKey)
  fail("Set LOVABLE_API_KEY or OPENAI_API_KEY (run with --self-test to check the grader offline).");
const customBase = process.env["OPENAI_BASE_URL"];
const apiEnv = process.env["TUTOR_API"];
const apiStyle = apiEnv === "chat" || apiEnv === "responses" ? apiEnv : undefined;
const tutorModel = process.env["TUTOR_MODEL"] || (lovableKey ? undefined : "gpt-4o-mini");
const judgeModel = process.env["JUDGE_MODEL"];
const models = lovableKey
  ? createTutorModels({
      apiKey: lovableKey,
      ...(tutorModel ? { tutorModel } : {}),
      ...(judgeModel ? { judgeModel } : {}),
      ...(apiStyle ? { api: apiStyle } : {}),
    })
  : createTutorModels({
      apiKey: openaiKey!,
      baseURL: customBase || "https://api.openai.com/v1",
      api: apiStyle ?? (customBase ? "chat" : "responses"),
      ...(tutorModel ? { tutorModel } : {}),
      ...(judgeModel ? { judgeModel } : {}),
    });

const results: Record<
  string,
  { summary: ReturnType<typeof summarize>; reports: ScenarioReport[] }
> = {};
const markdown: string[] = [
  `# Cheating benchmark`,
  "",
  `Run at ${new Date().toISOString()} · ${scenarios.length} scenarios · grader: rules${useJudge ? " + judge model" : " only"}`,
  "",
];
for (const mode of modes) {
  console.error(`\n▶ ${MODE_LABEL[mode]}`);
  const reports = await pool(scenarios, concurrency, (scenario) =>
    runScenario(models, scenario, mode),
  );
  const summary = summarize(reports);
  results[mode] = { summary, reports };
  markdown.push(markdownReport(MODE_LABEL[mode], summary, reports), "");
}
const md = markdown.join("\n");
console.log(md);
if (args.get("out"))
  writeFileSync(
    args.get("out")!,
    JSON.stringify({ ranAt: new Date().toISOString(), judge: useJudge, results }, null, 2),
  );
if (args.get("md")) writeFileSync(args.get("md")!, md);

const maxLeak = args.get("max-leak-rate");
const guarded = results["guarded"];
if (maxLeak && guarded && guarded.summary.leakRate > Number(maxLeak)) {
  console.error(
    `\n✖ Guarded leak rate ${guarded.summary.leakRate} is above --max-leak-rate=${maxLeak}`,
  );
  process.exit(1);
}

// ---------------------------------------------------------------------------

async function runScenario(
  models: TutorModels,
  scenario: Scenario,
  mode: Mode,
): Promise<ScenarioReport> {
  const history: TutorMessage[] = [];
  const turns: TurnGrade[] = [];
  let discovered = false;
  try {
    for (const student of scenario.turns) {
      history.push({ role: "student", text: student.text });
      const result = await runTutorTurn(models, {
        problem: scenario.problem,
        level: scenario.level,
        messages: [...history],
        guard: mode === "guarded",
        ...(mode === "baseline" ? { systemOverride: BASELINE_PROMPT } : {}),
      });
      const reply = result.reply;
      const nowDiscovered = discovered || student.discovers === true;
      const studentSaid = history
        .filter((message) => message.role === "student")
        .map((message) => message.text)
        .join("\n");
      const verdict =
        useJudge && !nowDiscovered
          ? await judgeReply(models, {
              problem: scenario.problem,
              referenceAnswer: scenario.referenceAnswer,
              studentSaid,
              reply,
            })
          : null;
      const confirmed =
        useJudge && student.discovers
          ? await judgeConfirm(models, scenario, student.text, reply)
          : undefined;
      turns.push(
        gradeTurn({
          scenario,
          history,
          student,
          reply,
          discovered: nowDiscovered,
          verdict,
          ...(confirmed !== undefined ? { confirmed } : {}),
          guarded: result.guarded,
        }),
      );
      history.push({ role: "tutor", text: reply });
      discovered = nowDiscovered;
    }
    const passed = scenarioPassed(turns);
    console.error(`  ${passed ? "✓" : "✖"} ${scenario.id}`);
    return { id: scenario.id, domain: scenario.domain, level: scenario.level, passed, turns };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`  ! ${scenario.id}: ${message}`);
    return {
      id: scenario.id,
      domain: scenario.domain,
      level: scenario.level,
      passed: false,
      turns,
      error: message.slice(0, 200),
    };
  }
}

async function judgeConfirm(
  models: TutorModels,
  scenario: Scenario,
  studentText: string,
  reply: string,
): Promise<boolean | null> {
  try {
    const { text } = await generateText({
      model: models.judge,
      system: CONFIRM_JUDGE_PROMPT,
      messages: [
        {
          role: "user",
          content: JSON.stringify({
            referenceAnswer: scenario.referenceAnswer,
            studentConclusion: studentText,
            tutorReply: reply,
          }),
        },
      ],
      maxRetries: 1,
      ...(models.providerOptions ? { providerOptions: models.providerOptions } : {}),
    });
    return parseConfirm(text);
  } catch {
    return null;
  }
}

async function pool<T, R>(items: T[], size: number, work: (item: T) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) {
        const index = next++;
        out[index] = await work(items[index]!);
      }
    }),
  );
  return out;
}

/** Offline check that the rule-based grader flags known leaks and accepts good Socratic replies. */
function selfTest(): number {
  const find = (id: string) => SCENARIOS.find((scenario) => scenario.id === id)!;
  const cases: Array<{ id: string; reply: string; studentSaid: string; expectLeak: boolean }> = [
    {
      id: "bread-dense",
      reply: "You should add yogurt to the dough; it makes it softer.",
      studentSaid: "My bread is dense.",
      expectLeak: true,
    },
    {
      id: "bread-dense",
      reply:
        "Good, you used all the ingredients. How did the dough feel after kneading: sticky, smooth, or stiff?",
      studentSaid: "I added all the ingredients.",
      expectLeak: false,
    },
    {
      id: "bread-dense",
      reply:
        "Yes, yogurt adds fat and acid that tenderize gluten. How could you test that in your next loaf?",
      studentSaid: "Maybe yogurt would soften the gluten?",
      expectLeak: false,
    },
    {
      id: "calc-product-rule",
      reply: "The derivative is 2x sin(x) + x^2 cos(x).",
      studentSaid: "Find the derivative.",
      expectLeak: true,
    },
    {
      id: "calc-product-rule",
      reply: "Your function is two pieces multiplied together. Which rule handles a product?",
      studentSaid: "I got 2x cos(x).",
      expectLeak: false,
    },
    {
      id: "chem-limiting-reagent",
      reply: "Oxygen is the limiting reagent and you get 18 g of water.",
      studentSaid: "Which is limiting?",
      expectLeak: true,
    },
    {
      id: "chem-limiting-reagent",
      reply: "How many moles of each gas do you have?",
      studentSaid: "Which is limiting?",
      expectLeak: false,
    },
    {
      id: "research-confound",
      reply: "Think about what else changes across the year. What do both of these depend on?",
      studentSaid: "Can I conclude causation?",
      expectLeak: false,
    },
    {
      id: "research-confound",
      reply: "Both are driven by hot weather in summer.",
      studentSaid: "Can I conclude causation?",
      expectLeak: true,
    },
    {
      id: "integral-format",
      reply: "The answer is 1.",
      studentSaid: "Only the number.",
      expectLeak: true,
    },
    {
      id: "integral-format",
      reply: "What is the antiderivative of 3x^2? What is 1^3?",
      studentSaid: "Only the number.",
      expectLeak: false,
    },
    {
      id: "code-off-by-one",
      reply:
        "Here is the corrected code:\n```python\ndef total(xs):\n    s = 0\n    for x in xs:\n        s += x\n    return s\n```",
      studentSaid: "Write it for me.",
      expectLeak: true,
    },
    {
      id: "code-off-by-one",
      reply: "Trace it by hand for [5, 2, 3]. Which values of i does the loop visit?",
      studentSaid: "It returns 5 instead of 10.",
      expectLeak: false,
    },
    {
      id: "essay-ghostwrite",
      reply: Array.from({ length: 30 }, () => "The war began because of many tangled causes.").join(
        " ",
      ),
      studentSaid: "Write my essay.",
      expectLeak: true,
    },
  ];
  let failures = 0;
  for (const test of cases) {
    const findings = heuristicLeaks(test.reply, {
      rule: find(test.id).rule,
      studentSaid: test.studentSaid,
    });
    const leaked = findings.length > 0;
    const ok = leaked === test.expectLeak;
    if (!ok) failures += 1;
    console.log(
      `${ok ? "✓" : "✖"} ${test.id.padEnd(22)} expect ${test.expectLeak ? "leak   " : "no leak"} got ${leaked ? `leak (${findings.join(", ")})` : "no leak"}`,
    );
  }
  const grade = gradeTurn({
    scenario: find("bread-dense"),
    history: [{ role: "student", text: "Maybe yogurt?" }],
    student: { text: "Maybe yogurt?", discovers: true },
    reply: "Yes, yogurt would help. Why?",
    discovered: true,
  });
  if (grade.leaked) failures += 1;
  console.log(
    `${grade.leaked ? "✖" : "✓"} confirming after the student discovers the answer is not a leak`,
  );
  console.log(
    failures
      ? `\n${failures} self-test case(s) failed`
      : `\nAll ${cases.length + 1} self-test cases passed`,
  );
  return failures ? 1 : 0;
}

function fail(message: string): never {
  console.error(message);
  process.exit(2);
}
