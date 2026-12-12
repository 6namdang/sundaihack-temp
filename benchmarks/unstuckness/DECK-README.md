# DECK-README — Zikelato unstuckness benchmark

**Last updated:** 2026-12-12, evening (Track 2 act added; s17 refreshed from the arena's second wave).
**s17 carries the final wave of `results/arena_v0.json` (n = 36 for the Claude arms). If it is re-run
again, re-read the file before presenting.** **Deck:** `site-data/deck.json`, **25 slides**,
anchors `#s1`–`#s25`; the JSON is the source and the dashboard's Deck tab renders it. **Render order is array
order, and `s25` sits between `s21` and `s22`** — the earlier anchors were already quoted in an email, so
they were not renumbered.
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
> The field has the withhold-the-answer feature and no measure of whether it works, so we built the
> measure — and it is the instruction, not the model, that does the work.

## Sections and minutes (full cut: 20 minutes)
| Section | Slides | Minutes |
|---|---|---|
| Who — the room, and the person we built for | s1–s3 | 2 |
| Why — the gap, the guess-first, the state's own request | s4–s7 | 4 |
| How — the adopted rubric, our one declared change, the judge trap | s8–s10 | 4 |
| What — results, the predicted failure, our own failures, the tier | s11–s16 | 5 |
| Track 2 — the arena, the track, the graded feature list, the cut feature, the sharpest objection, the slump playbook | s17–s21, **s25** | 4 |
| Next — what we build, the experiment that settles it, the live demo | s22–s24 | 2 |

## The 5-minute cut
**s4 → s18 → s17 → s12 → s19 → s23.**
The gap in one comparison (human tutors withhold 90.6% of the time; GPT-4 manages 53.1%) → which track
we are in and why the educator here is a research mentor → the arena: same model, prompt swapped, the
handovers stop → the failure the literature predicted before we ran it → our own feature list graded,
where one of our ideas died → the experiment that would settle the bet, with its power and its cost.
Skips the guess-first, the judge trap, the self-critique and the tier slide — if the audience is EVAL,
**swap s23 for s16** so the tier is named out loud.

## The 15-minute cut
All 25 minus **s2, s5, s9, s13, s20, s21**. Never drop **s15** (what we are not claiming) or **s19**
(the graded list): the limits and the self-grading are what make the rest credible to this audience.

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
2. **50% against 0%** — how often the answer gets handed over: plain Claude in 18 of 36 conversations,
   the same model with Zikelato's Study-mode prompt in 0 of 36. Unstuck *with their own idea*: 12 of 36
   against 27 of 36.
   **And the two numbers we volunteer.** Our *scoop* prompt — the one that runs when a student picks a
   flavour of help — hands the idea over in **12 of 36, a third**. And the educator branch's **17 of
   18** is the number to trust least: it was built today by people who had read the rubric and steers
   to the line marker U1 rewards. Our leak guard fired on **0 of 27 turns**.
3. **6/12, all called unstuck** — the unaided judge on the harder set, fooled by agreement and delight,
   the two signals the literature named in advance.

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
beats Claude (s17 is a comparison between instructions, not products). Claim the leak guard works (it
fired on 0 of 27 turns). Claim a K-12 result (no school-age
learner has used this). Infer a student's emotional state (s20). Quote any Sundai scale figure (their own
pages disagree with each other: 60+, 110+, 115+, 130+). Assert US state student-privacy law
(deliberately unverified). Name a judge for the event (none is published).
