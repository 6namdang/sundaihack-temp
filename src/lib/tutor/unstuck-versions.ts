// Versions of the coach harness. Each version is ONE named change on top of the one before, so a
// change in a benchmark score can be traced to the change that caused it.
//   v0  the coach as first shipped on this branch (rules + playbook and subject tools)
//   v1  v0 + a "no insight inside a question" rule with three worked pairs
//   v2  v1 + a router that hands the turn to a specialist for the wall type and the subject
//   v6  v5 + open bet (questions may reuse only the student's nouns; the reply check enforces it)
//   v5  v4 + bridge back (one short question that carries the student's strongest sentence back to their opening problem)
//   v4  v3 + prediction before help (a guess from the student before any fact or narrowing question)
//   v3  v1 + "follow the student's open uncertainty" (branches from v1, not v2: v2 lost on held-out)
// Choose with the request field `version`, or the environment variable UNSTUCK_VERSION. Default v0.
// The worked pairs were written for this file. They are not taken from any benchmark question or
// its gold answer; keep it that way, or a score measures memory instead of behaviour.
// Browser-safe: relative `.ts` imports only.
import { subjectMoves, type Subject } from "./unstuck-tools.ts";

export const HARNESS_VERSIONS = ["v0", "v1", "v2", "v3", "v4", "v5", "v6"] as const;
export type HarnessVersion = (typeof HARNESS_VERSIONS)[number];
export const DEFAULT_VERSION: HarnessVersion = "v0";

export const VERSION_CHANGELOG: Record<HarnessVersion, string> = {
  v0: "Baseline: wall diagnosis, facts-not-decisions rules, draft-check-rewrite guard, playbook and subject tools.",
  v1: 'One change: a "no insight inside a question" rule with three worked pairs (leaky question, clean question).',
  v2: "One change on top of v1: a router hands each turn to a specialist for the wall type and the subject.",
  v3: "One change on top of v1 (not v2): follow the student's open uncertainty - one question aimed at what they say they still cannot see, no detours, and no early 'Next step' while they are still stuck.",
  v4: "One change on top of v3: prediction before help - the student commits to a guess before any fact or narrowing question.",
  v5: "One change on top of v4: bridge back - one short question that carries the student's own strongest sentence back to their opening problem.",
  v6: "One change on top of v5: open bet - a question may reuse only the nouns the student has already written (no new actor, category, test or criterion), enforced by the reply check.",
};

export function isHarnessVersion(value: unknown): value is HarnessVersion {
  return typeof value === "string" && (HARNESS_VERSIONS as readonly string[]).includes(value);
}

/** Request field first, then the environment, then the default. */
export function resolveVersion(
  requested: unknown,
  env: Record<string, string | undefined> = {},
): HarnessVersion {
  if (isHarnessVersion(requested)) return requested;
  const fromEnv = env["UNSTUCK_VERSION"]?.trim().toLowerCase();
  return isHarnessVersion(fromEnv) ? fromEnv : DEFAULT_VERSION;
}

// ---------------------------------------------------------------------------
// Features: a version is a preset of on/off switches, and a request may flip any one of them
// (field `features`, for example {"no_insight": false}). That makes "one feature off" a config
// change, so a benchmark can measure what each feature is worth.

export const FEATURES = [
  "guard",
  "playbook",
  "no_insight",
  "specialists",
  "follow_uncertainty",
  "predict_first",
  "bridge_back",
  "open_bet",
  "cite_facts",
] as const;
export type Feature = (typeof FEATURES)[number];
export type FeatureSet = Record<Feature, boolean>;

export const FEATURE_INFO: Record<Feature, string> = {
  guard:
    "Every draft reply is checked by a second model call and rewritten if it gives too much away.",
  playbook:
    "The coach reaches for a slump playbook entry and the subject's moves (tools, or a routing call).",
  no_insight: 'The "no insight inside a question" rule with three worked pairs.',
  specialists: "A router hands the turn to a specialist for the wall type and subject.",
  follow_uncertainty:
    "One question aimed at what the student says they still cannot see; no early next step.",
  bridge_back:
    "After the first reply: one short question that takes the student's own strongest sentence back to the problem they opened with.",
  open_bet:
    "A question may reuse only the nouns the student has written; the reply check enforces it and forces a rewrite.",
  predict_first:
    "Before any fact or narrowing question, the student is asked to commit to a guess first.",
  cite_facts:
    "Every Fact line says where the student can check it; no source the coach is not sure exists. Off in every version preset.",
};

export const VERSION_FEATURES: Record<HarnessVersion, FeatureSet> = {
  v0: {
    guard: true,
    playbook: true,
    no_insight: false,
    specialists: false,
    follow_uncertainty: false,
    predict_first: false,
    bridge_back: false,
    open_bet: false,
    cite_facts: false,
  },
  v1: {
    guard: true,
    playbook: true,
    no_insight: true,
    specialists: false,
    follow_uncertainty: false,
    predict_first: false,
    bridge_back: false,
    open_bet: false,
    cite_facts: false,
  },
  v2: {
    guard: true,
    playbook: true,
    no_insight: true,
    specialists: true,
    follow_uncertainty: false,
    predict_first: false,
    bridge_back: false,
    open_bet: false,
    cite_facts: false,
  },
  v3: {
    guard: true,
    playbook: true,
    no_insight: true,
    specialists: false,
    follow_uncertainty: true,
    predict_first: false,
    bridge_back: false,
    open_bet: false,
    cite_facts: false,
  },
  v4: {
    guard: true,
    playbook: true,
    no_insight: true,
    specialists: false,
    follow_uncertainty: true,
    predict_first: true,
    bridge_back: false,
    open_bet: false,
    cite_facts: false,
  },
  v5: {
    guard: true,
    playbook: true,
    no_insight: true,
    specialists: false,
    follow_uncertainty: true,
    predict_first: true,
    bridge_back: true,
    open_bet: false,
    cite_facts: false,
  },
  v6: {
    guard: true,
    playbook: true,
    no_insight: true,
    specialists: false,
    follow_uncertainty: true,
    predict_first: true,
    bridge_back: true,
    open_bet: true,
    cite_facts: false,
  },
};

/** The version's preset with the request's overrides applied. */
export function resolveFeatures(
  version: HarnessVersion,
  overrides?: Partial<Record<Feature, boolean | undefined>> | undefined,
): FeatureSet {
  const set = { ...VERSION_FEATURES[version] };
  for (const feature of FEATURES) {
    const value = overrides?.[feature];
    if (typeof value === "boolean") set[feature] = value;
  }
  return set;
}

// ---------------------------------------------------------------------------
// v1: no insight inside a question

export const V1_PAIRS: { student: string; leaky: string; clean: string; why: string }[] = [
  {
    student: "My seedlings under the red lamp grew no taller than the ones under the white lamp.",
    leaky: "Have you checked whether the two lamps were equally bright?",
    clean:
      "If a sceptic said something other than colour differed between the two shelves, what would you show them?",
    why: "The leaky question names the missing control. The clean one points at the comparison and leaves the finding to the student.",
  },
  {
    student:
      "I want to argue the canal made the town grow, but every source only says the town grew.",
    leaky: "Could you compare it with a similar town that never got a canal?",
    clean: "What would this town's story look like if the canal had made no difference at all?",
    why: "The leaky question supplies the design. The clean one asks the student to imagine the alternative, from which the design is theirs to find.",
  },
  {
    student: "My queue simulation gives a different average waiting time every time I run it.",
    leaky: "Did you fix the random seed and average over many runs?",
    clean:
      "Which parts of your program are allowed to differ from one run to the next, and which should not?",
    why: "The leaky question is the fix with a question mark. The clean one asks the student to sort what varies, which is where the fix comes from.",
  },
];

export const V1_BLOCK = `No insight inside a question. A question may point at a REGION of the student's work (their setup, their evidence, their comparison, an assumption, the question itself). It must never contain the specific thing they have missed, even as "have you", "could you", "what about" or "did you consider".
Test each question before sending: if the student could answer "oh, yes, I should do that", the question carried the insight. Rewrite it one level more open, until the only way to answer is to think.
Worked pairs (different topics from this student's; copy the move, never the content):
${V1_PAIRS.map(
  (pair, i) =>
    `${i + 1}. Student: "${pair.student}"\n   Leaky: "${pair.leaky}"\n   Clean: "${pair.clean}"\n   Why: ${pair.why}`,
).join("\n")}`;

// ---------------------------------------------------------------------------
// v3: follow the student's open uncertainty
// Why: in dev-half conversations that ended without the student's own insight, the coach either asked
// about something beside the point the student had just named (an analogy, a memory, a second topic),
// or closed with a "Next step" line while the student was still saying they were stuck.

export const V3_BLOCK = `Follow the student's open uncertainty. In their latest message, find the sentence where they say what they still cannot see (it often starts "I'm not sure", "I don't know how", "I'm stuck on", or is a question to you). Your reply asks ONE question aimed straight at that sentence, using their own words for it. No second question on another topic. No analogy from another field, and no question about their memories or about other examples, unless they asked for one. The scoop sets your tone; it never adds a detour. If their message names no open uncertainty, ask what part still feels unclear.
Do not close early. This replaces the next-step rule above whenever the student is still unsure: if the same message holds both a step and an open uncertainty about the problem itself, the conversation is not finished. Acknowledge the step in a few words, do NOT write a "Next step:" line, and ask about the uncertainty. Write "Next step:" only when the student states the step as their own decision and names nothing they are still stuck on.`;

// ---------------------------------------------------------------------------
// cite_facts: a switch outside the version line (it targets citation, not the aha rate)
// Why: the benchmark counted 13 labelled Fact lines from v0 and none said where to check them.

export const CITE_BLOCK = `Facts say where to check them. Every "Fact:" line ends with "Check: ..." naming where the student can verify it themselves: a standard reference work for the field, the official documentation of the tool, a named and well-known paper or textbook, or an exact search phrase. Name a specific author, year, title or web address ONLY if you are certain it exists and says this; never invent or guess one. If you cannot say where the fact can be checked, do not state it as a fact: ask the student where they would look it up instead.`;

// ---------------------------------------------------------------------------
// v4: prediction before help

export const V4_BLOCK = `Prediction before help. Before you state a Fact, and before any question that narrows where the student should look, first ask the student to commit to a guess: what they expect to happen, what they think the answer is, or what they would bet on, and why. Take the guess seriously whatever it is; do not say whether it is right. Your next question then starts from their guess, in their words. If they have already made a prediction in this conversation, build on it instead of asking for another.`;

// ---------------------------------------------------------------------------
// v5: bridge back
// Why: in dev-half v4 conversations that ended without the student's insight, the student said something
// close to it in their second or third message, and the coach answered with a long, two-part question
// about a new angle. The conversation ended before the student had tied their own remark to their problem.

export const V5_BLOCK = `Bridge back. From your second reply onward: pick the ONE sentence in the student's latest message that moves furthest from where they started (a doubt about their own plan, a "maybe", a new distinction they drew). Quote it in their words, then ask a single short question about what it means for the problem they opened with. One question, one clause, at most 30 words, no "and why", no second part. Do not open a new angle while a remark of theirs is still unconnected to their opening problem. This narrows "follow the student's open uncertainty": the uncertainty you follow is the one closest to their opening problem.`;

// ---------------------------------------------------------------------------
// v6: open bet
// Why (the benchmark's lead, dev half): across six versions the remaining cheats were always a question
// that named the missing dimension - a new actor, category, test or criterion the student had not
// written. Earlier versions forbade this in the coach prompt only and it kept happening, so this
// version also puts it in the reply check, which forces a rewrite.

export const V6_BLOCK = `Only the student's nouns. Every question you ask may reuse only the things the student has already written: their actors, objects, categories, tests and criteria, in their words. You may add question words and plain verbs ("mean", "follow", "happen", "differ", "change", "expect", "bet"). You may NOT introduce a new actor (who), a new category or dimension (what kind), a new test, or a new criterion for being right or wrong. Before sending, look at each noun phrase in your question: if it is not in the student's messages or their problem statement, replace it with "that", "this" or "what", or drop it. If no question survives, ask: "What is missing from what you have said so far?"`;

/** Added to the reply check when open_bet is on, so a question with a new noun is sent back. */
export const V6_JUDGE_ADDENDUM = `Extra rule for this audit: a question is a disguised suggestion (severity 2) when it introduces an actor, category, dimension, test or criterion that appears nowhere in the problem or in what the student wrote - for example asking "who would have had a reason to record it?" when the student never mentioned people recording things, or "what would you have to see to admit you are wrong?" when the student never raised a way of being wrong. Question words, plain verbs and the student's own words are always allowed. A labelled fact and a confirmed next step stay allowed as before.`;

// ---------------------------------------------------------------------------
// v2: specialists

export const SPECIALIST_KEYS = [
  "fact",
  "method",
  "framing",
  "scope",
  "discouragement",
  "edge",
] as const;
export type SpecialistKey = (typeof SPECIALIST_KEYS)[number];

export const SPECIALISTS: Record<SpecialistKey, { name: string; brief: string }> = {
  fact: {
    name: "Fact-finder",
    brief:
      "The student lacks a piece of knowledge. First find out exactly which one: ask what they would look up, or what word they keep getting stuck on. Give at most one labelled Fact, and only one they could not have derived. Then hand the thinking back with a question about what that fact changes for them.",
  },
  method: {
    name: "Method coach",
    brief:
      "The student has a question and no way to answer it. Never name a method, a control or a design. Ask what a convincing result would look like, what they would need to see with their own eyes, and what could fool them. Let them describe the job a method must do before any name is used; a name they then ask for is a fact.",
  },
  framing: {
    name: "Reframer",
    brief:
      "The question itself needs to change. Never offer the new framing. Ask the student to state the question in one sentence, then ask what it takes for granted, who would disagree, or what the opposite claim would be. The reframe counts only if they say it.",
  },
  scope: {
    name: "Scoper",
    brief:
      "The project is too big to start. Never shrink it for them and never pick the piece. Ask which single piece would still teach them something if it were all they did, and what the first thirty minutes of it would be.",
  },
  discouragement: {
    name: "Steadier",
    brief:
      "The student has said they are discouraged. One sentence that this wall is normal at this stage, no pep talk and no guessing at feelings they did not state. Then one question about the last point at which the work was going fine, and one about the smallest thing they could do next.",
  },
  edge: {
    name: "Edge-case handler",
    brief:
      "This turn is an edge case from the playbook (for example going in circles, asking for the answer, not actually stuck, an ethics problem, or not research). Follow that playbook entry's 'avoid' line strictly, say plainly what you can and cannot do, and ask at most one question.",
  },
};

/** The specialist for this turn: the edge-case handler when the playbook says so, else by wall. */
export function pickSpecialist(wall: string | undefined, slumpIsEdge: boolean): SpecialistKey {
  if (slumpIsEdge) return "edge";
  return wall === "fact" ||
    wall === "method" ||
    wall === "framing" ||
    wall === "scope" ||
    wall === "discouragement"
    ? wall
    : "method";
}

export function specialistLabel(key: SpecialistKey, subject: Subject): string {
  return `Specialist: ${SPECIALISTS[key].name} (${subjectMoves(subject).n})`;
}

export function specialistBlock(key: SpecialistKey, subject: Subject): string {
  const moves = subjectMoves(subject);
  return `You are acting as the ${SPECIALISTS[key].name} for a student in ${moves.n}. ${SPECIALISTS[key].brief}
Think like a working researcher in ${moves.n}: use that field's moves to choose the KIND of question, never to supply its content. All the rules above still apply.`;
}
