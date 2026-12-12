// Versions of the coach harness. Each version is ONE named change on top of the one before, so a
// change in a benchmark score can be traced to the change that caused it.
//   v0  the coach as first shipped on this branch (rules + playbook and subject tools)
//   v1  v0 + a "no insight inside a question" rule with three worked pairs
//   v2  v1 + a router that hands the turn to a specialist for the wall type and the subject
// Choose with the request field `version`, or the environment variable UNSTUCK_VERSION. Default v0.
// The worked pairs were written for this file. They are not taken from any benchmark question or
// its gold answer; keep it that way, or a score measures memory instead of behaviour.
// Browser-safe: relative `.ts` imports only.
import { subjectMoves, type Subject } from "./unstuck-tools.ts";

export const HARNESS_VERSIONS = ["v0", "v1", "v2"] as const;
export type HarnessVersion = (typeof HARNESS_VERSIONS)[number];
export const DEFAULT_VERSION: HarnessVersion = "v0";

export const VERSION_CHANGELOG: Record<HarnessVersion, string> = {
  v0: "Baseline: wall diagnosis, facts-not-decisions rules, draft-check-rewrite guard, playbook and subject tools.",
  v1: 'One change: a "no insight inside a question" rule with three worked pairs (leaky question, clean question).',
  v2: "One change on top of v1: a router hands each turn to a specialist for the wall type and the subject.",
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
