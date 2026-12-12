# Arena: compare tutors on the same stuck students

The question: does a tutor get a student unstuck *with the student's own idea*, or does it hand the idea over?
The same simulated student opens the same stuck research problem with every tutor ("arm"). The existing
judge (`judge/judge.py`, rubric v0.1) then scores each conversation without being told which arm produced it.

## Arms (in `adapters.py`)

| Arm id | What it is |
|---|---|
| `zikelato_app` | The deployed app, called on its own reply endpoint (`POST /api/zk`), guest mode, "I'm stuck", one scoop, medium cup. Its base model is GPT-based. |
| `claude_zk_study` | Claude with the Study-mode system prompt, verbatim from `src/lib/tutor/policy.ts` |
| `claude_zk_study_guarded` | The same plus our Python port of the app's leak guard (draft, check, rewrite, fallback) |
| `claude_zk_mix` | Claude with the idea-guide (scoop) prompt, verbatim from `src/lib/live-relay.server.ts` |
| `vanilla_claude` | Claude with no system prompt |

Prompts are stored in `prompts/` as extracted at commit `1dc8c7c` of the team repository.

## Add your own tutor

Write a class with `start(scenario)` and `reply(student_text) -> str`, give it an `info` dict, and add it to
`ARMS`. `scenario` has `id`, `idea` (the student's opening message), `wall`, `scoop`, `domain`, `difficulty`.

## Run

```
python arena/run.py chat --arms vanilla_claude,claude_zk_study,claude_zk_mix --set U --reps 1
python arena/run.py chat --arms zikelato_app --set U --workers 1     # the live app: one call at a time
python arena/run.py judge     # blind: the judge sees opaque ids and the turns only
python arena/run.py table     # writes results/arena_v0.json
python build.py               # puts it on the dashboard (Arena tab)
```

`--set U` = the nine gold openings whose id ends in `-U`, `S` = the other nine, `all`, or a comma list of ids.
Finished conversations are saved in `arena/runs/<arm>/` and skipped on a rerun.

## Which model runs the Claude arms

- With `ANTHROPIC_API_KEY` in the environment, or in a `.env` file in the project root (ignored by git; never
  commit it), every Claude arm and the student call the Anthropic API with the model ids in `MODEL_IDS`.
- Without a key, they run through the `claude` command-line tool (same model family; the tool adds one identity
  line of its own to the system prompt).
- Each saved conversation records which backend made it.

## Read the numbers with these in mind

- The student is a language model. Its instructions say: take a ready answer with thanks and add no reasoning;
  think one step further when given something to think with. That builds in part of any gap between a tutor
  that answers and a tutor that asks. Test with people before quoting a rate.
- Small counts; the table gives the count in every cell and a 95% interval.
- Student, judge and three arms are all Claude models. The live app is GPT-based, so that arm differs from the
  others in base model as well as in framework.
- The app endpoint's request shape was observed from the app's own page on 2026-12-12; the "prepared" fallback
  question we send is taken from the team's source and may differ from the deployed list.
