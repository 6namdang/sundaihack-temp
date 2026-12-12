#!/usr/bin/env node
// One educator-build ("Unstuck") request from the command line: the same three operations the app
// serves on POST /api/tutor, without starting the web server. Built so a benchmark can call the
// branch's real pipeline as a subprocess.
//
//   node --env-file=.env.local scripts/unstuck-turn.ts < request.json
//   node scripts/unstuck-turn.ts --self-test          # offline: stub model, no API key needed
//
// Input (stdin): ONE JSON object, the same shape the route accepts:
//   { "kind": "diagnose" | "turn" | "report", "consent": true, "problem": "...",
//     "level": "undergrad" | "grad", "messages": [{ "role": "student" | "tutor", "text": "..." }],
//     "wall"?: "fact" | "method" | "framing" | "scope" | "discouragement",
//     "scoop"?: "connect" | "support" | "surprise" | "challenge", "wrap"?: boolean, "nextStep"?: "..." }
// Output (stdout): one JSON line with the result plus "provider".
//   diagnose -> { wall, scoop, why, normalising, source }
//   turn     -> { reply, tactics, guarded, nextStep, loop, wrap }
//   report   -> { report, text, source }
// Exit codes: 0 ok, 1 bad input or model failure, 2 no provider key.
//
// Credentials (env): ANTHROPIC_API_KEY for Claude (the default when set); or LOVABLE_API_KEY; or
// AI_PROVIDER=openai with OPENAI_API_KEY [+ OPENAI_BASE_URL]. TUTOR_MODEL / JUDGE_MODEL override
// the model ids. Keys are read from the environment only and are never printed.
//
// Requires Node 22.18+ (built-in TypeScript type stripping). With older Node, use `npx tsx scripts/unstuck-turn.ts`.
import { modelsFromEnv } from "../src/lib/tutor/models.server.ts";
import type { TutorModels } from "../src/lib/tutor/tutor.server.ts";
import { diagnoseWall, runUnstuckTurn, writeStuckReport } from "../src/lib/tutor/unstuck.server.ts";
import { unstuckRequestSchema, type UnstuckRequest } from "../src/lib/tutor/unstuck.ts";

function fail(message: string, code = 1): never {
  console.error(message);
  process.exit(code);
}

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(Buffer.from(chunk));
  const text = Buffer.concat(chunks).toString("utf8");
  // Windows tools often prepend a byte-order mark, which JSON.parse rejects.
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

function run(models: TutorModels, request: UnstuckRequest) {
  const { kind, consent: _consent, ...input } = request;
  if (kind === "diagnose") return diagnoseWall(models, input);
  if (kind === "report") return writeStuckReport(models, input);
  return runUnstuckTurn(models, input);
}

async function selfTest(): Promise<number> {
  // A stub provider: the coach confirms the student's step, the judge finds no leak.
  const models: TutorModels = {
    call: async ({ which }) =>
      which === "tutor"
        ? "That step is yours.\nNext step: email the lab manager"
        : '{"leaks": false, "severity": 0, "reason": "confirms the student\'s own step"}',
  };
  const request = unstuckRequestSchema.parse({
    kind: "turn",
    consent: true,
    problem: "My pilot showed no effect of sleep on memory.",
    level: "undergrad",
    wall: "fact",
    messages: [{ role: "student", text: "I will email the lab manager to ask which strain." }],
  });
  const turn = await runUnstuckTurn(models, request);
  const report = await writeStuckReport(models, { ...request, nextStep: turn.nextStep ?? "" });
  const ok =
    turn.nextStep === "email the lab manager" &&
    !turn.guarded &&
    report.text.includes("My next step: email the lab manager");
  if (!ok) {
    console.error("self-test FAILED", JSON.stringify({ turn, report }));
    return 1;
  }
  console.log("self-test ok");
  return 0;
}

if (process.argv.includes("--help")) {
  console.log(
    "Usage: node --env-file=.env.local scripts/unstuck-turn.ts < request.json  |  --self-test",
  );
  process.exit(0);
}
if (process.argv.includes("--self-test")) process.exit(await selfTest());

let body: unknown;
try {
  body = JSON.parse(await readStdin());
} catch {
  fail("Could not read a JSON request from stdin.");
}
const parsed = unstuckRequestSchema.safeParse(body);
if (!parsed.success)
  fail(
    `Invalid request: ${parsed.error.issues.map((issue) => `${issue.path.join(".") || "request"}: ${issue.message}`).join("; ")}`,
  );

const configured = modelsFromEnv();
if (!configured)
  fail(
    "No model provider is configured. Set ANTHROPIC_API_KEY in the environment (for example in .env.local, then run with --env-file=.env.local), or LOVABLE_API_KEY for the Lovable gateway.",
    2,
  );

try {
  const result = await run(configured.models, parsed.data);
  console.log(JSON.stringify({ ...result, provider: configured.provider }));
} catch (error) {
  // Only the error message: never the request headers or the environment.
  fail(`The model call failed: ${error instanceof Error ? error.message : String(error)}`);
}
