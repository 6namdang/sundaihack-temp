import { lookup } from "node:dns/promises";
import type { UnstuckSearchPlan } from "./unstuck";

export type SearchHit = { title: string; url: string; snippet: string };

const AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const WIKI_AGENT = "ZikelatoUnstuck/1.0 (grounded help prototype)";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function keepWikiHit(hit: SearchHit, term: string): boolean {
  if (term.toLowerCase() === "zine" && /^Zine [A-Z]/.test(hit.title.trim())) return false;
  return true;
}

type Lookup = (hostname: string, options: { all: true }) => Promise<{ address: string }[]>;

/** Public http(s) URL only. Blocks local and private addresses before a fetch. */
export function safePublicUrl(raw: string): URL | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (!host || host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) return null;
  if (isPrivateAddress(host)) return null;
  return url;
}

export function isPrivateAddress(address: string): boolean {
  const host = address.replace(/^\[|\]$/g, "").toLowerCase();
  if (host.includes(":") && (host === "::1" || host.startsWith("fc") || host.startsWith("fd") || host.startsWith("fe80:"))) return true;
  const mapped = host.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/);
  const ip = mapped?.[1] ?? host;
  const parts = ip.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!parts) return false;
  const a = Number(parts[1]);
  const b = Number(parts[2]);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31);
}

/** Resolve the host and refuse the URL if any address is private. */
export async function resolvePublicUrl(raw: string, lookupImpl: Lookup = lookup): Promise<URL | null> {
  const url = safePublicUrl(raw);
  if (!url) return null;
  try {
    const records = await lookupImpl(url.hostname, { all: true });
    if (!records.length || records.some((record) => isPrivateAddress(record.address))) return null;
  } catch {
    return null;
  }
  return url;
}

export function parseDuckDuckGoLite(html: string): SearchHit[] {
  const links = [...html.matchAll(/<a[^>]*href="(https?:\/\/[^"]+)"[^>]*class=['"]result-link['"][^>]*>([\s\S]*?)<\/a>/gi)];
  const snippets = [...html.matchAll(/<td class=['"]result-snippet['"]>([\s\S]*?)<\/td>/gi)];
  const hits: SearchHit[] = [];
  for (let i = 0; i < links.length; i++) {
    const link = links[i];
    const url = safePublicUrl(decode(link?.[1] ?? ""));
    const title = textOf(link?.[2] ?? "");
    const snippet = textOf(snippets[i]?.[1] ?? "");
    if (!url || !title || snippet.length < 40) continue;
    hits.push({ title: title.slice(0, 180), url: url.href, snippet: snippet.slice(0, 400) });
  }
  return hits.slice(0, 8);
}

export function looksBlocked(text: string): boolean {
  return /check your connection|disable any ad blockers|enable javascript|captcha|access denied|unusual traffic|bots use/i.test(text);
}

/** Quote a sentence from the fetched page when it overlaps the search snippet. Otherwise keep the snippet. */
export function quoteFromPage(pageText: string, snippet: string): string {
  const page = pageText.replace(/\s+/g, " ").trim();
  const sentences = page.split(/(?<=[.!?])\s+/).map((sentence) => sentence.trim());
  const action = sentences
    .filter((sentence) => sentence.length >= 60 && sentence.length <= 280 && /\b(try|start|sketch|fold|draw|cut|ask|write|test|practice|exercise|founded|company|prototype|recipe|zine)\b/i.test(sentence))
    .sort((a, b) => b.length - a.length)[0];
  if (action) return action.slice(0, 320);
  const factual = sentences.find((sentence) => sentence.length >= 80 && sentence.length <= 320);
  if (factual) return factual.slice(0, 320);
  const needle = snippet.replace(/\s+/g, " ").trim().slice(0, 80);
  const at = needle.length >= 24 ? page.toLowerCase().indexOf(needle.toLowerCase().slice(0, 24)) : -1;
  const window = at >= 0 ? page.slice(Math.max(0, at - 40), at + 280) : "";
  const quote = window.trim() || snippet.replace(/\s+/g, " ").trim();
  return quote.slice(0, 320);
}

export async function gatherUnstuckHits(plan: UnstuckSearchPlan, fetchImpl: typeof fetch = fetch): Promise<SearchHit[]> {
  const byUrl = new Map<string, SearchHit>();
  const add = (batch: SearchHit[]) => {
    for (const hit of batch) {
      if (!byUrl.has(hit.url)) byUrl.set(hit.url, hit);
    }
  };

  if (plan.directWikiTitles.length) {
    add(await wikipediaBatchHits(plan.directWikiTitles, fetchImpl));
    if (!byUrl.size) {
      await sleep(1_500);
      add(await wikipediaBatchHits(plan.directWikiTitles, fetchImpl));
    }
    if (byUrl.size) return [...byUrl.values()].slice(0, 12);
  }

  for (const term of plan.wikipediaTerms.slice(0, 3)) {
    const open = await wikipediaOpenSearch(term, fetchImpl).then((batch) => batch.filter((hit) => keepWikiHit(hit, term)));
    add(open.length ? open : await wikipediaHits(term, fetchImpl).then((batch) => batch.filter((hit) => keepWikiHit(hit, term))));
    await sleep(220);
    if (byUrl.size >= 8) break;
  }

  if (byUrl.size < 2) {
    add(await wikipediaHits(plan.webQuery, fetchImpl));
    await sleep(280);
  }
  if (byUrl.size < 2 && plan.exerciseQuery !== plan.webQuery) {
    add(await wikipediaHits(plan.exerciseQuery, fetchImpl));
    await sleep(280);
  }
  if (byUrl.size < 2) {
    add(await searchDuckDuckGoLite(plan.webQuery, fetchImpl));
  }

  return [...byUrl.values()].slice(0, 12);
}

export async function searchWeb(query: string, interest = query, fetchImpl: typeof fetch = fetch): Promise<SearchHit[]> {
  const response = await fetchImpl("https://lite.duckduckgo.com/lite/", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": AGENT, accept: "text/html" },
    body: `q=${encodeURIComponent(query)}`,
    redirect: "manual",
    signal: AbortSignal.timeout(12_000),
  });
  if (response.ok) {
    const hits = parseDuckDuckGoLite(await response.text());
    if (hits.length) return hits;
  }
  const brave = await searchBrave(query, fetchImpl);
  if (brave.length) return brave;
  return searchWikipedia(interest, fetchImpl);
}

export function parseBrave(html: string): { title: string; snippet: string; cloak: string }[] {
  const hits: { title: string; snippet: string; cloak: string }[] = [];
  for (const block of html.split('data-type="web"').slice(1)) {
    const title = textOf(block.match(/search-snippet-title[^>]*>([\s\S]*?)<\/div>/i)?.[1] ?? "");
    const snippet = textOf(
      block.match(/generic-snippet[\s\S]*?class="content[^"]*"[^>]*>([\s\S]*?)<\/div>/i)?.[1]
      ?? block.match(/line-clamp-2[^>]*>([\s\S]*?)<\/div>/i)?.[1]
      ?? "",
    );
    const cloak = block.match(/href="(\/go\/v1\/[^"]+)"/)?.[1] ?? "";
    if (!title || snippet.length < 40 || !cloak.startsWith("/go/v1/")) continue;
    hits.push({ title: title.slice(0, 180), snippet: snippet.slice(0, 400), cloak });
  }
  return hits.slice(0, 6);
}

async function searchBrave(query: string, fetchImpl: typeof fetch): Promise<SearchHit[]> {
  const response = await fetchImpl(`https://search.brave.com/search?q=${encodeURIComponent(query)}&source=web`, {
    headers: { "user-agent": AGENT, accept: "text/html" },
    redirect: "manual",
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) return [];
  const parsed = parseBrave(await response.text());
  const hits: SearchHit[] = [];
  for (const item of parsed) {
    const url = await resolveBrave(item.cloak, fetchImpl);
    if (!url) continue;
    hits.push({ title: item.title, url, snippet: item.snippet });
    if (hits.length >= 4) break;
  }
  return hits;
}

async function resolveBrave(cloak: string, fetchImpl: typeof fetch): Promise<string | null> {
  if (!cloak.startsWith("/go/v1/") || cloak.includes("..")) return null;
  const response = await fetchImpl(`https://search.brave.com${cloak}`, {
    headers: { "user-agent": AGENT, accept: "text/html" },
    redirect: "manual",
    signal: AbortSignal.timeout(8_000),
  });
  const location = response.headers.get("location");
  if (location) return safePublicUrl(new URL(location, "https://search.brave.com").href)?.href ?? null;
  if (!response.ok) return null;
  const html = await response.text();
  for (const raw of html.match(/https?:\/\/[^"'\\\s<>]+/g) ?? []) {
    const url = safePublicUrl(raw.replace(/&amp;/g, "&"));
    if (!url) continue;
    const host = url.hostname.replace(/^www\./, "");
    if (host === "search.brave.com" || host.endsWith(".brave.com") || host === "w3.org" || host === "www.w3.org") continue;
    return url.href;
  }
  return null;
}

async function searchWikipedia(query: string, fetchImpl: typeof fetch): Promise<SearchHit[]> {
  const proper = [...query.matchAll(/\b[A-Z][\p{L}\p{N}'-]+/gu)].map((match) => match[0]);
  const words = query.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((word) => word.length >= 4);
  const named = [...new Set([...proper, ...words.slice(0, 4)])].filter(Boolean);
  const queries = named.length ? named : [query];
  const hits: SearchHit[] = [];
  const seen = new Set<string>();
  for (const item of queries) {
    for (const hit of await wikipediaHits(item, fetchImpl)) {
      if (seen.has(hit.url)) continue;
      seen.add(hit.url);
      hits.push(hit);
    }
    const matched = new Set(hits.flatMap((hit) => words.filter((word) => hasWord(hit.title, word))));
    if (matched.size >= 2) break;
  }
  return hits.slice(0, 8);
}

function hasWord(text: string, word: string): boolean {
  return new RegExp(`(?:^|[^\\p{L}\\p{N}])${word}(?:$|[^\\p{L}\\p{N}])`, "iu").test(text);
}

async function searchDuckDuckGoLite(query: string, fetchImpl: typeof fetch): Promise<SearchHit[]> {
  const response = await fetchImpl("https://lite.duckduckgo.com/lite/", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": AGENT, accept: "text/html" },
    body: `q=${encodeURIComponent(query)}`,
    redirect: "manual",
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) return [];
  return parseDuckDuckGoLite(await response.text());
}

async function wikipediaOpenSearch(term: string, fetchImpl: typeof fetch): Promise<SearchHit[]> {
  const response = await fetchImpl(
    `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(term)}&limit=4&namespace=0&format=json`,
    { headers: { "user-agent": WIKI_AGENT, accept: "application/json" }, signal: AbortSignal.timeout(8_000) },
  );
  if (!response.ok) return [];
  const data = (await response.json()) as [string, string[], string[], string[]];
  const hits: SearchHit[] = [];
  const titles = data[1] ?? [];
  const descriptions = data[2] ?? [];
  const urls = data[3] ?? [];
  for (let i = 0; i < titles.length; i++) {
    const title = titles[i]?.trim() ?? "";
    const description = textOf(descriptions[i] ?? "");
    const href = urls[i] ?? "";
    const url = safePublicUrl(href);
    const snippet = description.length >= 40 ? description : `${title}. ${description}`.trim();
    if (!title || !url || snippet.length < 40) continue;
    hits.push({ title, url: url.href, snippet: snippet.slice(0, 400) });
  }
  return hits;
}

async function wikipediaBatchHits(titles: string[], fetchImpl: typeof fetch): Promise<SearchHit[]> {
  const unique = [...new Set(titles.map((title) => title.trim()).filter(Boolean))];
  if (!unique.length) return [];
  const titleParam = unique.map((title) => encodeURIComponent(title)).join("|");
  const response = await fetchImpl(
    `https://en.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&format=json&titles=${titleParam}`,
    { headers: { "user-agent": WIKI_AGENT, accept: "application/json" }, signal: AbortSignal.timeout(12_000) },
  );
  if (!response.ok) return [];
  const data = (await response.json()) as { query?: { pages?: Record<string, { title?: string; extract?: string; missing?: string }> } };
  const hits: SearchHit[] = [];
  for (const page of Object.values(data.query?.pages ?? {})) {
    if (page.missing !== undefined) continue;
    const title = page.title?.trim() ?? "";
    const extract = page.extract?.trim() ?? "";
    if (!title || extract.length < 40) continue;
    const url = safePublicUrl(`https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`);
    if (!url) continue;
    const snippet =
      extract
        .split(/(?<=[.!?])\s+/)
        .map((sentence) => sentence.trim())
        .find((sentence) => sentence.length >= 40) ?? extract.slice(0, 320);
    if (snippet.length < 40) continue;
    hits.push({ title, url: url.href, snippet: snippet.slice(0, 400) });
  }
  return hits;
}

export async function fetchWikipediaPlainText(rawUrl: string, fetchImpl: typeof fetch = fetch): Promise<string | null> {
  const url = safePublicUrl(rawUrl);
  if (!url || url.hostname.replace(/^www\./, "") !== "en.wikipedia.org") return null;
  const title = decodeURIComponent(url.pathname.replace(/^\/wiki\//, "").replace(/_/g, " "));
  if (!title) return null;
  const api = `https://en.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&format=json&titles=${encodeURIComponent(title)}`;
  const response = await fetchImpl(api, {
    headers: { "user-agent": WIKI_AGENT, accept: "application/json" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) return null;
  const data = (await response.json()) as { query?: { pages?: Record<string, { extract?: string }> } };
  const extract = Object.values(data.query?.pages ?? {})[0]?.extract?.trim();
  return extract && extract.length > 40 ? extract : null;
}

async function wikipediaHits(query: string, fetchImpl: typeof fetch): Promise<SearchHit[]> {
  const response = await fetchImpl(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&utf8=1&srlimit=5`, {
    headers: { "user-agent": WIKI_AGENT, accept: "application/json" },
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) return [];
  const data = (await response.json()) as { query?: { search?: { title?: string; snippet?: string }[] } };
  const hits: SearchHit[] = [];
  for (const item of data.query?.search ?? []) {
    const title = item.title?.trim() ?? "";
    const snippet = textOf(item.snippet ?? "");
    const quote = snippet.length >= 40 ? snippet : `${title}. ${snippet}`.trim();
    const url = safePublicUrl(`https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`);
    if (!title || !url || quote.length < 40) continue;
    hits.push({ title, url: url.href, snippet: quote.slice(0, 400) });
  }
  return hits;
}

export async function fetchPage(rawUrl: string, fetchImpl: typeof fetch = fetch, lookupImpl: Lookup = lookup): Promise<string | null> {
  const wiki = await fetchWikipediaPlainText(rawUrl, fetchImpl);
  if (wiki) return wiki;
  let current = await resolvePublicUrl(rawUrl, lookupImpl);
  if (!current) return null;
  for (let hop = 0; hop < 3; hop++) {
    const response = await fetchImpl(current, {
      redirect: "manual",
      headers: { "user-agent": AGENT, accept: "text/html,text/plain" },
      signal: AbortSignal.timeout(8_000),
    });
    if (response.status >= 300 && response.status < 400) {
      const next = response.headers.get("location");
      current = next ? await resolvePublicUrl(new URL(next, current).href, lookupImpl) : null;
      if (!current) return null;
      continue;
    }
    if (!response.ok || !response.body) return null;
    const type = response.headers.get("content-type") ?? "";
    if (!type.includes("text/html") && !type.includes("text/plain")) return null;
    const html = await readLimited(response, 200_000);
    if (!html) return null;
    return textOf(html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " "));
  }
  return null;
}

async function readLimited(response: Response, max: number): Promise<string | null> {
  const reader = response.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    total += value.byteLength;
    if (total > max) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

function textOf(html: string): string {
  return decode(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function decode(value: string): string {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, num: string) => String.fromCodePoint(Number(num)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ");
}
