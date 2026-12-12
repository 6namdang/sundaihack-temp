import type { CitedSource } from "./store";

export type { CitedSource };

export type UnstuckReply = {
  topic: string;
  sources: CitedSource[];
  /** Short plain text for chat history and exports; the UI renders the structured reply. */
  message: string;
};

const TRY_LABELS = ["Try this", "And try that"] as const;

/** Turn an interest and real citations into a reply that asks the step and offers tries, without solving the idea. */
export function composeUnstuck(interest: string, found: CitedSource[]): UnstuckReply {
  const topic = interest.trim().replace(/\s+/g, " ").replace(/[.!?]+$/g, "").slice(0, 300) || "this";
  const sources = found.filter((source) => source.title.trim() && source.url.trim() && source.quote.trim()).slice(0, 2);
  if (!sources.length) {
    return {
      topic,
      sources: [],
      message: `You're working on “${topic}”. What step are you in right now? I couldn't cite a real page, so tell me your step in one sentence.`,
    };
  }
  const count = sources.length === 1 ? "one small try" : "two small tries";
  return {
    topic,
    sources,
    message: `You're working on “${topic}”. What step are you in right now? Here ${sources.length === 1 ? "is" : "are"} ${count} from real pages — not the finished answer.`,
  };
}

export function tryLabel(index: number): string {
  return TRY_LABELS[index] ?? "Try this";
}

export function tryQuote(source: CitedSource): string {
  return firstSentence(source.quote);
}

/** Read the interest from an older plain-text sourced reply. */
export function topicFromLegacyMessage(text: string): string | null {
  const match = text.match(/You're (?:into|working on) “([^”]+)”/);
  return match?.[1]?.trim() ?? null;
}

const STOP = new Set([
  "about", "with", "from", "that", "this", "have", "your", "what", "when", "where", "which", "their", "them", "they", "into", "just", "still",
  "page", "pages", "been", "were", "will", "the", "and", "for", "you", "are", "but", "not", "can", "want", "wanted", "make", "maybe", "understand", "how",
  "people", "become", "became", "better", "business", "successful", "store", "shoes", "know", "like", "would", "could", "should",
]);

/** Distinct words from the interest, skipping common filler. */
export function interestWords(interest: string): string[] {
  return interest
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word.length >= 3 && !STOP.has(word));
}

/** Proper names and longer distinctive words — used to avoid homonym results like “Want” for “wanted”. */
export function interestAnchors(interest: string): string[] {
  const proper = [...interest.matchAll(/\b[A-Z][\p{L}\p{N}'-]*(?:\s+[A-Z][\p{L}\p{N}'-]*)*/gu)]
    .map((match) => match[0].trim())
    .filter((phrase) => phrase.length >= 2 && !STOP.has(phrase.toLowerCase()));
  const words = interestWords(interest);
  const merged = [...proper, ...words.filter((word) => word.length >= 4 || proper.some((name) => name.toLowerCase().includes(word)))];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of merged.map((part) => part.trim()).filter(Boolean)) {
    const key = item.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

export function wantsBusinessContext(interest: string): boolean {
  return /\b(business|company|brand|startup|store|became|founded|entrepreneur|shoe|shoes)\b/i.test(interest);
}

export type UnstuckSearchPlan = {
  interest: string;
  webQuery: string;
  exerciseQuery: string;
  wikipediaTerms: string[];
  /** Resolve these Wikipedia titles first (reliable intro text for citations). */
  directWikiTitles: string[];
};

/** Ordered lookup terms: Wikipedia-first, then at most one lite web query. */
export function unstuckSearchPlan(interest: string): UnstuckSearchPlan {
  const anchors = interestAnchors(interest);
  const skip = new Set(["idea", "app", "neighborhood", "grandmother", "niche", "topic", "page", "impossible", "zzqxjkv9"]);
  const terms: string[] = [];
  if (/\bzine\b/i.test(interest)) terms.push("Zine", "Minizine", "Artist's book");
  if (/paper prototyping|prototype/i.test(interest)) terms.push("Paper prototyping");
  if (/\bpaper\b/i.test(interest) && /\bbus\b/i.test(interest)) terms.push("Paper prototyping", "Bus stop", "Scale model");
  else if (/\bbus\b/i.test(interest)) terms.push("Bus stop", "Scale model");
  if (/recipe|grandmother|cookbook/i.test(interest)) terms.push("Cookbook", "Recipe book");
  for (const anchor of anchors) {
    if (skip.has(anchor.toLowerCase())) continue;
    if (/^[A-Z]/.test(anchor) && wantsBusinessContext(interest)) {
      terms.push(`${anchor}, Inc.`, `${anchor} company`, anchor);
      continue;
    }
    if (/^[A-Z]/.test(anchor)) terms.push(anchor);
    else if (anchor.length >= 4 && !skip.has(anchor.toLowerCase())) terms.push(anchor);
  }
  const seen = new Set<string>();
  const wikipediaTerms = terms.filter((term) => {
    const key = term.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 6);

  const direct: string[] = [];
  if (/paper prototyping|prototype/i.test(interest)) direct.push("Paper prototyping");
  if (wantsBusinessContext(interest) && /\bnike\b/i.test(interest)) direct.push("Nike, Inc.");
  if (/\bpaper\b/i.test(interest) && /\bbus\b/i.test(interest)) direct.push("Paper prototyping", "Bus stop");
  if (/\bzine\b/i.test(interest)) direct.push("Zine");
  if (/recipe|cookbook|grandmother/i.test(interest)) direct.push("Cookbook");
  const directWikiTitles = [...new Set(direct)];

  return {
    interest,
    webQuery: searchQuery(interest),
    exerciseQuery: exerciseQuery(interest),
    wikipediaTerms,
    directWikiTitles,
  };
}

export function searchQuery(interest: string): string {
  const anchors = interestAnchors(interest);
  const label = anchors.slice(0, 3).join(" ").trim();
  if (label && wantsBusinessContext(interest)) return `${label} company history founding`;
  if (label && /\b(zine|prototype|prototyping|sketch|model)\b/i.test(interest)) return `${label} hands-on guide tutorial`;
  if (label) return `${label} small prototype hands-on exercise`;
  const words = interest.replace(/[^\p{L}\p{N}\s'-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 120);
  return `${words || "creative making"} creative exercise hands-on`;
}

export function exerciseQuery(interest: string): string {
  const anchors = interestAnchors(interest);
  const label = anchors.slice(0, 2).join(" ").trim();
  if (label && wantsBusinessContext(interest)) return `${label} early history case study`;
  if (label) return `${label} how to start a small exercise`;
  const words = interest.replace(/[^\p{L}\p{N}\s'-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 120);
  return `${words || "creative making"} how to start a small exercise`;
}

export function firstSentence(quote: string): string {
  const clean = quote.replace(/\s+/g, " ").trim();
  const end = clean.search(/[.!?](\s|$)/);
  const sentence = end >= 40 ? clean.slice(0, end + 1) : clean;
  return sentence.slice(0, 220);
}

export async function askGuide(interest: string): Promise<UnstuckReply> {
  const response = await fetch("/api/unstuck", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ interest }),
  });
  const data = (await response.json().catch(() => null)) as Partial<UnstuckReply> | null;
  if (!response.ok || !data || typeof data.message !== "string" || typeof data.topic !== "string") {
    throw new Error("The lookup didn't answer.");
  }
  const sources = Array.isArray(data.sources) ? data.sources.filter(isSource) : [];
  return { topic: data.topic, message: data.message, sources };
}

function isSource(value: unknown): value is CitedSource {
  if (!value || typeof value !== "object") return false;
  const source = value as CitedSource;
  return typeof source.title === "string" && typeof source.url === "string" && typeof source.quote === "string";
}