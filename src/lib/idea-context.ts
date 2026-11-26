export type IdeaContext = { for: string; medium: string; limit: string };
export const EMPTY_CONTEXT: IdeaContext = { for: "", medium: "", limit: "" };
const MARK = "\n\nContext — ";

/** Builds "Context — for: …; medium: …; limit: …" from filled fields only. */
export function contextLine(c: IdeaContext): string {
  const parts = [["for", c.for], ["medium", c.medium], ["limit", c.limit]]
    .filter(([, v]) => v!.trim()).map(([k, v]) => `${k}: ${v!.trim()}`);
  return parts.length ? `Context — ${parts.join("; ")}` : "";
}

/** Appends the context to the idea text that is sent with the session. */
export function withContext(base: string, c: IdeaContext): string {
  const line = contextLine(c);
  return line ? `${base}${MARK}${line.slice("Context — ".length)}` : base;
}

export function splitContext(idea: string): { base: string; ctx: IdeaContext } {
  const i = idea.indexOf(MARK);
  if (i < 0) return { base: idea, ctx: { ...EMPTY_CONTEXT } };
  const ctx = { ...EMPTY_CONTEXT };
  for (const part of idea.slice(i + MARK.length).split("; ")) {
    const m = part.match(/^(for|medium|limit): (.*)$/);
    if (m) ctx[m[1] as keyof IdeaContext] = m[2]!;
  }
  return { base: idea.slice(0, i), ctx };
}
