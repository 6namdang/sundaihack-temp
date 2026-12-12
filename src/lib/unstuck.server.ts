import { z } from "zod";
import { composeUnstuck, unstuckSearchPlan } from "./unstuck";
import { pickSearchHits } from "./unstuck-sources";
import { fetchPage, gatherUnstuckHits, looksBlocked, quoteFromPage, type SearchHit } from "./web-tools.server";

const bodySchema = z.object({ interest: z.string().trim().min(1).max(500) }).strict();

type Tools = {
  gatherHits: (interest: string) => Promise<SearchHit[]>;
  fetchPage: (url: string) => Promise<string | null>;
};

/** Look up the interest with a keyless web search, fetch the pages, and answer with sourced tries. */
export async function handleUnstuck(
  request: Request,
  tools: Tools = {
    gatherHits: (interest) => gatherUnstuckHits(unstuckSearchPlan(interest)),
    fetchPage,
  },
) {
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
    hits = await tools.gatherHits(parsed.data.interest);
  } catch {
    hits = [];
  }
  const picked = pickSearchHits(parsed.data.interest, hits);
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

