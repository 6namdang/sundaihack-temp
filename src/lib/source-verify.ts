import type { CitedSource } from "./store";
import { fetchPage, fetchWikipediaPlainText, safePublicUrl } from "./web-tools.server";

export type SourceVerification = {
  title: string;
  url: string;
  urlReachable: boolean;
  quoteOnPage: boolean;
  titleOnPage: boolean;
  error?: string;
};

export type GroundingCheck = {
  pass: boolean;
  sources: SourceVerification[];
};

/** Live check: page loads and the cited quote (or a substantial phrase from it) appears in the body. */
export async function verifyCitedSources(
  sources: CitedSource[],
  fetchImpl: typeof fetch = fetch,
): Promise<GroundingCheck> {
  if (!sources.length) return { pass: true, sources: [] };
  const sourcesOut: SourceVerification[] = [];
  for (const source of sources) {
    sourcesOut.push(await verifyOne(source, fetchImpl));
    await new Promise((resolve) => setTimeout(resolve, 600));
  }
  const pass = sourcesOut.every((item) => item.urlReachable && item.quoteOnPage);
  return { pass, sources: sourcesOut };
}

async function verifyOne(source: CitedSource, fetchImpl: typeof fetch): Promise<SourceVerification> {
  if (!safePublicUrl(source.url)) {
    return {
      title: source.title,
      url: source.url,
      urlReachable: false,
      quoteOnPage: false,
      titleOnPage: false,
      error: "URL blocked or not public https/http",
    };
  }
  try {
    let page = await fetchPage(source.url, fetchImpl);
    if (!page) page = await fetchWikipediaPlainText(source.url, fetchImpl);
    if (!page) {
      return {
        title: source.title,
        url: source.url,
        urlReachable: false,
        quoteOnPage: false,
        titleOnPage: false,
        error: "Fetch returned no readable text",
      };
    }
    const normalized = page.replace(/\s+/g, " ").trim();
    return {
      title: source.title,
      url: source.url,
      urlReachable: true,
      quoteOnPage: quoteAppearsOnPage(normalized, source.quote),
      titleOnPage: titleAppearsOnPage(normalized, source.title),
    };
  } catch (error) {
    return {
      title: source.title,
      url: source.url,
      urlReachable: false,
      quoteOnPage: false,
      titleOnPage: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

export function quoteAppearsOnPage(pageText: string, quote: string): boolean {
  const page = pageText.replace(/\s+/g, " ").toLowerCase();
  const clean = quote.replace(/\s+/g, " ").trim();
  if (clean.length < 20) return false;
  const head = clean.slice(0, 120);
  if (page.includes(head.toLowerCase())) return true;
  return slidingPhraseMatch(page, clean);
}

function titleAppearsOnPage(pageText: string, title: string): boolean {
  const trimmed = title.replace(/\s+/g, " ").trim();
  if (trimmed.length < 4) return false;
  return pageText.replace(/\s+/g, " ").toLowerCase().includes(trimmed.toLowerCase());
}

function slidingPhraseMatch(pageLower: string, quote: string): boolean {
  const words = quote.split(/\s+/).filter(Boolean);
  for (let len = Math.min(10, words.length); len >= 4; len--) {
    for (let start = 0; start <= words.length - len; start++) {
      const phrase = words.slice(start, start + len).join(" ").toLowerCase();
      if (phrase.length >= 24 && pageLower.includes(phrase)) return true;
    }
  }
  return false;
}