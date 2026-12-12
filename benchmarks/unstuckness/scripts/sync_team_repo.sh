#!/usr/bin/env bash
# Copy the shareable part of the benchmark into the team repository clone (benchmarks/unstuckness/).
# Private notes (BRAIN, STATE, PROMPTS, BRIEF), fetched pages, PDFs and caches are NOT copied.
set -euo pipefail
SRC=<local>/zikelato-bench
DST=${1:-<local>/zikelato-team-repo}/benchmarks/unstuckness
rm -rf "$DST"; mkdir -p "$DST/research"
rm -rf "$DST/traces"; for d in rubric gold judge templates real scripts site lovable arena questions golds traces taxonomy; do cp -r "$SRC/$d" "$DST/"; done
rm -rf "$DST/arena/runs_wip" "$DST/arena/blind"; find "$DST" -name ".env*" -delete
mkdir -p "$DST/results"; cp "$SRC"/results/*.json "$DST/results/"; cp -r "$SRC/results/v0" "$DST/results/"
rm -f "$DST/results/gemini_key.json" "$DST"/results/v0/*.log
cp "$SRC/README.md" "$SRC/build.py" "$SRC/pipeline.py" "$SRC/DECK-README.md" "$DST/"
for f in literature.md sources.tsv unstuckness-literature.md public-benchmarks.md lineages.json \
         hints-and-help-types.md prior-art-unstuck-tools.md rubric-v1-from-literature.json \
         ai2-hypothesis-benchmarks.md ai2-benchmarks.json; do
  [ -f "$SRC/research/$f" ] && cp "$SRC/research/$f" "$DST/research/"
done
mkdir -p "$DST/site-data"; cp "$SRC"/site-data/*.json "$DST/site-data/" 2>/dev/null || true   # top-level cards only; held material stays out
# the research session's swept hand-over replaces our own copies of the same files
if [ -d "$SRC/for-repo/benchmark" ]; then cp -r "$SRC/for-repo/benchmark/." "$DST/"; rm -f "$DST/research/HANDOVER-MANIFEST.md"; fi
mkdir -p "$DST/live-page"; [ -f <local>/zikelato-live/dist/index.html ] && cp <local>/zikelato-live/dist/index.html "$DST/live-page/index.html" || true
python "$SRC/scripts/scrub_share.py" "$DST"
find "$DST" -name __pycache__ -prune -exec rm -rf {} +
echo "synced to $DST"; du -sh "$DST"
