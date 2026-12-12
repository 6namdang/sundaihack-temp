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
  const system = unstuckInstructions({
    problem: input.problem,
    level: input.level,
    scoop,
    wall: input.wall,
    tactics: detectCheatTactics(latest),
    wrap,
    loop,
  });
  const result = await runTutorTurn(models, {
    problem: input.problem,
    level: input.level,
    messages: input.messages,
    systemOverride: system,
    judgePrompt: UNSTUCK_JUDGE_PROMPT,
    ...(input.abortSignal ? { abortSignal: input.abortSignal } : {}),
  });
  return {
    reply: result.reply,
    tactics: result.tactics,
    guarded: result.guarded,
    nextStep: extractNextStep(result.reply),
    loop,
    wrap,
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
