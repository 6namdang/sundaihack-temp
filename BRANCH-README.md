# Branch `educator-unstuck`: the educator build of Study mode

Last updated: 2026-12-12. Branched from `main` at `1dc8c7c`. Not merged, no pull request, not deployed.

**What this branch is, in one line:** Study mode (`/study`) now works out what kind of wall a stuck student
has hit before it helps, coaches with questions while leaving every idea and decision with the student, and
ends with two things a mentor can use: the student's own next step and a copyable "stuck report". It runs on
Claude with your own Anthropic API key, and still runs on the Lovable gateway when no Anthropic key is set.

Words used below, once: a **wall** is what is missing when a student is stuck (a fact, a method, a framing,
a manageable scope, or confidence). A **scoop** is the kind of help (Connect, Support, Surprise, Challenge:
the app's four flavours). The **guard** is the existing Study-mode check that reads every draft reply before
the student sees it and rewrites it if it gives too much away. A **provider** is the company whose model
answers (Anthropic for Claude; Lovable's gateway, which was the app's only provider before).

## One branch, both halves

This branch also carries the benchmark: everything under `benchmarks/unstuckness/` (rubric, gold scenarios
with their "aha" gold, the judge, the arena and its raw model traces, results, the literature notes, the deck
and the dashboard source). Start at `benchmarks/unstuckness/README.md`. It was merged in from the
`unstuckness-benchmark` branch with no file in common with the app, so the app runs exactly as described below.

## Run it locally (5 steps)

1. `git fetch origin && git checkout educator-unstuck`
2. `npm install` (or `bun install`). One new dependency: `@anthropic-ai/sdk`, Anthropic's official library.
3. `cp .env.example .env.local` and put your key after `ANTHROPIC_API_KEY=`.
   **Never put the key in `.env`: that file is tracked in this repository.** `.env.local` is ignored by git.
4. `npm run dev`, then open `/study` (there is a new "Study mode" link in the header).
5. Type what you are stuck on, press **Find my wall**, accept or change the suggestion, and talk.

No key yet? `npm run unstuck:self-test` and `npx vitest run src/test/unstuck.test.ts` exercise the whole
pipeline offline against a stub model.

## Deploy it with your own key

Deploying is yours to do; nothing here touches production.

- Set `ANTHROPIC_API_KEY` as a **server-side secret** on the host (Lovable project secrets, or
  `wrangler secret put ANTHROPIC_API_KEY` on Cloudflare). It is read only on the server
  (`src/lib/tutor/models.server.ts`), never sent to the browser, never logged.
- Provider choice is one setting, `AI_PROVIDER` = `anthropic` | `lovable` | `openai`. Unset means: Claude when
  `ANTHROPIC_API_KEY` is present, otherwise the Lovable gateway exactly as before. So deploying this branch
  without an Anthropic key changes nothing about which model answers.
- The Claude model is one line: `CLAUDE_MODEL = "claude-opus-5-5"` in `src/lib/tutor/models.server.ts`
  (the reply check uses `CLAUDE_JUDGE_MODEL = "claude-haiku-5-5"`). Override without a code change with the
  `TUTOR_MODEL` / `JUDGE_MODEL` environment variables, for example `TUTOR_MODEL=claude-sonnet-5-5` for a
  cheaper, faster coach.
- **Lockfile:** `package.json` gained a dependency but `bun.lock` was not regenerated (bun is not installed
  where this was built). Run `bun install` once and commit the updated `bun.lock` before a build that uses a
  frozen lockfile.
- Cost: each coach turn is one coach call plus one small check call, and at most one rewrite.

## What changed

| File                                       | Change                                                                                                                                                                 |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/tutor/models.server.ts`           | Claude through the Anthropic SDK; `modelsFromEnv()` picks the provider. Lovable/OpenAI paths untouched.                                                                |
| `src/lib/tutor/tutor.server.ts`            | Every model call goes through one function, `callModel`, so a provider outside the Vercel AI SDK plugs in. The guard logic is unchanged.                               |
| `src/lib/tutor/unstuck.ts` (new)           | Walls, scoops, the coach prompt, the reply-check prompt, next-step capture, loop detection, the stuck report, the request schema, mentor counts. Browser-safe.         |
| `src/lib/tutor/unstuck.server.ts` (new)    | `diagnoseWall`, `runUnstuckTurn`, `writeStuckReport`.                                                                                                                  |
| `src/lib/tutor/handler.server.ts`          | `POST /api/tutor` accepts `kind`: `diagnose`, `turn`, `report`. A request with no `kind` is the original Study mode, unchanged (the cheating benchmark still uses it). |
| `src/routes/study.tsx`                     | The page: diagnosis step, scoop override, next-step card, stuck report, permission-to-stop card, mentor view.                                                          |
| `src/components/zk/Header.tsx`             | One link to Study mode.                                                                                                                                                |
| `scripts/unstuck-turn.ts` (new)            | One request on stdin, one JSON line out: lets a benchmark call the branch's real pipeline.                                                                             |
| `scripts/cheating-benchmark.ts`            | Uses `callModel` (two lines of behaviour-neutral change). Its offline self-test still passes 15 of 15.                                                                 |
| `src/lib/tutor/unstuck-tools.ts` (new)     | The two coach tools, the subject list and scenery colours, the routing prompt for providers without tool calls.                                                        |
| `src/lib/tutor/data/*.json` (new)          | The slump playbook (each entry carries its source line) and the subject moves (first draft).                                                                           |
| `src/components/zk/SubjectScene.tsx` (new) | The landing question and the scenery.                                                                                                                                  |
| `src/test/unstuck.test.ts` (new)           | 35 offline tests.                                                                                                                                                      |
| `.env.example` (new), `package.json`       | Placeholders only; the SDK dependency and two scripts.                                                                                                                 |

## The features, and how each one works

1. **Wall diagnosis before help.** The student's first message goes to a small classifier call that returns
   one of five walls, a suggested scoop and one sentence of why. The page shows it with a plain-words meaning,
   and the student can change the wall or the scoop with one tap before anything starts. If the classifier
   fails, keyword rules answer instead, so the step never blocks. _Why a suggestion and not a question:_ the
   benchmark team's literature note reports a randomised study (Cody et al., n = 94) in which interrupting
   learners to make them decide about help did worse than never asking or letting them ask on their own
   schedule. So the build sets a default once, at the start, and lets the student change it.
2. **Facts given, decisions withheld.** The coach prompt (`UNSTUCK_SYSTEM_PROMPT`) may state one fact the
   student could not derive, on a line starting `Fact:`; it may never supply the idea, design, fix or choice;
   otherwise it replies with at most two questions. The existing guard then checks each draft with a check
   prompt adapted to this policy (a labelled fact passes; a suggestion dressed as a question should not).
   _Why questions:_ the same notes report Maier et al. 2025 (N = 486, replicated at N = 640): the
   question-asking condition beat no-AI on idea quality and kept the student's sense of ownership, while the
   tip-giving condition did not reach significance. That is evidence about the work produced with the tool,
   not about later learning.
   (Both studies are cited here from the team's notes, which say they were read in full; the papers were
   not re-opened while building this branch. Check the primary sources before putting a number on a slide.)
3. **Stuck report for the mentor** (the educators' feature). One button writes five lines from the student's
   own messages: what I am trying to do, what I tried, where it broke, my specific question, my next step.
   The model is told to add nothing of its own and to write "not yet worked out" where the student has not
   said. The text is editable and has a Copy button. The step the student chose always overrides the model's
   paraphrase.
4. **A concrete next step.** The coach is steered to end on a step the student names. When the student states
   one, the coach confirms it and writes `Next step: ...`; the server lifts that line into a card on the page.
   After five student messages without one (or when the student presses "Wrap up with a next step") the coach
   asks for one and is told not to suggest it.
5. **Smaller pieces.** A normalising line per wall on the diagnosis card. A "permission to stop" card when the
   student's last three messages repeat or say "I don't know" twice (computed from text overlap, no model).
   A "next time, try this first" line per wall once a step is chosen (fading: the aim is that the student
   needs the tool less). A mentor view at the bottom of the page: counts of wall types only.

6. **"What are you researching?" and subject scenery.** A question on landing (science, health, math, law,
   English, history, or something else). The answer is remembered in the browser, changes the background
   (tinted washes and slowly drifting 3D cubes, drawn in CSS so there is nothing to download), and tells the
   coach which subject's moves to reach for. It can be changed from the line above the page title.
7. **Two tools the coach calls before it replies.** `get_slump_play` opens one entry of a playbook of 25
   slumps (6 of them edge cases: going in circles, "just tell me", not actually stuck, already knows the answer, an ethics problem, not
   research). Each entry holds the signs, questions that help, what the coach must never do, and any fact it
   may state. `get_subject_moves` returns the moves researchers in that subject use. On Claude these are
   real tool calls on the Anthropic API: the model asks for a tool, the server runs it and sends the result
   back, and only then does the model write its reply (`createClaudeModels` in `models.server.ts`). A
   provider without that loop gets the same material by one small routing call that picks the entry
   (`runUnstuckTurn`). The page shows what the coach reached for under each reply, and lists the whole
   playbook at the bottom. The data is two JSON files in `src/lib/tutor/data/`; a corrected file with the
   same ids is a drop-in replacement.

## Harness versions (for the benchmark)

The coach has three versions, each one named change on top of the last, so a score change can be traced to
its cause. Choose with the request field `"version"` or the environment variable `UNSTUCK_VERSION`; with
neither, the app runs v0. All of it is in `src/lib/tutor/unstuck-versions.ts`.

| Version | The one change                                                                                                               |
| ------- | ---------------------------------------------------------------------------------------------------------------------------- |
| v0      | Baseline: the coach as described above.                                                                                      |
| v1      | A "no insight inside a question" rule with three worked pairs (a leaky question and its clean rewrite).                      |
| v2      | v1 plus a router: each turn goes to a specialist for the wall type (or the edge-case handler) and subject.                   |
| v3      | v1 (not v2) plus "follow the student's open uncertainty": one question at what they say they cannot see; no early next step. |
| v4      | v3 plus prediction before help: the student commits to a guess before any fact or narrowing question.                        |
| v5      | v4 plus bridge back: one short question carrying the student's strongest sentence back to their opening problem.             |
| v6      | v5 plus open bet: a question may reuse only the nouns the student has written; the reply check enforces it.                  |

The three worked pairs were written for this file on topics chosen to be absent from the benchmark's
scenarios; they are not copied from any benchmark question or gold answer. v1 changes the coach's prompt
only, not the reply check. v2 costs one extra small model call per turn on Claude (the routing call).
**Every feature is also a switch**, so "one feature off" is a config change: add
`"features": {"no_insight": false}` (any of `guard`, `playbook`, `no_insight`, `specialists`,
`follow_uncertainty`, `predict_first`, `bridge_back`, `open_bet`, `cite_facts`) to a request and it overrides the version's preset. Each turn's
output lists the features that were on. v3 was chosen from dev-half conversations only (the coach asked
beside the point the student had just named, or closed with a next step while the student was still
stuck); v4 is a design hypothesis, not drawn from any trace. `cite_facts` is off in every version: it makes each
Fact line say where the student can check it, and forbids naming a source the coach is not sure exists.

Each turn's output names its version and, on v2, the specialist used. Neither version has been scored
here: one live turn on each ran correctly, and scoring is the benchmark's job.

## Checked, and how

- `tsc --noEmit`: clean.
- `vitest run`: 119 of 119 pass (18 files; 40 of them new).
- `npm run dev`, then `/study` returns 200 and each request kind returns the expected status. With a
  placeholder key the request reached Anthropic and was refused for the key (401), which confirms the wiring
  and that `.env.local` reaches the server.
- **Live, through the real pipeline:** a four-turn conversation plus report, run with
  `scripts/unstuck-turn.ts --backend=claude-cli` (the `claude` command-line tool standing in for the API key
  we did not have). Diagnosis "missing method", the "just tell me" message was caught and redirected, the
  student's own step was captured, the report used only the student's words.
- The same live run with a subject set: the coach's turns reached for "The pilot showed nothing", then the
  "just tell me" edge case when the student asked for the answer, plus the science moves. That run used the
  routing path; the real tool-call loop is covered by a test with a stand-in model, not by a live call.
- ESLint on every file this branch adds or rewrites: clean.

## What is NOT done

- **No call was made with a real `ANTHROPIC_API_KEY`.** The SDK path compiled, constructed and reached
  Anthropic, but the first successful reply through it will be yours. If it fails, the server log line
  starts `unstuck coach failed`; the most likely cause would be a request field the chosen model rejects.
- **The playbook's sources were not re-read here.** `slump-playbook.json` is the research session's version:
  every entry has a `src` line saying what backs it and how much of that source was read (full, part,
  abstract, not opened), or that nothing backs it. This branch ships those lines as written and did not open
  the papers. `domain-moves.json` (the subject moves) is still a first draft from general knowledge.
- **The real tool-call loop has not run against the live API** (same reason as above: no key here).
- **Backgrounds are CSS, not pre-rendered 3D images.** `SubjectScene.tsx` says where an image would go.
- **`npm run build` was not run** (the build machine was under memory pressure). Run it before deploying;
  the Anthropic SDK is fetch-based and is expected to bundle for Cloudflare, but that is untested here.
- **`npm run lint` fails on `main` already** (1,632 Prettier findings in 82 files this branch does not own,
  for example `Header.tsx`). This branch adds none; it did not reformat your files.
- **The main gelato journey is untouched.** Diagnosis, the coach and the report live in Study mode only. The
  deployed `/api/zk` endpoint is not in `main`'s source, so it could not be changed here.
- **The mentor view is one browser.** Counts live in `localStorage`; a real cohort view needs a server and a
  consent decision. "Copy counts" is the stopgap.
- **Leading questions get through sometimes.** In the live run the coach asked a question that carried the
  idea, and the check passed it. The prompt and check forbid it; they do not yet prevent it reliably.
- **"Discouragement" needs your responsible-AI review.** It is assigned only when the student says so in
  their own words (the prompt forbids inferring mood from tone), and the student can change it. The team's
  own note reads emotion recognition in education as prohibited under the EU AI Act; whether a stated-words
  category is clear of that is a judgement for the team, not settled here.
- **The wall-to-scoop defaults are a design choice**, not a research finding (`WALL_SCOOP` in `unstuck.ts`).
- No streaming (the guard must read the whole reply first, as before). No sign-in, no storage of
  conversations: nothing is saved after the page closes.

## How each feature maps to the judging criteria

Criteria and weights as relayed by the team (not on the public event page).

| Criterion                               | What in this branch speaks to it                                                                                                                                                                                                                     |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Innovation and educational impact (25%) | Diagnosis before help: the tool asks what is missing before it answers. A missing fact, a missing method and a wrong framing need different repairs, and most tutors treat them alike.                                                               |
| Technical execution (20%)               | Runs on two providers behind one setting; every reply passes a draft-check-rewrite guard; real tool calls; 114 tests; rule-based fallbacks when a model call fails.                                                                                  |
| Research and evaluation (20%)           | The prompt policy follows the evidence the team gathered (questions over tips; a default scoop instead of an interruption), and `scripts/unstuck-turn.ts` lets the unstuckness benchmark score this branch against the current app and plain Claude. |
| Further development and adoption (25%)  | The stuck report puts the mentor in the loop with zero integration: it is text the student pastes. The mentor view shows where a cohort gets stuck. Any team can run it with its own key.                                                            |
| Responsible AI (10%)                    | Ideas and decisions stay with the student; no conversation is stored; mentor counts hold wall types only; no mood is inferred; the key never reaches the browser.                                                                                    |
