import { z } from "zod";
import type { PastOrder } from "./store";
import { reflectionRows } from "./reflection-record";

export const searchRequestSchema = z.object({
  consent: z.literal(true),
  query: z.string().trim().min(1).max(1000),
  entries: z.array(z.object({ id: z.string().min(1).max(100), answers: z.string().max(12000) }).strict()).min(1).max(500),
}).strict();
export const matchSchema = z.object({ matches: z.array(z.object({ id: z.string(), reason: z.string(), evidence: z.string() }).strict()) }).strict();
export type SearchMatch = z.infer<typeof matchSchema>["matches"][number];

export function searchEntries(records: PastOrder[]) {
  return records.flatMap(({ session }) => {
    if (!session.reflection?.completed || session.reflection.skipped) return [];
    return [{ id: session.id, answers: reflectionRows(session.reflection).filter(([, value]) => value !== "Not answered").map(([question, value]) => `${question}: ${value}`).join("\n") }];
  });
}
export function validMatches(matches: SearchMatch[], entries: { id: string; answers: string }[]) {
  const seen = new Set<string>();
  return matches.filter((match) => {
    const entry = entries.find((entry) => entry.id === match.id);
    if (!entry || seen.has(match.id) || !match.evidence.trim() || !entry.answers.includes(match.evidence)) return false;
    seen.add(match.id); return true;
  }).map((match) => ({ ...match, reason: match.reason.slice(0, 400) }));
}