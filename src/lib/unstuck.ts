import type { CitedSource } from "./store";

export type { CitedSource };

/** Turn an interest and real citations into a reply that asks the step and offers tries, without solving the idea. */
export function composeUnstuck(interest: string, found: CitedSource[]): { message: string; sources: CitedSource[] } {
  const topic = interest.trim().replace(/\s+/g, " ").replace(/[.!?]+$/g, "").slice(0, 300) || "this";
  const sources = found.filter((source) => source.title.trim() && source.url.trim() && source.quote.trim()).slice(0, 2);
  const lead = `Okay. You're into “${topic}”.\n\nWhat step are you in right now?`;
  if (!sources.length) {
    return {
      message: `${lead}\n\nI looked for a real page to lean on and didn't find one I can cite, so I won't invent a try. Tell me the step you're on in one sentence.`,
      sources: [],
    };
  }
  const labels = ["Try this", "And try that"];
  const tries = sources.map((source, index) => {
    const line = firstSentence(source.quote);
    return `${labels[index] ?? "Try this"}: take one small move from this page and do it with your own idea. Stop before you finish. The page is a nudge, not the answer.\n“${line}”\nSource: ${source.title}\n${source.url}`;
  });
  const offer = sources.length === 1 ? "Here is one small way to get unstuck." : "Here are two small ways to get unstuck. Pick one.";
  return {
    message: `${lead}\n\nI'm not going to hand you the answer. ${offer}\n\n${tries.join("\n\n")}\n\nDo one of them, then tell me what happened and which step you're on now.`,
    sources,
  };
}

export function searchQuery(interest: string): string {
  const words = interest.replace(/[^\p{L}\p{N}\s'-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 120);
  return `${words || "creative making"} creative exercise hands-on`;
}

export function exerciseQuery(interest: string): string {
  const words = interest.replace(/[^\p{L}\p{N}\s'-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 120);
  return `${words || "creative making"} how to start a small exercise`;
}

export function firstSentence(quote: string): string {
  const clean = quote.replace(/\s+/g, " ").trim();
  const end = clean.search(/[.!?](\s|$)/);
  const sentence = end >= 40 ? clean.slice(0, end + 1) : clean;
  return sentence.slice(0, 280);
}

export async function askGuide(interest: string): Promise<{ message: string; sources: CitedSource[] }> {
  const response = await fetch("/api/unstuck", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ interest }),
  });
  const data = (await response.json().catch(() => null)) as { message?: unknown; sources?: unknown } | null;
  if (!response.ok || !data || typeof data.message !== "string") throw new Error("The lookup didn't answer.");
  const sources = Array.isArray(data.sources) ? data.sources.filter(isSource) : [];
  return { message: data.message, sources };
}

function isSource(value: unknown): value is CitedSource {
  if (!value || typeof value !== "object") return false;
  const source = value as CitedSource;
  return typeof source.title === "string" && typeof source.url === "string" && typeof source.quote === "string";
}
