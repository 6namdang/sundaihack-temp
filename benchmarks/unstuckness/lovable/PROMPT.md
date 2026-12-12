# Paste-ready prompt for Lovable (to rebuild or restyle the benchmark dashboard)

Upload alongside this prompt: `site/data/bundle.json` (all the data) and, for reference, `site/index.html`,
`site/app.js`, `site/style.css` (the working plain-JavaScript version at https://zikelato-bench.ashenoy000.workers.dev).

How Lovable imports an existing repository was NOT checked from its documentation today. The safe route that
needs no import: start a new Lovable project, paste the prompt below, upload `bundle.json`.

---

Build a single-page dashboard called "Unstuckness benchmark for Zikelato". It reads one static file,
`bundle.json`, and has no backend. Mobile first. Do not invent any numbers or text: every number shown must be
computed from `bundle.json`.

`bundle.json` has these keys:
- `rubric`: `one_line`, `principles[]`, `unstuck_markers[]` (id, name, question, scale 0/1/2), `stuck_flags[]`,
  `outcome_rule`, `difficulty.levels[]`, `stuck_kind`, `turn_codes`, `known_limits[]`, `literature_basis[]`.
- `gold`: 18 traces. Each: `id`, `domain`, `subdomain`, `difficulty` (easy/medium/hard), `outcome` (stuck/unstuck),
  `scoop`, `idea`, `wall`, `turns[]` ({role: student|assistant, text}), `rationale`, `expected_flags[]`,
  `contested`, `contested_note`. Every gold trace must be shown with a visible "SYNTHETIC" badge.
- `judge_runs`: one entry per judge. `results[]` per trace: `label`, `outcome`, `outcome3`, `difficulty`, `score`
  (0-8), `scores`, `markers` (U1-U4: score, quote, turn, why), `flags[]`, `impasse.sequence`, `stuck_kind`, `summary`.
  `metrics`: `acc_outcome`, `acc_label`, `acc_difficulty`, `kappa_label`, `confusion` (6x6), `misses[]`,
  `by_domain`, `by_scoop`, `by_difficulty`. A run with `mode: "holistic"` is the no-rubric baseline.
- `keyword_baseline`, `judge_agreement`, `real` (live-app traces), `real_runs`, `real_findings[]`, `literature`.

Pages (tabs): Glance; Rubric; Gold traces (a 3 x 6 grid: field by six bins; click a cell to read the conversation as
chat bubbles with the judge's quoted evidence highlighted in the student's turns); Judge (comparison table of
methods, 6x6 confusion matrix, a bar per trace of the 0-8 score coloured by gold outcome with a line at 5);
Real traces (findings cards first, then the table); Literature (sources table with a read-status column).

Must keep:
1. Gold traces are editable in the browser (label, rationale, each turn), saved to local storage, with
   "Export gold_v0.edited.json" and "Import" buttons.
2. The caveat, shown wherever a judge number appears: the gold set and rubric were written by one AI model and
   judged by models of the same family; 18 examples; a smoke test, not validation.
3. A `noindex` robots meta tag. No analytics. No sign-in. No student data.
4. Colour: green for unstuck, warm red for stuck, never colour alone (always a word too). Light and dark themes.
