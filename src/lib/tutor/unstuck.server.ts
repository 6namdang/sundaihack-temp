// Server side of the educator build. Three operations, all on POST /api/tutor:
//   diagnose -> which wall, which scoop, one line of why (keyword fallback if the model fails)
//   turn     -> one coach reply through the same draft -> check -> rewrite -> fallback guard as Study mode
//   report   -> the stuck report for the mentor, from the student's own words
// Nothing is stored. Model failures degrade to rule-based answers where one exists.
import { detectCheatTactics } from "./policy.ts";
import { callModel, runTutorTurn, type TutorModels } from "./tutor.server.ts";
import {
  DIAGNOSE_PROMPT,
  REPORT_PROMPT,
  UNSTUCK_JUDGE_PROMPT,
  WALL_SCOOP,
  WRAP_AFTER_STUDENT_TURNS,
  detectLoop,
  diagnosisFor,
  extractNextStep,
  fallbackReport,
  formatStuckReport,
  guessWall,
  parseDiagnosis,
  parseStuckReport,
  reportInput,
  studentTurns,
  unstuckInstructions,
  type Diagnosis,
  type StuckReportResult,
  type UnstuckRequest,
  type UnstuckTurnResult,
} from "./unstuck.ts";
import {
  ROUTE_PROMPT,
  TOOLS_INSTRUCTION,
  coachTools,
  parseSlumpPick,
  referenceBlock,
  slumpPlay,
} from "./unstuck-tools.ts";
import {
  FEATURES,
  V6_JUDGE_ADDENDUM,
  pickSpecialist,
  resolveFeatures,
  resolveVersion,
  specialistBlock,
  specialistLabel,
} from "./unstuck-versions.ts";

export type UnstuckInput = Omit<UnstuckRequest, "kind" | "consent"> & {
  abortSignal?: AbortSignal | undefined;
};

export async function diagnoseWall(models: TutorModels, input: UnstuckInput): Promise<Diagnosis> {
  const said = input.messages
    .filter((message) => message.role === "student")
    .map((message) => message.text)
    .join("\n");
  const text = said || input.problem;
  try {
    const raw = await callModel(
      models,
      "judge",
      DIAGNOSE_PROMPT,
      [{ role: "user", content: JSON.stringify({ studentWrote: text }) }],
      input.abortSignal,
    );
    const parsed = parseDiagnosis(raw);
    if (parsed) return parsed;
  } catch (error) {
    if (input.abortSignal?.aborted) throw error;
    // A classifier outage should not block the student: fall through to the keyword rules.
  }
  return diagnosisFor(guessWall(text), "rules");
}

export async function runUnstuckTurn(
  models: TutorModels,
  input: UnstuckInput,
): Promise<UnstuckTurnResult> {
  const latest = input.messages[input.messages.length - 1]?.text ?? "";
  const scoop = input.scoop ?? (input.wall ? WALL_SCOOP[input.wall].scoop : "support");
  const loop = detectLoop(input.messages);
  const wrap =
    !loop &&
    !input.nextStep &&
    (input.wrap === true || studentTurns(input.messages) >= WRAP_AFTER_STUDENT_TURNS);
  // The coach's tools: a slump playbook and the subject's moves. Claude calls them for real; other
  // providers get the same material through one small routing call.
  const subject = input.subject ?? "other";
  const used: string[] = [];
  const version = resolveVersion(input.version, process.env);
  const features = resolveFeatures(version, input.features);
  const realTools = "call" in models && models.tools === true;
  const tools = realTools && features.playbook ? coachTools(subject, used) : undefined;
  let toolNote = features.playbook ? TOOLS_INSTRUCTION : "";
  // v2 routes every turn before drafting, so the specialist is chosen by the router on every provider.
  let slumpIsEdge = false;
  if ((features.playbook && !realTools) || features.specialists) {
    let slump: string | null = null;
    try {
      slump = parseSlumpPick(
        await callModel(
          models,
          "judge",
          ROUTE_PROMPT,
          [{ role: "user", content: JSON.stringify({ studentWrote: latest }) }],
          input.abortSignal,
        ),
      );
    } catch (error) {
      if (input.abortSignal?.aborted) throw error;
    }
    slumpIsEdge = slump ? slumpPlay(slump)?.edge === true : false;
    if (features.playbook && !realTools) toolNote = referenceBlock(slump, subject, used);
  }
  let specialist = "";
  if (features.specialists) {
    const key = pickSpecialist(input.wall, slumpIsEdge);
    specialist = `\n\n${specialistBlock(key, subject)}`;
    used.push(specialistLabel(key, subject));
  }
  const system = `${unstuckInstructions({
    problem: input.problem,
    level: input.level,
    scoop,
    wall: input.wall,
    tactics: detectCheatTactics(latest),
    wrap,
    loop,
    features,
  })}${toolNote ? `\n\n${toolNote}` : ""}${specialist}`;
  const result = await runTutorTurn(models, {
    problem: input.problem,
    level: input.level,
    messages: input.messages,
    systemOverride: system,
    judgePrompt: features.open_bet
      ? `${UNSTUCK_JUDGE_PROMPT}\n${V6_JUDGE_ADDENDUM}`
      : UNSTUCK_JUDGE_PROMPT,
    ...(features.guard ? {} : { guard: false }),
    ...(tools ? { tools } : {}),
    ...(input.abortSignal ? { abortSignal: input.abortSignal } : {}),
  });
  return {
    reply: result.reply,
    tactics: result.tactics,
    guarded: result.guarded,
    nextStep: extractNextStep(result.reply),
    loop,
    wrap,
    used: [...new Set(used)],
    version,
    features: FEATURES.filter((feature) => features[feature]),
  };
}

export async function writeStuckReport(
  models: TutorModels,
  input: UnstuckInput,
): Promise<StuckReportResult> {
  let report = null;
  try {
    const raw = await callModel(
      models,
      "tutor",
      REPORT_PROMPT,
      [{ role: "user", content: reportInput(input.problem, input.messages, input.nextStep) }],
      input.abortSignal,
    );
    report = parseStuckReport(raw);
  } catch (error) {
    if (input.abortSignal?.aborted) throw error;
  }
  const source = report ? "model" : "rules";
  report ??= fallbackReport(input.problem, input.messages, input.nextStep);
  // The step the student chose is theirs: it always wins over the model's paraphrase.
  if (input.nextStep?.trim()) report = { ...report, nextStep: input.nextStep.trim() };
  return { report, text: formatStuckReport(report, input.wall), source };
}
