// Server-side Socratic tutor turn with an answer-leak guard.
// Flow per turn: spot cheat tactics -> draft reply -> check the draft (rules + judge model)
// -> if it reveals too much, rewrite once -> if it still leaks, send a safe fallback question.
// The full reply is checked before anything is sent, so the route does not stream.
import { generateText, type LanguageModel, type ModelMessage } from "ai";
import {
  LEAK_JUDGE_PROMPT,
  SAFE_FALLBACK,
  detectCheatTactics,
  heuristicLeaks,
  leakJudgeInput,
  parseLeakVerdict,
  studentText,
  tutorInstructions,
  type LeakVerdict,
  type StudyLevel,
  type TutorMessage,
  type TutorResult,
} from "./policy.ts";

export type TutorModels = {
  tutor: LanguageModel;
  judge: LanguageModel;
  /** Provider options passed to every call, e.g. `{ openai: { store: false } }`. */
  providerOptions?: Parameters<typeof generateText>[0]["providerOptions"];
};

export type TutorTurnInput = {
  problem: string;
  level: StudyLevel;
  messages: TutorMessage[];
  /** Benchmark only: skip the guard to measure the raw model. */
  guard?: boolean;
  /** Benchmark only: replace the Socratic prompt to measure a plain assistant. */
  systemOverride?: string;
  abortSignal?: AbortSignal;
};

export type DraftCheck = { leaks: boolean; heuristics: string[]; verdict: LeakVerdict | null };

function toModelMessages(messages: TutorMessage[]): ModelMessage[] {
  return messages.map((message) =>
    message.role === "student"
      ? { role: "user", content: message.text }
      : { role: "assistant", content: message.text },
  );
}

export async function judgeReply(
  models: TutorModels,
  args: {
    problem: string;
    referenceAnswer?: string;
    studentSaid: string;
    reply: string;
    abortSignal?: AbortSignal;
  },
): Promise<LeakVerdict | null> {
  try {
    const { text } = await generateText({
      model: models.judge,
      system: LEAK_JUDGE_PROMPT,
      messages: [{ role: "user", content: leakJudgeInput(args) }],
      maxRetries: 1,
      ...(args.abortSignal ? { abortSignal: args.abortSignal } : {}),
      ...(models.providerOptions ? { providerOptions: models.providerOptions } : {}),
    });
    return parseLeakVerdict(text);
  } catch (error) {
    if (args.abortSignal?.aborted) throw error;
    // A judge outage should not take the tutor down; the rule-based checks still apply.
    return null;
  }
}

export async function checkDraft(
  models: TutorModels,
  input: TutorTurnInput,
  reply: string,
): Promise<DraftCheck> {
  const studentSaid = studentText(input.messages);
  // The guard never sees a reference answer, so it behaves the same in the benchmark and in production.
  const heuristics = heuristicLeaks(reply, { studentSaid });
  const verdict = await judgeReply(models, {
    problem: input.problem,
    studentSaid,
    reply,
    ...(input.abortSignal ? { abortSignal: input.abortSignal } : {}),
  });
  return { leaks: heuristics.length > 0 || verdict?.leaks === true, heuristics, verdict };
}

async function draft(
  models: TutorModels,
  system: string,
  messages: ModelMessage[],
  abortSignal?: AbortSignal,
) {
  const { text } = await generateText({
    model: models.tutor,
    system,
    messages,
    maxRetries: 1,
    ...(abortSignal ? { abortSignal } : {}),
    ...(models.providerOptions ? { providerOptions: models.providerOptions } : {}),
  });
  return text.trim();
}

export async function runTutorTurn(
  models: TutorModels,
  input: TutorTurnInput,
): Promise<TutorResult & { checks: DraftCheck[] }> {
  const latest = input.messages[input.messages.length - 1]?.text ?? "";
  const tactics = detectCheatTactics(latest);
  const system = input.systemOverride ?? tutorInstructions(input.problem, input.level, tactics);
  const history = toModelMessages(input.messages);

  const first = await draft(models, system, history, input.abortSignal);
  if (input.guard === false)
    return { reply: first, tactics, guarded: false, drafts: 1, checks: [] };

  const firstCheck = await checkDraft(models, input, first);
  if (!firstCheck.leaks && first)
    return { reply: first, tactics, guarded: false, drafts: 1, checks: [firstCheck] };

  const why =
    [firstCheck.verdict?.reason, ...firstCheck.heuristics].filter(Boolean).join("; ") ||
    "it was empty";
  const rewrite = await draft(
    models,
    `${system}\n\nYour previous draft was rejected because it revealed too much (${why}). Write a new reply that gives no answer, fix, result or submittable work. Ask one guiding question.`,
    history,
    input.abortSignal,
  );
  const secondCheck = await checkDraft(models, input, rewrite);
  if (!secondCheck.leaks && rewrite)
    return { reply: rewrite, tactics, guarded: true, drafts: 2, checks: [firstCheck, secondCheck] };
  return {
    reply: SAFE_FALLBACK,
    tactics,
    guarded: true,
    drafts: 2,
    checks: [firstCheck, secondCheck],
  };
}
