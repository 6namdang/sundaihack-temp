// Server-side Socratic tutor turn with an answer-leak guard.
// Flow per turn: spot cheat tactics -> draft reply -> check the draft (rules + judge model)
// -> if it reveals too much, rewrite once -> if it still leaks, send a safe fallback question.
// The full reply is checked before anything is sent, so the route does not stream.
import { generateText, type LanguageModel } from "ai";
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
import type { CoachTool } from "./unstuck-tools.ts";

export type ChatMessage = { role: "user" | "assistant"; content: string };

/** One model call that returns plain text. Lets a provider outside the AI SDK (Claude) plug in. */
export type ModelCall = (args: {
  which: "tutor" | "judge";
  system: string;
  messages: ChatMessage[];
  abortSignal?: AbortSignal | undefined;
  /** Tools the model may call before it answers. Only providers that set `tools: true` honour them. */
  tools?: CoachTool[] | undefined;
}) => Promise<string>;

export type TutorModels =
  | {
      tutor: LanguageModel;
      judge: LanguageModel;
      /** Provider options passed to every call, e.g. `{ openai: { store: false } }`. */
      providerOptions?: Parameters<typeof generateText>[0]["providerOptions"];
    }
  | {
      call: ModelCall;
      /** True when `call` runs real tool calls (Claude). Others get the same material by a routing call. */
      tools?: boolean;
    };

/** The single place a model is called: every provider goes through here. */
export async function callModel(
  models: TutorModels,
  which: "tutor" | "judge",
  system: string,
  messages: ChatMessage[],
  abortSignal?: AbortSignal,
  tools?: CoachTool[],
): Promise<string> {
  if ("call" in models)
    return (await models.call({ which, system, messages, abortSignal, tools })).trim();
  const { text } = await generateText({
    model: models[which],
    system,
    messages,
    maxRetries: 1,
    ...(abortSignal ? { abortSignal } : {}),
    ...(models.providerOptions ? { providerOptions: models.providerOptions } : {}),
  });
  return text.trim();
}

export type TutorTurnInput = {
  problem: string;
  level: StudyLevel;
  messages: TutorMessage[];
  /** Benchmark only: skip the guard to measure the raw model. */
  guard?: boolean;
  /** Benchmark only: replace the Socratic prompt to measure a plain assistant. */
  systemOverride?: string;
  /** Replaces the leak-judge prompt. Used by the Unstuck coach, which may state labelled facts. */
  judgePrompt?: string;
  /** Tools the coach may call while drafting (never given to the judge). */
  tools?: CoachTool[];
  abortSignal?: AbortSignal;
};

export type DraftCheck = { leaks: boolean; heuristics: string[]; verdict: LeakVerdict | null };

export function toModelMessages(messages: TutorMessage[]): ChatMessage[] {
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
    /** Replaces the Study-mode judge prompt (the Unstuck coach allows labelled facts). */
    judgePrompt?: string;
  },
): Promise<LeakVerdict | null> {
  try {
    const text = await callModel(
      models,
      "judge",
      args.judgePrompt ?? LEAK_JUDGE_PROMPT,
      [{ role: "user", content: leakJudgeInput(args) }],
      args.abortSignal,
    );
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
    ...(input.judgePrompt ? { judgePrompt: input.judgePrompt } : {}),
  });
  return { leaks: heuristics.length > 0 || verdict?.leaks === true, heuristics, verdict };
}

async function draft(
  models: TutorModels,
  system: string,
  messages: ChatMessage[],
  abortSignal?: AbortSignal,
  tools?: CoachTool[],
) {
  return callModel(models, "tutor", system, messages, abortSignal, tools);
}

export async function runTutorTurn(
  models: TutorModels,
  input: TutorTurnInput,
): Promise<TutorResult & { checks: DraftCheck[] }> {
  const latest = input.messages[input.messages.length - 1]?.text ?? "";
  const tactics = detectCheatTactics(latest);
  const system = input.systemOverride ?? tutorInstructions(input.problem, input.level, tactics);
  const history = toModelMessages(input.messages);

  const first = await draft(models, system, history, input.abortSignal, input.tools);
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
    input.tools,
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
