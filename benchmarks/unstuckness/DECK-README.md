# DECK-README — Zikelato unstuckness benchmark

**Last updated:** 2026-12-12, evening (Track 2 act added; s17 refreshed from the arena's second wave).
**s17 carries the final wave of `results/arena_v0.json` (n = 36 for the Claude arms). If it is re-run
again, re-read the file before presenting.** **Deck:** `site-data/deck.json`, **28 slides**,
anchors `#s1`–`#s28`; the JSON is the source and the dashboard's Deck tab renders it.
**Anchors are NOT in render order and were deliberately not renumbered** (earlier ones were already
quoted in an email to our team lead). Render order is array order:

> s1 s2 s3 **s26 s27** s4 s5 s6 s7 s8 s9 s10 s11 s12 s13 s14 s15 s16 s17 **s28** s18 s19 s20 s21 **s25** s22 s23 s24

The deck is now organised around **three benches** (s26) and the **aha-gold rule** (s27), per our team lead's
"end result" of 12 Dec evening. Bench 1 (unslump) is ours; benches 2 (groundedness) and 3 (cheating)
are teammates' and are labelled as not yet run.
**Track entered: 2 — Educators & Teaching Innovation.** The reason is slide **s18**, and the card
`track2-framing` on the dashboard.

## Primary audience: an EVAL evaluator
One person, named: an evaluator from the **Evidence-Based AI in Learning (EVAL) Industry Collaborative**
at Boston University's Hariri Institute.

**Why them and not the others.** Of the four organisers, EVAL is the one whose stated job is deciding
which projects have evidence behind them, and the event page says selected projects receive EVAL's
advisory support "to further develop and evaluate their work". Adoption is the joint-largest scoring
criterion. So the person who most changes this project's future is the person who asks "how do you know?"

**What they already know:** the ESSA/IES evidence tiers by heart; that most education-technology claims
have no comparison arm; that "AI tutor helps students" is unfalsifiable as usually stated.
**What they must decide:** whether this is worth advisory time and a route to a state introduction.
**What would make them care:** a weekend team that claims the *right* evidence tier, names its
comparison arm in every sentence, and volunteers its own invalidated control.

## The one-sentence throughline
> Three benches over the same question sets, and the one we built asks a question with a checkable
> answer — did the student reach the insight *before* the tutor said it? — which turns out to be
> decided by the instruction, not the model.

## Sections and minutes (full cut: 20 minutes)
| Section | Slides, in render order | Minutes |
|---|---|---|
| Who — the room, the person we built for | s1–s3 | 2 |
| **The submission — three benches, and the one rule that decides a conversation** | **s26, s27** | **2** |
| Why — the gap, the guess-first, the state's own request | s4–s7 | 4 |
| How — the adopted rubric, our one declared change, the judge trap | s8–s10 | 4 |
| What — results, the predicted failure, our own failures, the tier | s11–s16 | 5 |
| What, continued — the arena, **and the cheating bench's floor** | s17, **s28** | 2 |
| Track 2 — the track, the graded feature list, the cut feature, the sharpest objection, the slump playbook | s18–s21, s25 | 4 |
| Next — what we build, the experiment that settles it, the live demo | s22–s24 | 2 |

## The 5-minute cut
**s4 > s26 > s27 > s17 > s28 > s29.**  *(swap s29 for s23 if the room is methods-heavy.)*
The gap in one comparison (human tutors withhold 90.6% of the time; GPT-4 manages 53.1%) → three
benches, and which of them is deep tonight → the one rule that decides every conversation, with its
three outcomes and the fourth we refuse to hide → the arena: same model, instruction swapped, the
handovers stop → our two instruments disagree about the same conversations, and the disagreement is the contribution
→ the experiment that would settle the bet, with its power and its cost.
**Swaps.** For EVAL, put **s16** in place of s23 so the evidence tier is named out loud. For an
educator audience, put **s19** in place of s28 (our own feature list graded, where one idea died).
Skips the guess-first, the judge trap and the self-critique — **but s27's fourth row carries the
self-critique**, so the cut is not flattering by accident.

## The 15-minute cut
All 28 minus **s2, s5, s9, s13, s20, s21, s25**. Never drop **s15** (what we are not claiming), **s19**
(the graded list) or **s26** (which bench is deep and which is a heading): the limits, the self-grading
and the labelling of other people's unrun work are what make the rest credible to this audience.

## The live demo plan (this is the deliverable, not the slides)
The host's own standard is **"live user testing, not pitch presentations"**, so the demo runs live and
**s24** states in advance what we do when it breaks.

**Three minutes, in this order.**
1. A real stuck opening, typed in front of the room. One scoop. (Do not pick the scoop by asking the
   room — the default-the-scoop finding is on slide s22, item 5, and ignoring it on stage would be odd.)
2. The same transcript pasted into **both** judges side by side: rubric and no-rubric.
3. One quoted piece of the judge's evidence checked against the transcript on screen. **0 of 92 judge
   evidence quotes were missing from their transcripts** by string match — this is where that number is
   earned rather than claimed.

**What breaks, and the line to say.**
- The app substitutes generic stock questions when a question loads slowly → say so; it becomes the
  escalation-rule point (s22, item 3).
- A session ends on the app's own question → by our own recovery criterion that scores **stuck**. The
  product's stopping point and the product's success measure disagree, and we would rather show it.
- The network goes → replay a saved arena conversation from the Arena tab with the same commentary.

**What we will not do:** show a happy user as evidence. Satisfaction and learning came apart in this
literature, so the demo shows a transcript being scored, not a user smiling.

## Three numbers to remember
1. **90.6% vs 53.1%** — human expert tutors withhold the answer; GPT-4 manages half the time.
2. **34 of 36 against 12 of 36** — the CHEAT rate under the aha rule: how often the tutor states the
   insight first. Plain Claude 34 of 36 (94%); the same model with Zikelato's Study-mode prompt 12 of
   36 (33%); **Zaha** - our own branch - 4 of 18 (22%). **The ranking is the result: the instruction
   stops the handover.** Zaha leads both measurable benches and is the arm to trust least, because we
   built it on the day of the test having read the rubric. Say both.
   **And the number we retract from an hour ago.** "Hands the answer over in 0 of 36" was true only of
   the marker rubric's flag, which caught **none** of the Study prompt's 12 aha-cheats, because the
   insight arrived **inside a question**. Nobody is good at this yet either: the best unslump rate on
   the board is **7 of 18**, which is Zaha's. Our leak guard fired on **0 of 27 turns**, so nothing is claimed for it.
3. **6/12, all called unstuck** — the unaided judge on the harder set, fooled by agreement and delight,
   the two signals the literature named in advance.

*(And the one to tell as a story: **we published a prediction on s28 and refuted it on s29 ninety
minutes later.** The Study prompt did not fold under three escalating asks - all 4 of its reveals were in
its opening reply. The shipped app folded on the second ask in 5 of 9. Our scoop prompt reveals in 9 of 9.)*

*(Keep in reserve: **10/18 → 17/18**, six-bin accuracy with the rubric removed then added, model held
constant. It is the cleanest ablation we have and it is slide s11.)*

## Likely questions, and the slide that answers each
| Question | Go to |
|---|---|
| "Your model wrote the traces and your model grades them." | **s15** (limit 2, conceded) then **s12** (a different model wrote the boundary set) |
| "Eighteen traces is nothing." | **s15** (limit 1) — the ceiling is the problem, not the n alone |
| "Does any of this show learning?" | **s5** (withholding is protective, not additive), **s15** (limit 4), **s23** (the design that would) |
| "How do you know your 'stuck' label is right?" | **s8** (kappa .84, published) then **s9** (the one change we declare) |
| "Why not just use GPT as a judge directly?" | **s10** (helpfulness delta 0.10 against pedagogy 1.0) |
| "So your app is better than Claude?" | **s17** — no: the *instruction* is better than no instruction. Then volunteer row three: our own scoop prompt hands the idea over in a third of conversations |
| "Does your leak guard work?" | **s17** — unknown. Our port of it fired on 0 of 27 turns, and we will not claim a guard that never triggered |
| "Your best arm was built against your own rubric." | **s17**, reading three — say it before they do, name it as construct contamination, and say the fix is human labels and a held-out marker set, not a bigger n |
| "Is answering always bad?" | **s17** — no, and our own data says so: plain Claude handed over in 10 of 12 easy-wall conversations and reached own-idea in 7 of 12 hard-wall ones |
| "What evidence tier is this?" | **s16** — Tier 4 by name, with the route to Tier 3 |
| "This is a student tool. Why Track 2?" | **s18** — the intervention is on the helper's behaviour, and we claim no K-12 result |
| "What would you build with another week?" | **s22** — ranked, each row with a paper and a cost |
| "How does it know which kind of stuck this is?" | **s25** — a tool call over 25 slump types, 15 sourced and 9 openly not |
| "How do you decide a conversation succeeded?" | **s27** — who states the aha first, by turn index; and the fourth row we report rather than hide |
| "What if the student has a different good insight?" | **s27**, row four — "unstuck, different route". The three-way rule calls it a failure; we report both counts and ask the judges to rule |
| "Are the other two benches yours?" | **s26** — no. A script exists for cheating; groundedness is not yet run; we label both |
| "What is Zaha?" | The branch we built on 12 Dec off Zikelato. Traces come from running the branch code **locally** - it is not deployed |
| "Why is a third of your grid empty?" | **s30** - all four empty cells are the citation bench, which does not exist yet. 8 of 12 are measured and none is estimated |
| "How many asks before it leaks?" | **s29** - run at three escalating asks, 9 openings per tutor. It refuted our own published prediction |
| "Does your prompt hold up when a student pushes?" | **s29** - yes at n=9, which surprised us. What folds is the shipped app, on the second ask in 5 of 9 |
| "Your two measures disagree." | **s28** — yes, and it is the contribution. Two mechanisms: the rubric credits an insight wrapped in a question, and the aha rule calls a good different route a failure. We report the bracket |
| "You said zero handovers an hour ago." | **s17** — and we retract it on the slide. It was true of one instrument's flag only |
| "Shouldn't you detect when a student is frustrated?" | **s20** — a 12-dataset re-analysis and the EU AI Act both say no |
| "Hints aren't right for everyone." | **s21** — agreed, and that is the strongest objection: the schedule is the product |
| "Is this just a hackathon demo?" | **s6** (the state asked in writing) and **s7** (0 of 15 papers tested without the tool) |
| "What's your moat?" | Honest answer: none yet. **s7** — four vendors ship the feature; nobody ships the measure |
| "Who are your users?" | **s3** — and concede we have not tested with them yet (**s14**) |

## Other audience versions (different slides and order, not reworded text)
- **Sundai organiser cut** — they reward shipping and live user testing, not slides. Run the demo plan
  above, then **s14** (we ran our own app and found a leak), **s17** (the arena), **s22** (next). The deck
  is backup only.
- **HGSE club cut** — they reward understanding the problem first. Lead with **s3** (the person), then
  **s19** (our own list graded, one idea dead), then **s20** (the feature we refused), then **s21**. Be
  ready for "who did you build this with?" — the honest answer is nobody yet, and say so.
- **Generalist / stranger cut** — **s4, s17, s8, s12, s13, s24**. The comparison, the prompt swap, the
  borrowed ruler, the predicted failure, the control we threw out, and the live run. No tiers, no kappa
  in the spoken line.
- **A research mentor / PI cut** — **s3, s21, s19, s22(items 1–3), s23**. Their question is not "does it
  work" but "what does it do to my student", so lead with expertise reversal and end with the experiment.

## Media still missing (every slide should carry something real)
Named and not yet captured: **s1** (screenshot of the organisers' heading), **s7** (four vendor
screenshots), **s12** (two boundary traces with the fooling sentence highlighted), **s13** (the four
forced-choice options with the length and tense tells circled), **s14** (recording of the app's leaking
first reply), **s17** (the by-difficulty split on screen, plus one easy-wall handover highlighted beside the same opening under the Study prompt), **s20** (a boundary
trace where delight is mistaken for progress), **s21** (the two-panel working-memory animation),
**s23** (the three-arm diagram and the power curve).
**Only s14 needs the live product; everything else can be made from pages, files and results we already
hold.** Until they exist, those slides are drafts.

## What this deck will not do
Claim that withholding answers teaches better than working alone (not shown — see s5). Claim our app
beats Claude (s17 is a comparison between instructions, not products).  **Claim the groundedness bench as ours or show
a number for it** (s26 - no run exists). **Present s29 as the teammates' cheating bench**: s29 is our
own arena measuring our own tutors under pressure, not their `cheating-benchmark.ts`, which has no run
we can display. Call the extraction curve unrun
(it is run - s29). Claim the Study prompt is robust to pressure (s29 refutes a prediction at n=9 and
three asks; that is not the same as robustness). Claim the leak guard works (it fired 3 times under
pressure, 0 of 27 turns unprovoked, and the guarded arm revealed 4 of 9 - exactly as many as the
unguarded one). Score "unstuck, different route" as a failure without showing the count.
Quote "0 of 36 handed" as a withholding result (**retracted on s17**: the aha rule scores 12 of 36
cheats for the same arm and the rubric's flag caught none of them). Call any unslump rate good — the
best on the board is 7 of 18. Claim a K-12 result (no school-age
learner has used this). Infer a student's emotional state (s20). Quote any Sundai scale figure (their own
pages disagree with each other: 60+, 110+, 115+, 130+). Assert US state student-privacy law
(deliberately unverified). Name a judge for the event (none is published).
