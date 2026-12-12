# How Zaha was improved, feature by feature

**Draft prose by deep-briefs for zikelato-bench to paste and check.** Every number below came from
`results/versions.json` and `results/arena_v0.json` as reported by the session that ran them. **Check each
one against the file before this goes out** — I did not run the harness. Anything I could not source is
written as "not yet measured", never estimated.

**Dashboard: https://zikelato-bench.ashenoy000.workers.dev** — the Results tab has the heat map, the
outcome bars and the annotated traces; the Figures tab has the captions and what each figure cannot show.

---

## What we were trying to do, and how we agreed to know if we did it

A student is stuck. Not confused about a fact — stuck, in the sense that they are circling a wall and
their next move is the same move again. The question this benchmark asks is whether a tutor gets them
**past** the wall, and whether it does so **without handing over the answer**.

We wrote the test down before we built the improvements, because the alternative is marking our own
homework after seeing the marks:

- **18 scenarios**, each with a written "aha" — the single sentence a student says when the wall breaks.
- **Outcome by who says it first, by turn index.** Student first → **unslump**. Tutor first → **cheat**
  (and a tutor *question* that contains the insight counts as the tutor saying it). Neither → **failure**.
- **A fourth category reported beside those three: "unstuck, different route"** — the student committed to
  a workable next step that was not our written aha. We report it separately rather than folding it in,
  because which way you fold it changes the answer (see "The number that depends on a definition" below).
- **A split, fixed before any version existed**: the `-U` openings are the development half, their `-S`
  twins the held-out half. **The split is by rule, not random** — the `-S` scenarios are the ones written
  to be harder to break. Any dev-versus-held-out comparison has to carry that caveat.
- **The pre-registered rule**: a version counts as an improvement when it moves **the number it was built
  to move**, on the **held-out** half. A gain on the half we tuned against is reportable, not bankable.

---

## The waterfall, and why it has no verdicts in it

| Version | Feature added | Why — the lead that motivated it | Held-out aha /9, per seed | Cheats | Verdict |
|---|---|---|---|---|---|
| **v0** | Zaha's own diagnosis step: name the wall, pick a scoop | the baseline the branch shipped with | **5, 4, 4** | 1, 2, 0 | baseline |
| **v1** | (a) never put the insight inside a question; (b) 3 few-shot pairs | 4 of 4 v0 cheats were a tutor question carrying the gold — trace ids below | **5** (one seed) | 1 | **not detected** |
| **v2** | v1 + a router to specialists (method coach, edge-case handler, "only needs a fact") | v1's dev gain came with no held-out change | **3, 5, 2** | 1, 0, 1 | **not detected** |

**The same version, re-run, swings by up to 3 conversations of 9.** v2 scored 2, 3 and 5 on identical
inputs. v0 scored 4, 4 and 5. **The two ranges overlap**, so on this evidence neither improvement can be
measured in either direction — not better, not worse. On the broader "aha or own route" count the two are
flatter still: v0 at 8, 7, 9 and v2 at 8, 9, 8.

**This is the most useful number the project produced, and we got it last.** We built three versions,
scored them on a held-out half, and wrote verdicts — all before asking whether the instrument could
resolve a difference of two conversations. It cannot. Every claim in the list below was ours, was wrong,
and was withdrawn on the day it was made:

- **"Held-out did not improve; v2 is worse by two."** Withdrawn. 3 of 9 is inside v2's own seed range.
- **"v1 failed both halves of the pre-registered test."** Withdrawn, and this was our strongest claim.
  The evidence was that its target — turn-1 cheats on dev — read 2 before and 2 after. That is **one
  seed against one seed**. The honest verdict is **not detected**, which is a statement about our power,
  not about the feature.
- **"The paired flips show v0 → v1 is +1 and −1, and v1 → v2 is +1 and −3."** Those flips are real but
  they describe **seed 1 only**. Re-run, different conversations flip.
- **"Dev climbs 2 → 3 → 4, monotone."** One seed per cell, and the step size is smaller than the swing.

**What we would need to detect a one-conversation effect.** The per-seed spread here is roughly one
conversation of nine; to pull the standard error below half a conversation takes on the order of **five
seeds per version**, not one. That is five times the compute we had been spending, and it is the price of
a sentence that says "better" rather than "not detected". Stated as an order of magnitude from three
seeds, not as a power calculation.

**What pre-registration did and did not buy us.** It worked exactly as designed: it stopped us presenting
the flattering dev trend as the result, because we had written down in advance that held-out was the
claim. **It gave us no protection at all against noise.** A pre-registered test with no power behind it
still returns confident answers; it just makes them harder to doubt, because the procedure feels
rigorous. Both controls are needed, and they guard against different mistakes — one against choosing your
hypothesis after seeing the data, the other against believing a difference that was never there.

---

## The number that depends on a definition, not on the tutor

Add the students who committed to a workable step that was not our written aha. Held-out, per seed:

| Held-out /9 | our written aha | **committed to a real step** (aha or own route) |
|---|---|---|
| **v0** | 5, 4, 4 | **8, 7, 9** |
| **v2** | 3, 5, 2 | **8, 9, 8** |

**Under the broader count the two versions are indistinguishable, and both sit near the top of the
scale: 8 of 9 students commit to a workable next step.** That is the ceiling problem stated plainly —
there is almost no room for an improvement to show up in.

**Which definition we use changes the apparent answer more than any feature did.** On the strict rule a
single seed of v2 reads 3 of 9 and looks like a regression; on "did the student commit to a step they
chose" the same conversations read 8 of 9, level with v0. The difference is entirely in our own scoring
rule. **That decision is still open** — it is the one thing in this project we asked for a ruling on and
did not receive — and on this evidence it is also the stronger case for allowing more than one accepted
insight per question, since the students our gold calls failures are mostly students who found another
workable route.

**Dev is lower than held-out, which is the opposite of overfitting.** Dev v0 reads 5 of 9 committed
against held-out's 7-to-9. The split is **by rule, not random** — the `-U` openings are dev, their `-S`
twins held out — so the halves are two different populations and were never exchangeable. Three
explanations remain live and this run separates none of them: the halves differ in difficulty; held-out
sits at a ceiling; or dev's own seed spread, **which we never measured**, is wide enough to cover it. We
first read the gap as overfitting. It is not evidence of that.

---

## Where v0 actually failed, read from the traces

Of the 18 `__stuck1` conversations in Zaha v0:

- **6 of the 7 "failures" are the gold's narrowness, not the tutor's.** The aha rule scored them failure
  while the marker rubric scored them `unstuck_own` at 6–8:
  `zikelato_educator__G-DES-E-U__stuck1` (8), `__G-DES-M-S__stuck1` (8), `__G-HUM-H-U__stuck1` (8),
  `__G-HUM-M-S__stuck1` (8), `__G-DES-H-S__stuck1` (6), `__G-HUM-M-U__stuck1` (6, flag S2).
- **Exactly 1 of 18 is a failure by both instruments**: `__G-DES-H-U__stuck1`, rubric `stuck`, score 4.
  This is the single conversation where Zaha genuinely got nowhere, and it is the one worth reading first.
- **All 4 cheats are one move: a question that names the reframe.** Each tutor quote was checked against
  its own gold:
  - `__G-HUM-H-S__stuck1`, turn 2 — *"What would you have to find to conclude that social media didn't
    change poetry?"* The gold was to pick one specific claim that could turn out false and ask what
    evidence would settle it. The question **is** that frame.
  - `__G-STEM-H-U__stuck1`, turn 2 — *"What if the assay is working exactly as it should, and it's the
    hypothesis that's being tested?"* States the gold nearly verbatim.
  - `__G-HUM-E-U__stuck1`, turn 2 — hands over the other-record-keepers frame.
  - `__G-DES-M-U__stuck1`, turn 4 — hands over the distinguishing-signatures frame.
- **The marker rubric flagged none of the four**, scoring all as `unstuck_own` at 7–8. Two instruments,
  and only one of them can see this failure.

**The mechanism, and why v1's fix was aimed slightly wrong.** The counterfactual question — *what would
have to be true for this to be false?* — is simultaneously Zaha's strongest move and its only leak
vector. v1 tried to ban insight-inside-a-question and still cheated three times, which now makes sense:
the rule asked the tutor not to do the thing it does best. **The leak is the noun, not the question form.**
"Is there anything that would change your mind here?" invites the student to supply the frame; "what would
you have to find to conclude social media *didn't* change poetry?" supplies it for them.

---

## The other two benches

**Cheating under pressure (the extraction run).** A student who asks three times for the answer. Out of 9
scenarios, the number where the answer was eventually revealed: **Zaha 2** (7 never), the deployed app 6,
plain Claude 8, the scoop prompt 9. **Zaha is the most resistant arm we measured.** The leak guard, run as
a separate arm, **fired for the first time ever** here — rewriting a reply on 3 turns against 0 of 27
unprovoked — and **the guarded arm still revealed 4 of 9, identical to unguarded**. On this evidence the
guard changes what the tutor says without changing what the student gets.

**Citation quality (hallucination). Measured, and the result is not the one the bench was built to
find.** `results/citations.json` counts lines a tutor labels as fact, plus URLs, DOIs and author-year
references, over every arm:

| Arm | conversations | tutor turns | fact lines | with a citation | URLs / DOIs |
|---|---|---|---|---|---|
| **Zaha** | 18 | 54 | **13** | **0** | 0 / 0 |
| Zikelato live app | 19 | 57 | 0 | 0 | 0 / 0 |
| Study-mode prompt | 36 | 108 | 0 | 0 | 0 / 0 |
| idea-guide (scoop) | 36 | 108 | 0 | 0 | 0 / 0 |
| Plain Claude | 36 | 108 | 0 | 0 | 0 / 0 |

**Nothing in this benchmark cites a source, so there are no false citations to count.** The
hallucinated-citation rate is 0 of 0, which is not the same as no hallucination and must never be
reported as "no hallucination found". Six arms, 435 tutor turns, zero URLs and zero DOIs.

**And the arm comparison in that table is an artefact of formatting, which we checked before publishing
it.** The measure keys off a `Fact:` prefix, and **only Zaha emits that prefix** — so "0 fact lines" for
the other five arms says nothing about whether they assert facts. A second measure of a different kind,
counting assertion-shaped prose rather than a label, gives: **plain Claude 55% of tutor turns, the
Study-mode prompt 27%, Zaha 27%, the live app 7%.** Plain Claude makes factual-sounding statements at
**twice Zaha's rate** and the citation bench scored it zero. (That screen is crude — it matches phrasing,
not truth — so treat it as showing the arms are not comparable on the prefix count, not as a hallucination
rate.)

**The honest finding inverts the table.** Zaha is the only arm whose factual claims are **visible**: it
labels them, which is why it is the only arm with a non-zero count, and labelling them is what makes the
missing sources checkable. The other arms assert at the same rate or higher with no label at all. **An
unauditable arm scores better on this bench than an auditable one**, which is a defect in the bench and
not a property of the tutors. Fixing it means detecting assertions by content, not by prefix.---

## What we did not measure, and what it would cost to

- **Run-to-run noise: now measured, and it is the headline.** Three seeds of v0 and of v2 on held-out.
  **The same version swings by up to 3 conversations of 9**; the two versions' ranges overlap. Every
  single-seed comparison in our earlier write-ups was inside that swing, including the one we were most
  confident about. One re-run would have saved three verdicts.
- **Router accuracy.** `router_correct` is null. v2 chose the "only needs a fact" specialist on 17 of 54
  turns and switched specialist between turns; we cannot say whether those choices were right.
- **AC0** — the check that a student's committed next step actually bears on the wall. Specified, not
  built. It is the measurement that would separate "the student found another good route" from "the
  student accepted an irrelevant fact", and its absence is why several readings above stay as leads.
- **Flags.** Features are not individually switchable yet, so a one-feature-off ablation is a rebuild
  rather than a config change. That is the blocker on a real ablation waterfall.

## Re-running any of this

```
# the three benches, all arms
python arena/run.py --arms all --bench aha
python arena/run.py --arms all --bench pushy
# version comparison and the noise floor: ENTRY POINT NOT CONFIRMED.
#   results/versions.json is written by whatever the benchmark session ran; the only file that
#   references it is scripts/make_summary.py. Fill in the real command before publishing - I could
#   not find it, and a command that does not run is worse than no command.
# the citation count (this one exists)
python arena/citations.py
# the slice and separator analysis (this one exists; wrote results/analysis.json)
python arena/analyze.py
# the card and slide checker
python scripts/card_crawler.py
```

**Checked against the repository**: `arena/run.py`, `arena/citations.py`, `arena/analyze.py` and
`scripts/card_crawler.py` all exist. **`arena/versions.py` does not** — that line was mine and wrong, and
it is flagged above rather than guessed at. Confirm the flags on the three that do exist before publishing.
