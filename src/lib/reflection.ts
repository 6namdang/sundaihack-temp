import type { Session } from "./store";

export type Rating = 1 | 2 | 3 | 4 | 5 | "not-sure" | "not-part";
export const INVOLVEMENT_MEANINGS = ["Not at all", "A little", "Somewhat", "Quite a bit", "Very much"] as const;
export const CONNECTION_MEANINGS = ["Much less", "A little less", "About the same", "A little more", "Much more"] as const;
export const PROCESS_MEANINGS = {
  agency: ["Very little", "A little", "Some", "Quite a lot", "A lot"],
  connectionStrength: ["A little", "Somewhat", "Moderately", "Strong", "Very strong"],
  belonging: ["Not at all", "A little", "Somewhat", "Quite a bit", "Very much"],
  aliveness: ["Not at all", "A little alive", "Somewhat alive", "Quite alive", "Very alive"],
  usefulness: ["Not helpful", "A little helpful", "Somewhat helpful", "Quite helpful", "Very helpful"],
} as const;
export const CONNECTION_OPTIONS = ["Myself", "Nature", "Other people or a community", "The world around me", "Something else", "Nothing in particular", "Not sure"];
export const CONNECTION_EXCLUSIVE = ["Nothing in particular", "Not sure"];
export const UNEXPECTED_EFFECTS = ["Helped me move forward", "Opened another direction", "Made things harder", "Made no difference", "Still figuring it out"];
export type Reflection = {
  version: 1 | 2 | 3;
  connectionTargets?: string[] | null;
  connectionOther?: string | null;
  connectionStrength?: Rating | null;
  belonging?: Rating | null;
  belongingWhere?: string | null;
  belongingAlternative?: "not-sure" | "not-part" | null;
  aliveness?: Rating | null;
  unexpected?: "Yes" | "Maybe" | "No" | "Not sure" | null;
  unexpectedWhat?: string | null;
  unexpectedEffect?: string | null;
  usefulness?: Rating | null;
  usefulnessComment?: string | null;
  presence?: Rating | null;
  meaning?: Rating | null;
  agency: Rating | null;
  connection: { myself: Rating | null; people: Rating | null; world: Rating | null };
  helped: string[] | null;
  helpedOther: string | null;
  barriers: string[] | null;
  barriersOther: string | null;
  comment: string | null;
  sharePermission: boolean;
  completed: boolean;
  skipped: boolean;
};
export function emptyReflection(): Reflection {
  return { version: 3, presence: null, meaning: null, agency: null, connection: { myself: null, people: null, world: null }, helped: null, helpedOther: null, barriers: null, barriersOther: null, comment: null, sharePermission: false, completed: false, skipped: false, connectionTargets: null, connectionOther: null, connectionStrength: null, belonging: null, belongingWhere: null, belongingAlternative: null, aliveness: null, unexpected: null, unexpectedWhat: null, unexpectedEffect: null, usefulness: null, usefulnessComment: null };
}
export function updateConnection(reflection: Reflection, value: string): Reflection {
  const targets = toggleChoice(reflection.connectionTargets ?? null, value, CONNECTION_EXCLUSIVE);
  const hasConnection = targets?.some((target) => !CONNECTION_EXCLUSIVE.includes(target));
  return { ...reflection, connectionTargets: targets, connectionOther: targets?.includes("Something else") ? reflection.connectionOther ?? null : null, connectionStrength: hasConnection ? reflection.connectionStrength ?? null : null };
}
export function updateUnexpected(reflection: Reflection, value: Reflection["unexpected"]): Reflection {
  const next = reflection.unexpected === value ? null : value ?? null;
  return { ...reflection, unexpected: next, unexpectedWhat: next === "Yes" || next === "Maybe" ? reflection.unexpectedWhat ?? null : null, unexpectedEffect: next === "Yes" || next === "Maybe" ? reflection.unexpectedEffect ?? null : null };
}
export function reflectionProgress(reflection: Reflection): boolean[] {
  return [reflection.agency !== null, !!reflection.connectionTargets?.length, reflection.belonging != null, reflection.aliveness != null, reflection.unexpected != null, reflection.usefulness != null];
}
export function toggleChoice(values: string[] | null, value: string, exclusive: string[]): string[] | null {
  const current = values ?? [];
  const next = current.includes(value) ? current.filter((v) => v !== value) : exclusive.includes(value) ? [value] : [...current.filter((v) => !exclusive.includes(v)), value];
  return next.length ? next : null;
}
export function encounteredMethods(session: Session): string[] {
  const answered = session.messages.filter((m) => m.role === "me");
  const methods = new Set<string>();
  if (answered.length) methods.add("AI questions");
  for (const m of answered) {
    if (m.flavor === "tinker") methods.add("Making or testing something");
    if (m.flavor === "reflect") methods.add("Reflecting on my answers");
    if (m.flavor === "spark") methods.add("Unexpected connections");
    if (m.flavor === "express") methods.add("Trying another perspective");
  }
  return [...methods];
}