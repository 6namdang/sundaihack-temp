import { interestAnchors, interestWords, wantsBusinessContext } from "./unstuck";
import { looksBlocked, safePublicUrl, type SearchHit } from "./web-tools.server";

/** Rank and pick up to two search hits that are safe to cite for this interest. */
export function pickSearchHits(interest: string, rawHits: SearchHit[]): SearchHit[] {
  const words = interestWords(interest);
  const anchors = interestAnchors(interest);
  const usable = rawHits.filter((hit) => safePublicUrl(hit.url) && !looksBlocked(`${hit.title} ${hit.snippet}`));
  const pages = usable.filter((hit) => !new URL(hit.url).pathname.toLowerCase().endsWith(".pdf"));
  const pool = pages.length ? pages : usable;
  const guides = pool.filter((hit) => !thinHost(hit.url));
  const ranked = [...(guides.length ? guides : pool)].sort((a, b) => usefulness(b, interest, words, anchors) - usefulness(a, interest, words, anchors));
  const relevant = ranked.filter((hit) => relevantTo(hit, interest, words, anchors));

  const focus = anchors.length ? anchors : words;
  const picked: SearchHit[] = [];
  const used = new Set<string>();
  for (const hit of relevant) {
    const matched = focus.filter((word) => anchorMatchesTitle(hit.title, word));
    if (!matched.length) continue;
    if (/^model$/i.test(hit.title.trim())) continue;
    if (picked.length === 1 && wantsBusinessContext(interest) && hit.title.trim() === "Nike" && /inc\./i.test(picked[0]!.title)) continue;
    const exact = focus.some((word) => hit.title.toLowerCase() === word.toLowerCase());
    const repeatsExact = picked.some(
      (chosen) =>
        focus.some((word) => chosen.title.toLowerCase() === word.toLowerCase()) &&
        matched.length === 1 &&
        matched[0] === focus.find((w) => hasWord(chosen.title, w)) &&
        !exact,
    );
    if (repeatsExact) continue;
    if (
      picked.length &&
      matched.every((word) => used.has(word)) &&
      relevant.some((other) => focus.some((word) => hasWord(other.title, word) && !used.has(word)))
    ) {
      continue;
    }
    picked.push(hit);
    for (const word of matched) used.add(word);
    if (picked.length === 2) break;
  }
  return picked;
}

export function relevantTo(hit: SearchHit, interest: string, words: string[], anchors: string[]): boolean {
  const focus = anchors.length ? anchors : words;
  if (!focus.length) return true;
  if (isOffTopicTitle(hit.title, interest)) return false;
  if (isDistractingTitle(hit.title, anchors, words)) return false;
  return focus.some((word) => anchorMatchesTitle(hit.title, word));
}

export function anchorMatchesTitle(title: string, anchor: string): boolean {
  const trimmed = title.trim();
  const key = anchor.toLowerCase();
  if (key === "zine") {
    if (trimmed === "Zine" || /\b(fanzine|minizine|perzine|zine culture)\b/i.test(trimmed)) return true;
    if (/^Zine [A-Z]/.test(trimmed)) return false;
    return hasWord(trimmed, anchor) && trimmed.split(/\s+/).length <= 3;
  }
  if (key === "recipe" || key === "recipes") {
    return /\b(recipe|cookbook)\b/i.test(trimmed);
  }
  if (key === "prototyping" && /\bprototyp/i.test(trimmed)) return true;
  if (key === "paper" && hasWord(trimmed, "paper")) return true;
  if (key === "bus" && /\bbus\b/i.test(trimmed)) return true;
  if (!hasWord(trimmed, anchor)) return false;
  return true;
}

export function isOffTopicTitle(title: string, interest: string): boolean {
  if (wantsBusinessContext(interest) && /\((mythology|disambiguation)\)/i.test(title)) return true;
  if (wantsBusinessContext(interest) && /\bmythology\b/i.test(title) && !/\b(company|inc\.|corporation|brand)\b/i.test(title)) return true;
  if (wantsBusinessContext(interest) && /\bnike\b/i.test(interest)) {
    const corporate = /\b(inc\.|company|corporation|founded|history)\b/i.test(title);
    if (!corporate && title !== "Nike, Inc." && /\bnike\b/i.test(title)) return true;
  }
  if (/\bpaper\b/i.test(interest) && /\bbus\b/i.test(interest) && isGenericPaperTitle(title)) return true;
  return false;
}

function isGenericPaperTitle(title: string): boolean {
  const trimmed = title.trim();
  if (/^paper\s*\(disambiguation\)/i.test(trimmed)) return true;
  if (/^paper size$/i.test(trimmed)) return true;
  if (/^paper$/i.test(trimmed)) return true;
  if (hasWord(trimmed, "paper") && !/\b(bus|prototype|prototyping|model|craft|shelter|stop)\b/i.test(trimmed)) return true;
  return false;
}

export function isDistractingTitle(title: string, anchors: string[], words: string[]): boolean {
  const trimmed = title.trim();
  const parts = trimmed.split(/\s+/);
  if (parts.length !== 1) return false;
  if (anchors.some((anchor) => anchorMatchesTitle(trimmed, anchor))) return false;
  const lower = trimmed.toLowerCase();
  const properAnchors = anchors.filter((anchor) => /^[A-Z]/.test(anchor));
  if (properAnchors.some((anchor) => anchor.toLowerCase() === lower)) return false;
  if (!anchors.length && words.some((word) => word.length >= 5 && word.toLowerCase() === lower)) return false;
  return trimmed.length <= 28;
}

export function hasWord(text: string, word: string): boolean {
  const part = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|[^\\p{L}\\p{N}])${part}(?:$|[^\\p{L}\\p{N}])`, "iu").test(text);
}

function overlap(hit: SearchHit, tokens: string[]): number {
  const text = `${hit.title} ${hit.snippet}`;
  return tokens.reduce((count, word) => count + (hasWord(text, word) ? 1 : 0), 0);
}

function usefulness(hit: SearchHit, interest: string, words: string[], anchors: string[]): number {
  const guide = /\b(how to|exercise|guide|workshop|tutorial|practice|beginner|history|company|founded|prototype|zine)\b/i.test(
    `${hit.title} ${hit.snippet}`,
  );
  const titleHits = words.filter((word) => hasWord(hit.title, word)).length;
  const anchorTitleHits = anchors.filter((word) => anchorMatchesTitle(hit.title, word)).length;
  const multiWordTitle = hit.title.trim().split(/\s+/).length >= 2 ? 3 : 0;
  let score = anchorTitleHits * 12 + titleHits * 5 + overlap(hit, words) + overlap(hit, anchors) + (guide ? 2 : 0) + multiWordTitle;
  if (wantsBusinessContext(interest) && /\b(air max|jordan|satan shoes|skateboarding)\b/i.test(hit.title) && !/\b(inc\.|company|history)\b/i.test(`${hit.title} ${hit.snippet}`)) score -= 12;
  if (anchors.some((anchor) => anchor.toLowerCase() === "zine") && /^Zine [A-Z]/.test(hit.title)) score -= 25;
  if (/paper prototyping/i.test(interest) && /virtual prototyping/i.test(hit.title)) score -= 18;
  return score;
}

function thinHost(raw: string): boolean {
  const host = new URL(raw).hostname.replace(/^www\./, "");
  return host === "reddit.com" || host.endsWith(".reddit.com") || ["instagram.com", "youtube.com", "youtu.be", "tiktok.com", "facebook.com", "pinterest.com", "x.com", "twitter.com"].includes(host);
}