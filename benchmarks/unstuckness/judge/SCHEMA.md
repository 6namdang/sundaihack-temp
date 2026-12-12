# Trace file format

The judge accepts three file types. All carry the same information.

## Excel (.xlsx) or CSV: LONG format, one row per turn

Sheet name `turns` (or the first sheet). Header row, then one row per turn.

| Column | Required | Meaning |
|---|---|---|
| `trace_id` | yes | Any id that groups the turns of one conversation, e.g. `tester-03`. |
| `turn_index` | yes | 1, 2, 3 ... in the order spoken. |
| `role` | yes | `student` or `assistant`. Also accepted: user, human, me / ai, zikelato, bot, model, tutor. |
| `text` | yes | What was said. For the first row of a trace this is the student's starting idea. |
| `scoop` | first row only | connect, support, surprise or challenge. |
| `cup` | first row only | small, medium or large (how much the AI helps). |
| `app_version` | first row only | Any label for the app build, e.g. `2026-12-12-a`. Used to compare versions. |
| `domain`, `tester`, `notes` | optional, first row | Free text. |
| `gold_difficulty`, `gold_outcome` | optional, first row | Only if a HUMAN has labelled the trace: easy/medium/hard and stuck/unstuck. |

Zikelato shows a guide's reply and then the next guide question. Put both in one `assistant` row.

Do not put names or anything personal about a student in any cell.

## JSON

```json
{"traces": [
  {"id": "tester-03", "scoop": "challenge", "cup": "small", "app_version": "2026-12-12-a",
   "turns": [{"role": "student", "text": "..."}, {"role": "assistant", "text": "..."}]}
]}
```

## What comes back

`results/<name>.json`, one object per trace: `difficulty`, `outcome`, `outcome3` (stuck / unstuck_own /
unstuck_idea_handed), `score` (0-8), `scores` (U1-U4), `markers` (score, quote, turn, why for each),
`flags` (S1-S7 with quotes), `turn_codes` and `impasse` (H/U/V/N per student turn, longest run), `stuck_kind`.
