# Zikelato groundedness benchmark exports

## Two layers (do not conflate)

| Layer | Command | What it proves |
| --- | --- | --- |
| **Structural** | `npm run benchmark:groundedness` (fixture) | Topic, step question, citation shape, relevance filters, abstention — **no live web, no quote proof** |
| **Grounding** | `npm run benchmark:groundedness:live` | Live search plus **fetch each URL** and check the **quote appears on the page** (not factual accuracy or source quality) |
| **Zikelato AI** | Same commands when `LOVABLE_API_KEY` is set | **gpt-6-astra** (Lovable gateway) scores relevance, pedagogy, and citation quality per case; results live under `ai` in the latest JSON/CSV |

Sourced **unstuck** replies (`POST /api/unstuck`) are scored for:

- Asking **what step you are in** (no finished answer)
- **Real citations** (title, URL, quote) on public HTTPS URLs
- **Title relevance** to the interest (named anchors)
- **No homonym traps** (e.g. “Want” when the user meant Nike)
- **Honest abstention** when nothing citable is found

## Run

**Fixture (deterministic, no network — use for CI and regression):**

```bash
npm run benchmark:groundedness
```

**Live web (depends on DuckDuckGo / Brave / Wikipedia; may rate-limit):**

```bash
npm run benchmark:groundedness:live
```

Optional environment:

- `ZIKELATO_BENCHMARK_ORIGIN` — default `http://localhost:8080` (live mode `Origin` header only)
- `ZIKELATO_BENCHMARK_OUT` — output directory (default `./benchmark-results`)
- `ZIKELATO_BENCHMARK_MODE` — `fixture` (default) or `live`
- `ZIKELATO_BENCHMARK_VERIFY` — `1` (default) fetch pages in live mode; `0` structural-only live run
- `LOVABLE_API_KEY` — enables **Zikelato AI** evaluation after each run (same key as reflection search / idea photo)
- `ZIKELATO_BENCHMARK_AI` — `0` to skip AI evaluation even when the key is set

## Outputs

Each run writes timestamped files plus:

- `groundedness-fixture-latest.json` / `groundedness-live-latest.json`
- Matching `.csv` rows (one row per case)