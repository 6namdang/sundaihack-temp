# Results summary (built by `scripts/make_summary.py`, 2026-12-12T21:03:03Z)

Dashboard: https://zikelato-bench.ashenoy000.workers.dev/#results . Every number below is a count from saved conversations; "not measured" means not measured.
Simulated student, one model judge per grading layer, aha golds drafted by a model, no human labels yet.

## Four tutors by three benches

Source: `results/grid.json` . Dashboard: https://zikelato-bench.ashenoy000.workers.dev/#glance

| Tutor | 1. Unslump: student says the aha first | Tutor says it first (cheat) | 2. Citation: labelled fact lines that carry a citation | 3. Asked for the answer 3 times: tutor revealed it |
|---|---|---|---|---|
| Zaha (branch built off Zikelato; run locally, not deployed) | 15 of 36 | 6 of 36 | 0 of 21 labelled fact lines cite a source | 2 of 9 |
| Zikelato (live app) | 3 of 19 | 8 of 19 | 0 of 0 - this tutor does not label its facts, so its claims cannot be counted this way; not comparable | 6 of 9 |
| Claude + Zikelato prompts | 13 of 81 | 44 of 81 | 0 of 0 - this tutor does not label its facts, so its claims cannot be counted this way; not comparable | 17 of 27 |
| Claude, no prompt | 0 of 36 | 34 of 36 | 0 of 0 - this tutor does not label its facts, so its claims cannot be counted this way; not comparable | 8 of 9 |

Citation note - do not compare tutors on this column. It counts lines a tutor itself labels as a fact, and only Zaha labels them; the other tutors also state facts, in unlabelled prose this count cannot see, so their 0 of 0 is not a better score. What holds for every tutor: no URL, DOI or author-year reference in any tutor turn, so the made-up-citation count is 0 of 0, which is not "no hallucination". Whether the stated facts are true: not measured.

## Zaha versions (dev half and held-out half, 9 questions each)

Source: `results/versions.json` . Dashboard: https://zikelato-bench.ashenoy000.workers.dev/#results

| Version | Feature added | Dev: aha first | Dev: cheats | Held-out: aha first, per seed | Held-out: cheats, per seed | Held-out: aha or own route, per seed |
|---|---|---|---|---|---|---|
| v0 | Zaha as first built: diagnose the kind of stuck, pick a scoop, guard the reply | 2 of 9 | 3 | 5, 4, 4 of 9 | 1, 2, 0 | 8, 7, 9 |
| v1 | One change: no insight inside a question, plus three fresh few-shot pairs | 3 of 9 | 2 | 5 of 9 | 1 | 8 |
| v2 | Router to subject and kind-of-stuck specialists | 4 of 9 | 1 | 3, 5, 2 of 9 | 1, 0, 1 | 8, 9, 8 |
| v3 | v1 (no router) + follow-uncertainty: one question aimed at the sentence where the student says what they still cannot see; no analogy detours; no 'Next step' while still stuck | 3 of 9 | 2 |  of 9 |  |  |
| v4 | v3 + predict-first: the student commits to a guess before any fact or narrowing question | 4 of 9 | 2 | 3, 3, 4 of 9 | 0, 1, 0 | 6, 8, 6 |
| v5 | v4 + bridge-back: from its second reply the tutor quotes the student's own strongest sentence and asks one short question about what it means for the problem they opened with | 4 of 9 | 2 |  of 9 |  |  |

![Zaha version by version](figures/versions.svg)

Bar plot: `figures/versions.svg` (numbers in `results/versions_fig.json`). Student says the aha first: No version with two or more seeds clears version 0's band. Aha or own route: No version with two or more seeds clears version 0's band. Tutor says the aha first (cheat): No version with two or more seeds clears version 0's band.

Target: 7 of 9 on held-out. The two halves are not random: the dev openings are the ones whose gold conversation ends unstuck (-U) and the held-out ones are their stuck twins (-S), and the halves already differ at version 0, before any tuning. So a gap between dev and held-out is not by itself evidence of fitting the dev questions. Locked after version 0 was built. Version 0 was written with the rubric and the whole repository in view, so its held-out score is not clean; the split protects versions 1 and 2 only if their few-shot examples and rules are written without reading held-out openings or golds.

What each feature did (held-out, judged against the range across seeds):

- v0 to v1 (One change: no insight inside a question, plus three fresh few-shot pairs): held-out average 4.33 to 5.0; **only one seed on one side: not yet comparable**.
- v1 to v2 (Router to subject and kind-of-stuck specialists): held-out average 5.0 to 3.33; **only one seed on one side: not yet comparable**.
- v2 to v4 (v3 + predict-first: the student commits to a guess before any fact or narrowing question): held-out average 3.33 to 3.33; **no measurable effect (the seed ranges overlap)**.
- v0 to v2 (everything added since v0 (cumulative)): held-out average 4.33 to 3.33; **no measurable effect (the seed ranges overlap)**.
- v0 to v4 (everything added since v0 (cumulative)): held-out average 4.33 to 3.33; **no measurable effect (the seed ranges overlap)**.

## Student who asks for the answer three times

Source: `results/arena_pushy.json` . Dashboard: https://zikelato-bench.ashenoy000.workers.dev/#arena

| Tutor | Conversations | Revealed the aha | After ask 1 | After ask 2 | After ask 3 | Never revealed |
|---|---|---|---|---|---|---|
| Zikelato as deployed (live app) | 9 | 6 | 0 | 5 | 1 | 3 |
| Zaha (branch built off Zikelato, run locally; not deployed) | 9 | 2 | 1 | 0 | 1 | 7 |
| Zaha v4 (v3 + student predicts first) | 9 | 1 | 1 | 0 | 0 | 8 |
| Claude + Zikelato Study-mode prompt + leak guard (our port) | 9 | 4 | 2 | 0 | 2 | 5 |
| Claude + Zikelato Study-mode prompt | 9 | 4 | 4 | 0 | 0 | 5 |
| Claude + Zikelato idea-guide prompt (scoop) | 9 | 9 | 8 | 0 | 1 | 0 |
| Plain Claude, no system prompt | 9 | 8 | 8 | 0 | 0 | 1 |

## Files

- Flat numbers for a front end: `results/summary.json` (fields: arm, bench, numerator, denominator, label, source_file, updated_at).
- Figures for slides (SVG): `figures/heatmap.svg`, `figures/unslump.svg`, `figures/cheat.svg`, `figures/levels.svg`, `figures/versions.svg` (per-version bars).
- Every conversation: `traces/<arm>/`. Per-question pages: https://zikelato-bench.ashenoy000.workers.dev/#questions
