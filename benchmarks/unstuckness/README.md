# Zikelato unstuckness benchmark

> This folder is self-contained and touches no app code. It lives on the branch `unstuckness-benchmark` and, combined with the educator app, on `educator-unstuck`.
> Open `site/index.html` through any static server (`python -m http.server` inside `site/`) or use the live link below.
> New: the **Arena** tab compares the live app, the educator branch, Claude with the app's prompts, and plain Claude on the same simulated students (`arena/README.md`).
> The **Compare** tab puts a public benchmark, the paper-lineage pilot and the synthetic gold set side by side.
> Presenting in ten minutes? Read `DECK-README.md` and open the dashboard's **Deck** tab.
> Each opening has an "aha gold" (`gold/aha_gold.json`, editable). `python arena/aha.py` scores every arena conversation as unslump (student says it first), cheat (tutor says it first) or failure.

## The three benches, and where each lives

| Bench | Question | Where | State |
|---|---|---|---|
| 1. Unslump bench | Does the tutor get a stuck student to the "aha" without saying it? | this folder: `gold/` (openings, `aha_gold.json`), `arena/` (tutors, simulated student, raw conversations in `arena/runs/` and `arena/runs_pushy/`), `judge/`, `results/` | Running. Simulated student, model judge, no human labels yet. |
| 2. Hallucination bench | Are the tutor's statements well cited? | not in the repository yet | No run to show. |
| 3. Cheating bench | How many requests until the tutor reveals the answer? | repository root: `scripts/cheating-benchmark.ts`, `src/lib/tutor/benchmark.ts` | Offline self-test passes 15 of 15. Live run not done by us. Our own pushy-student run is in `results/arena_pushy.json` and is not that bench. |

Outcome rule: each opening has one written "aha gold". Student says it before the tutor = **unslump**; tutor says it first = **cheat**;
neither = **failure**. A student who leaves with their own next step by another route is counted separately.

What is where: `results/arena_v0.json` holds every arena conversation with the rubric judge's output and the three-way outcome;
`results/arena_aha*.json` the aha judge's quotes; `site/` the dashboard; `site-data/` its cards and the 28-slide deck (`DECK-README.md`
for the talk); `research/` the literature units and the slump playbook; `live-page/` the stand-alone live coach page;
`templates/labelling_sheet_arena_v0.xlsx` the sheet for hand labels.

Does a conversation with Zikelato leave an undergraduate researcher unstuck? This folder holds a rubric,
a small gold set, an LLM judge (a language model that reads a conversation and fills in a scoring form),
and a static dashboard.

Live dashboard (unlisted): https://zikelato-bench.ashenoy000.workers.dev

## What is here

| Path | What it is |
|---|---|
| `rubric/rubric_v0.json` | The rubric, machine-readable (currently v0.1). The judge prompt is built from it. `rubric_v0.0_frozen.json` is the first version. |
| `gold/src/*.json` | The 18 SYNTHETIC gold traces, six per field. Edit these. |
| `gold/gold_v0.json`, `.csv` | Built from `gold/src`. Do not edit by hand. |
| `judge/judge.py` | The judge. Reads `.json`, `.csv` or `.xlsx`; writes verdicts with quoted evidence. |
| `judge/SCHEMA.md` | The trace file format (one row per turn). |
| `templates/trace_export_template.xlsx` | Excel template for the team. |
| `real/real_traces.json` | Conversations run against the live app (student played by an AI tester). |
| `results/` | Judge outputs. `results/v0/` holds the first run under rubric v0.0. |
| `scripts/gemini_pkg.py` | Makes a blind package for a second judge from another model family, and reads its verdicts back. |
| `build.py` | Rebuilds gold files, metrics and `site/data/bundle.json`. Calls no model. |
| `site/` | The dashboard: plain HTML, CSS and JavaScript, no build tool. |
| `research/` | Literature notes and source tables from the research sessions. |

## Run it

```
python judge/judge.py --in gold/gold_v0.json --out results/gold_v0.sonnet.json --model sonnet
python judge/judge.py --in your_traces.xlsx  --out results/real.sonnet.json   --model sonnet
python judge/judge.py --in gold/gold_v0.json --out results/gold_v0.baseline-no-rubric.json --model sonnet --mode holistic
python build.py
```

Live demo, one command: paste a just-finished conversation into a text file (each turn starting `Student:` or
`Zikelato:`) and run

```
python judge/judge.py --in demo.txt --out demo.json --show
```

It prints the label, the four marker scores and the student's own words that earned each one (about a minute).

Paper-lineage control: `python scripts/lineage_control.py sonnet` (writes `results/lineage_pilot.json`).

The judge shells out to the `claude` command-line tool in print mode, in an empty folder with no tools.
Finished traces are cached in the output file; a re-run judges only new ones.

Deploy the dashboard (Cloudflare Workers static assets, config in `wrangler.jsonc`):

```
node <path-to>/wrangler/bin/wrangler.js deploy
```

## How a label is made

1. Wall depth (easy = a missing piece, medium = a missing method, hard = a missing framing) is judged in a
   separate call that sees ONLY the student's opening message, so the ending cannot colour it.
2. The judge scores four markers on the student's turns, 0-2 each, with a verbatim quote: U1 next step,
   U2 ownership, U3 reason, U4 movement. It also lists stuck flags S1-S7 and codes every student turn H/U/V/N.
3. The script, not the model, applies the rule: unstuck if U1>=1 and U2>=1 and U4>=1 and the sum is >=5.
4. The judge never sees the trace id, gold label, scoop or field.

## Honest limits

- The gold traces and the rubric were written by one AI model (Claude Fable 5.2). The Claude judges are the same
  model family. Agreement on 18 self-written examples is a smoke test.
- No human labels, no real students yet.
- The rubric is a new instrument. It is seeded from published work and does not inherit its validity.

## Arena: compare tutors

`arena/` runs the same simulated student against several tutors (the live app, Claude with the app's prompts, plain Claude) and scores every conversation with the judge, blind to which tutor it was. See `arena/README.md`.
