# DECK-README — Zikelato unstuckness benchmark

**Last updated:** 2026-12-12. **Deck:** `site-data/deck.json`, 16 slides, anchors `#s1`–`#s16`
(rendered by the dashboard's `/deck` route once zikelato-bench wires it; the JSON is the source).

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
> measure — and the rubric, not the model, is what makes it work.

## Sections and minutes (full cut: 15 minutes)
| Section | Slides | Minutes |
|---|---|---|
| Who — the room, and the person we built for | s1–s3 | 2 |
| Why — the gap, the guess-first, the state's own request | s4–s7 | 4 |
| How — the adopted rubric, our one declared change, the judge trap | s8–s10 | 4 |
| What — results, the predicted failure, our own failures, the tier | s11–s16 | 5 |

## The 5-minute cut
**s4 → s7 → s8 → s11 → s12 → s16.** The gap in one comparison; why a benchmark and not only a tool;
the adopted rubric with its published kappa; the ablation; the predicted failure mode; the tier and the
three next experiments. Skips the guess-first, the judge trap and the self-critique.

## The 15-minute cut
All 16, in order. If running long, drop s2 (the four organisers' differing standards) and s9 (the
declared substitution) — but **never drop s13 or s15**: the invalidated control and the limits are what
make the rest credible to this audience.

## Three numbers to remember
1. **90.6% vs 53.1%** — human expert tutors withhold the answer; GPT-4 manages half the time.
2. **10/18 → 17/18** — six-bin accuracy, rubric removed then added, model held constant.
3. **6/12, all called unstuck** — the unaided judge on the harder set, fooled by agreement and delight,
   the two signals the literature named in advance.

## Likely questions, and the slide that answers each
| Question | Go to |
|---|---|
| "Your model wrote the traces and your model grades them." | **s15** (limit 2, conceded) then **s12** (a different model wrote the boundary set) |
| "Eighteen traces is nothing." | **s15** (limit 1) — and say the ceiling is the problem, not the n alone |
| "Does any of this show learning?" | **s5** (withholding is protective, not additive) and **s15** (limit 4) |
| "How do you know your 'stuck' label is right?" | **s8** (kappa .84, published) then **s9** (the one change we declare) |
| "Why not just use GPT as a judge directly?" | **s10** (helpfulness delta 0.10 vs pedagogy 1.0) |
| "What evidence tier is this?" | **s16** — Tier 4 by name, with the route to Tier 3 |
| "Is this just a hackathon demo?" | **s6** (the state asked in writing) and **s7** (0 of 15 papers tested without the tool) |
| "What's your moat?" | Honest answer: none yet. **s7** — four vendors ship the feature; nobody ships the measure |
| "Who are your users?" | **s3** — and concede we have not tested with them yet (see s14) |

## Other audience versions (different slides and order, not reworded text)
- **Sundai organiser cut** — they reward shipping and live user testing, not slides. Lead with **s14**
  (we ran our own app and found a leak), then **s11**, then **s16**. Their own standard is "live user
  testing, not pitch presentations", so the right artefact for them is a demo where a stranger holds a
  conversation and the judge scores it live, with the deck as backup only.
- **HGSE club cut** — they reward understanding the problem first. Lead with **s3** (the person), then
  **s5** (guess-first), then **s7**. Be ready for "who did you build this with?" — the honest answer is
  nobody yet, and say so.
- **Generalist / stranger cut** — **s4, s5, s8, s11, s13**. The comparison, the surprise, the borrowed
  ruler, the result, and the control we threw out. No tiers, no kappa in the spoken line.

## Media still missing (every slide should carry something real)
Slides s1, s7, s12, s13 and s14 name real media — a screenshot of the organisers' heading, four vendor
screenshots, two traces with the fooling sentence highlighted, the four forced-choice options with the
tells circled, and a recording of the app's leaking first reply. **Only the app recording needs the live
product; the rest can be captured from pages and files we already hold.** Until they exist, those slides
are drafts.

## What this deck will not do
Claim that withholding answers teaches better than working alone (not shown — see s5). Quote any Sundai
scale figure (their own pages disagree with each other: 60+, 110+, 115+, 130+). Assert US state
student-privacy law (deliberately unverified). Name a judge for the event (none is published).
