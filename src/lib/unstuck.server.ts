import { z } from "zod";
import { composeUnstuck, exerciseQuery, searchQuery } from "./unstuck";
import { fetchPage, looksBlocked, quoteFromPage, safePublicUrl, searchWeb, type SearchHit } from "./web-tools.server";

const bodySchema = z.object({ interest: z.string().trim().min(1).max(500) }).strict();

type Tools = {
  searchWeb: (query: string, interest?: string) => Promise<SearchHit[]>;
  fetchPage: (url: string) => Promise<string | null>;
};

/** Look up the interest with a keyless web search, fetch the pages, and answer with sourced tries. */
export async function handleUnstuck(request: Request, tools: Tools = { searchWeb, fetchPage }) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) return Response.json({ message: "This lookup must start from this app." }, { status: 403 });
  const raw = await request.text();
  if (raw.length > 2_000) return Response.json({ message: "That note is too long to look up." }, { status: 413 });
  let parsed;
  try {
    parsed = bodySchema.safeParse(JSON.parse(raw));
  } catch {
    return Response.json({ message: "Say what you're interested in first." }, { status: 400 });
  }
  if (!parsed.success) return Response.json({ message: "Say what you're interested in first." }, { status: 400 });

  let hits: SearchHit[] = [];
  try {
    hits = await tools.searchWeb(searchQuery(parsed.data.interest), parsed.data.interest);
    if (hits.filter((hit) => relevantTo(hit, interestWords(parsed.data.interest))).length < 2) {
      const extra = await tools.searchWeb(exerciseQuery(parsed.data.interest), parsed.data.interest);
      const seen = new Set(hits.map((hit) => hit.url));
      hits = [...hits, ...extra.filter((hit) => !seen.has(hit.url))];
    }
  } catch {
    hits = [];
  }
  const usable = hits.filter((hit) => safePublicUrl(hit.url) && !looksBlocked(`${hit.title} ${hit.snippet}`));
  const pages = usable.filter((hit) => !new URL(hit.url).pathname.toLowerCase().endsWith(".pdf"));
  const pool = pages.length ? pages : usable;
  const words = interestWords(parsed.data.interest);
  const guides = pool.filter((hit) => !thinHost(hit.url));
  const ranked = [...(guides.length ? guides : pool)].sort((a, b) => usefulness(b, words) - usefulness(a, words));
  const relevant = ranked.filter((hit) => relevantTo(hit, words));
  const picked: SearchHit[] = [];
  const used = new Set<string>();
  for (const hit of relevant) {
    const matched = words.filter((word) => hasWord(hit.title, word));
    const exact = words.some((word) => hit.title.toLowerCase() === word);
    const repeatsExact = picked.some((chosen) => words.some((word) => chosen.title.toLowerCase() === word && matched.length === 1 && matched[0] === word && !exact));
    if (repeatsExact) continue;
    if (picked.length && matched.length && matched.every((word) => used.has(word)) && relevant.some((other) => words.some((word) => hasWord(other.title, word) && !used.has(word)))) continue;
    picked.push(hit);
    for (const word of matched) used.add(word);
    if (picked.length === 2) break;
  }
  const sources = await Promise.all(picked.map(async (hit) => {
    let quote = hit.snippet;
    try {
      const page = await tools.fetchPage(hit.url);
      if (page && !looksBlocked(page.slice(0, 500))) quote = quoteFromPage(page, hit.snippet);
    } catch {
      quote = hit.snippet;
    }
    return { title: hit.title, url: hit.url, quote };
  }));
  return Response.json(composeUnstuck(parsed.data.interest, sources));
}

const STOP = new Set(["about", "with", "from", "that", "this", "have", "your", "what", "when", "where", "which", "their", "them", "they", "into", "just", "still", "page", "pages", "been", "were", "will", "the", "and", "for", "you", "are", "but", "not", "can"]);

function interestWords(interest: string): string[] {
  return interest.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((word) => word.length >= 3 && !STOP.has(word));
}

function overlap(hit: SearchHit, words: string[]): number {
  const text = `${hit.title} ${hit.snippet}`;
  return words.reduce((count, word) => count + (hasWord(text, word) ? 1 : 0), 0);
}

function relevantTo(hit: SearchHit, words: string[]): boolean {
  if (!words.length) return true;
  return words.some((word) => hasWord(hit.title, word));
}

function hasWord(text: string, word: string): boolean {
  return new RegExp(`(?:^|[^\\p{L}\\p{N}])${word}(?:$|[^\\p{L}\\p{N}])`, "iu").test(text);
}

function usefulness(hit: SearchHit, words: string[]): number {
  const guide = /\b(how to|exercise|guide|workshop|tutorial|practice|beginner)\b/i.test(`${hit.title} ${hit.snippet}`);
  const titleHits = words.filter((word) => hasWord(hit.title, word)).length;
  return titleHits * 5 + overlap(hit, words) + (guide ? 2 : 0);
}

function thinHost(raw: string): boolean {
  const host = new URL(raw).hostname.replace(/^www\./, "");
  return host === "reddit.com" || host.endsWith(".reddit.com") || ["instagram.com", "youtube.com", "youtu.be", "tiktok.com", "facebook.com", "pinterest.com", "x.com", "twitter.com"].includes(host);
}
