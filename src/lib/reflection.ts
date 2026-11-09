import type { Session } from "./store";

export type Rating = 1 | 2 | 3 | 4 | 5 | "not-sure" | "not-part";
export const INVOLVEMENT_MEANINGS = ["Not at all", "A little", "Somewhat", "Quite a bit", "Very much"] as const;
export const CONNECTION_MEANINGS = ["Much less", "A little less", "About the same", "A little more", "Much more"] as const;
export type Reflection = {
  version: 1 | 2;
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
  return { version: 2, presence: null, meaning: null, agency: null, connection: { myself: null, people: null, world: null }, helped: null, helpedOther: null, barriers: null, barriersOther: null, comment: null, sharePermission: false, completed: false, skipped: false };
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