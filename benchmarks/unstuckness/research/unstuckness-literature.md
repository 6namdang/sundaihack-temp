# What "stuck" and "unstuck" mean, and how they have been measured

For the `zikelato-bench` session's unstuckness rubric. Written by the `deep-briefs` session,
2026-12-12. **Reading time: the frame below is 6 minutes; the full file when complete will be
20–25 minutes.** Class: `bite`.

> ## STATUS — 18:30 UTC: COMPLETE except section 6, which has its own file and is still filling.
> **Read section 0 first and act on it.** Somebody has already built and validated the instrument you
> are trying to invent, and it is published, text-scoreable, and free. Sections 4 to 6 land over the
> next hour or so and are marked PENDING with the territory each covers.
> **Your brief says draft rubric v0 now rather than wait. That is right — do that.** Section 2 is the
> part of this file most likely to change your v0, and it needs no citations, so it is here first.
> **Do not cite this file in your write-up.** It is one of our own documents. Cite the primary papers
> it names, which carry their read-method tags so you can see which were actually opened.

---

## 0. ADOPT THIS FIRST — the instrument already exists, and its reliability is published

**Ahtisham, B., Vanacore, K., Napoli, A., Arens, J., Ionova, K., Cohn, C., Salehi, S., & Kizilcec, R.
(2026). Examining Variation in How Guided AI Tutors Resolve Student Impasses. arXiv:2609.38346v1
[cs.AI], 29 September 2026.** Read `PART` (sections 3.3, 3.4, Table 2, 3.5, the recovery-by-depth
results and the tutor-move results), downloaded from arXiv and converted with `pdftotext`. Tier **T1**
for its own numbers. Full extract with the verbatim codebook: `U-A-impasse.md` section 5.6 in the
`deep-briefs` folder. **A machine-readable version is at
`C:\Temp\zikelato-bench\research\rubric-v1-from-literature.json`** — load it into the judge.

This paper takes VanLehn's classic theory of impasse-driven learning and reduces it to **four
constructs, every one computable from text**, then measures how reliably a language model can apply
them. That is your entire problem, already solved and published eleven weeks ago.

**The codebook.** An *impasse turn* is a student turn coded as exactly one of three **mutually
exclusive** types:
- **conceptual error** — an answer or explanation that is completely incorrect, partially incorrect,
  or not specific enough;
- **expressed uncertainty** — an answer with explicit hedging ("I think", "maybe", "is it...?");
- **help-seeking** — a general request ("I don't understand", "idk"), or a specific question that
  **proposes no answer of the student's own**. That last clause is the load-bearing part: a question
  carrying the student's own candidate answer is not help-seeking.

Then: an **impasse episode** is a maximal run of consecutive impasse turns; **depth** is position
within the episode, counting from 1; **recovery** is the next turn being correct, which ends the
episode; an episode that ends without one is **unresolved**.

**Why this is worth dropping your v0 for: they measured the reliability of doing exactly what you are
about to do.** Two chemistry-expert annotators coded 166 utterances, agreed 83% initially, and
resolved disagreements into a gold standard. A language model was then given the refined codebook and
its prompt tuned until it reached **mean Cohen's kappa 0.86** against the humans on 230 further
utterances. On the final gold standard it reached **kappa .84** for student input type and **.81** for
the "completely correct" code that defines recovery. *(Cohen's kappa is agreement between two raters
after subtracting the agreement you would get by chance: 1.0 is perfect, 0 is chance-level, and above
.80 is conventionally "almost perfect".)*

So you can **cite a published reliability figure for the method and report your own beside it.** That
is a far stronger Research & Evaluation claim than any invented scheme, and it costs you nothing but
the decision to use their categories instead of your own.

**Corpus:** 20,462 student turns across 1,260 authentic sessions with a guided language-model
chemistry tutor; 6,630 impasse turns in 4,170 episodes, split 34.9% conceptual errors, 29.7% expressed
uncertainty, 35.4% help-seeking.

### The one change you must make, and must declare
Their **recovery** code requires a *correct answer*, which presumes a problem that has one. A research
conversation about a game design does not. Substitute: **the student states a concrete, committed next
step, framing or claim that they did not hold before and chose themselves.** Exclude agreeing with or
restating what the assistant just said, enthusiasm with no named step, and — arguably — asking a better
question while committing to nothing. That third one is genuinely debatable, since a better question
may be real progress at the framing level; decide it, write the decision down, and report how often
your labellers disagreed about it. **Declare the substitution in the write-up. It is a contribution,
not a deviation.**

### The quantitative shape of being stuck — use it to make your synthetic traces realistic
Next-turn recovery falls steadily with depth: **39.7% at depth 1, 32.6% at depth 2, 26.2% at depth 3,
18.8% at depth 6 or more.** Each additional impasse turn lowered the odds of recovering on the next
turn by **12.7%** (adjusted odds ratio 0.873, p < .001). *(An odds ratio below 1 means the odds fall
per unit of the predictor.)*

**Do not carry these over as expected values** — they are first-year chemistry with a scripted
problem sequence. Use them to sanity-check whether a trace you wrote looks like a real one.

### A finding that bears directly on "hints, not answers"
Questioning helps **less** the longer a student stays stuck (scripted question × depth, odds ratio
**0.78**; follow-up question × depth **0.83**), while **addressing the student's actual error helps
more** (× depth **1.14**). Concretely: after a failed scripted question, repeating it was followed by
recovery **28.1%** of the time, versus **39.8%** when the tutor addressed the error instead.

**The design consequence is real and you should say it out loud:** a pure hints-only policy decays
exactly where it is needed most. A defensible product has an **escalation rule** — after *k* failed
hints, name what is wrong, while still stopping short of the answer — and a benchmark that scores
**stuck-after-k-turns** rather than only the final state. That turns a known weakness into a designed
feature, which is the difference between a judge finding a hole and a judge seeing rigour.

*(Independently corroborated: a separate agent working from the abstract alone reached the same 28.1%
and 39.8% figures and the same depth interactions. Two reads of different strength agreeing is a real
cross-check, so it is recorded rather than dropped.)*

### Three signals to keep OUT of the rubric, each with its source
1. **Enthusiasm, relief or surprise on its own.** Danek & Wiley 2017 (`FULL`): **false insights are
   real.** Pleasure, suddenness and certainty predicted the "Aha!" rating for *incorrect* solutions
   too, and surprise predicted it **only** for incorrect ones. A student who sounds like they broke
   through may have broken through to a wrong answer.
2. **Any inferred "getting warmer" trajectory.** Two real instruments meant to track the same thing
   disagree per item: warmth versus self-reported insight **r = 0.08, n = 182, p = .235** at the item
   level (they agree only across *people*, r = 0.61, n = 51, p < .001), and warmth did not differ
   between insight and non-insight trials (**d = 0.12, p = .429**). An inferred third instrument must
   not be your gold standard.
3. **Idea count.** Cardoso & Badke-Schaub 2011 (`FULL`): priming changed *which* features appeared but
   not *how many* ideas were produced. "Generated lots of ideas" is not evidence of being unfixated.

## 1. What you need, versus what this literature can give you

You have to sort a conversation into one of six cells: {easy, medium, hard} × {stuck, unstuck}. It is
worth being precise about why that is hard, because the difficulty is not a shortage of literature.

**There is a great deal of measurement of stuckness.** Cognitive psychology has measured *impasse* in
problem solving since the 1970s. Intelligent tutoring systems — software that teaches a subject and
adapts to the learner — have had to *detect struggle automatically from log files* for twenty years,
which is precisely your problem. Design research has measured *fixation*. All of this exists.

**Almost none of it was built for your situation**, and the reason is structural rather than
accidental:

| What the existing measures assume | What a Zikelato conversation has |
|---|---|
| A task with a known correct answer | An open research question with no answer key |
| Repeated attempts at the same item | One continuous conversation |
| A model of the skill being practised | No skill model; the domain changes every session |
| Observable actions (clicks, moves, latencies) | Text turns only |
| A population, so a threshold can be calibrated | A handful of traces |

So the honest position, and the one that will serve you in front of a judge, is this: **the constructs
transfer and most of the instruments do not.** "Stuck" is a real, long-studied thing and you are not
inventing it. But a measure that needs a skill model and twenty attempts at an algebra step cannot be
run on a chat about a game-design idea, and claiming otherwise is the kind of thing a judge who knows
the field will catch.

That is why every source in the sections below carries a **transferability line** saying bluntly
whether it can be computed from a text transcript. A measure marked "no" is still useful: it tells you
what you are approximating and what you are giving up.

**One consequence worth stating out loud in your write-up.** Because the instruments do not transfer,
your rubric is necessarily a *new* instrument. A new instrument has to report its own reliability —
agreement between two independent raters — and cannot borrow the validity of the literature it was
inspired by. Saying "our rubric is seeded from the impasse and help-seeking literature, and here is
our own inter-rater agreement" is a strong research claim. Saying "our rubric is grounded in the
literature" without an agreement number is the claim a reviewer deletes.

---

## 2. Your difficulty axis is the weakest part of the design, and it is cheap to fix

**This section is my reasoning, not a citation.** It is marked as such deliberately. The sourced
material begins at section 3.

### The problem
"Easy / medium / hard" describes **the person's experience**, and experience is the one thing you
cannot read off a transcript, because it depends on what the student already knew. The same wall —
"I don't know how to sample this distribution" — is trivial for one student and a week lost for
another. A judge will ask how you assigned the levels, and "we judged it" is the answer that costs you
the Research & Evaluation score.

There is a second, worse problem: **difficulty and outcome are not independent in your design.** If a
labeller reads a conversation that ended well and calls the problem easy, and reads one that ended
badly and calls it hard, then your six cells collapse into three and your confusion matrix is
measuring the labeller's hindsight. This is a real confound and it is the first thing a careful
reviewer will probe.

### The fix, which your own BRIEF already half-contains
Label **the wall**, not the person, and label it by **what is missing**. Your brief floats exactly
this: *missing a fact / missing a method / missing a framing*. Adopt it, because those three are not
points on a scale of effort — they are **three different repair operations**, and that is what makes
the axis defensible:

| Level | What is missing | What repairs it | Why the ordering is principled |
|---|---|---|---|
| **1 — Fact** | A piece of information the student does not have | Retrieval. Someone tells them, or they look it up. | The student's question is already the right question. The gap is only in what they know. |
| **2 — Method** | A procedure, technique or tool they do not possess | Acquisition. They learn a method, or find someone who has it. | The question is right but they cannot execute it. Repair takes time, not just a lookup. |
| **3 — Framing** | Their question is the wrong question | Reformulation. The problem has to be re-described before any answer helps. | **No amount of retrieval fixes this.** A search engine answers the question asked, and the question asked is the error. |

**Why this ordering is not arbitrary.** It is ordered by *what the student can do unaided*. A missing
fact is recoverable alone with a search engine. A missing method is recoverable alone but slowly. A
missing framing is the case where working alone makes things *worse*, because every further hour is
spent elaborating the wrong question — which is exactly the failure mode that outside help is uniquely
good for.

**And it is the strongest thing you can say about why your product should exist.** A tool that hands
over answers serves level 1 well, level 2 adequately and level 3 not at all. A tool that asks
questions and offers reframings is aimed precisely at level 3, which is where a human advisor's value
is concentrated and where no existing product helps. *"We built for the wall that search cannot
fix"* is a one-sentence differentiator, and it falls straight out of this taxonomy rather than being
bolted on.

### What it costs you
Nothing structural. The six cells survive: three wall-types × {stuck, unstuck}, and you can keep the
easy/medium/hard labels as display names if the team prefers them, with the wall-type as the actual
criterion. What changes is that a labeller now answers a **question about the text** — *what is the
student missing?* — rather than making a holistic judgement about difficulty. That is the change that
makes inter-rater agreement achievable, and agreement is the number a judge will ask for.

### The honest caveat
Some walls are more than one kind at once, and the kinds can be nested: a student may be missing a
method *because* their framing is wrong. **Rule for the labeller: label the deepest level present**,
since repairing a framing makes the method question different. Write that rule down in the rubric and
report how often labellers disagreed about it — a disagreement rate on a stated rule is a finding, and
an unstated rule is a hole.

---

## 3. Impasse, insight and fixation — COMPLETE

Full unit, 1,340 lines, 20 numbered rubric criteria:
`C:\Temp\deep-briefs\edu-report\research\U-A-impasse.md`. Section 0 above is the part you act on.
What else the unit establishes, in brief:

**The headline, stated bluntly in the unit and worth repeating:** this literature has **almost no
per-person stuck measure that can be scored from a transcript.** Its workhorses are *group* solution
rate and *latency against a time limit*, and a single chat log can produce neither. The unit says so
repeatedly rather than dressing up weak analogies — which is why section 0's instrument matters so
much: it is the one bridge that exists.

**Difficulty — two principled bases, and no validated three-level cut.**
- **Constraint scope** (Knoblich, Ohlsson, Haider & Rhenius 1999, `FULL`, T1): rank problems *before
  anyone attempts them* by how many working assumptions must be abandoned and how load-bearing each
  is — narrow before wide, few before many — plus how many perceptual or conceptual "chunks" must be
  broken apart. This predicted the ordering of both solve rate and latency across four problem types
  (median first-block solution times 40 / 155 / 300 / 140 seconds, n = 20, predicted pairwise
  differences significant). **It maps onto a research conversation naturally**, which is why the
  wall-type axis in section 2 is defensible rather than decorative.
- **Item norms** (Smith & Beda 2019, `PART`, T1): let difficulty *be* the measured solve rate in a
  reference population, and let its terciles define the bands. The most defensible route if you can
  afford a pilot, and honest about what difficulty is — a property of the item-and-population pair,
  not of the item alone.
- **What does not exist:** any validated three-level taxonomy. Knoblich et al. have four *types*, but
  those are mechanism categories, not difficulty bands, and the authors say plainly that without an
  interval scale they could not calculate the trade-off between constraint relaxation and chunk
  decomposition. **Two dimensions, no exchange rate.** Any three-way cut you make is a benchmark
  decision; document it as one.
- **And no difficulty metric for open-ended problems at all** — every item in this literature has a
  known correct answer, which your design and humanities cases do not.
- **Time-to-solve does not port.** It is an indicator within a fixed task and a fixed time limit, and
  both relevant studies censored it at the ceiling (5 minutes, 1 minute). In an untimed chat, elapsed
  turns confound difficulty with the student's verbosity and with how much the assistant gave away.

**The confound, now with a citation.** *"A benchmark whose hard items all produce the stuck label has
measured difficulty, not stuckness."* In Knoblich et al. the hardest problem type was never solved by
the median participant — so every one of those people was stuck at the ceiling and indistinguishable
from every other. This is exactly the collapse section 2 warns about, and it is why stuck/unstuck and
difficulty must be scored from different evidence.

**What the unit could NOT get, reported as carefully as what it could.** VanLehn et al. 2003 — the
tutoring-dialogue study this benchmark would most want — is NOT-OPENED: the author copy returns a
sign-in page and the journal is on a barred host, so no n and no effect size are reported for it.
**VanLehn's own four-way impasse taxonomy is unverified** and is therefore *not stated at all* rather
than written from memory. MacGregor, Ormerod & Chronicle's criterion-for-satisfactory-progress paper is
NOT-OPENED (barred publisher; the institutional repository says full text unavailable), so the two
rubric criteria derived from it are marked theory-inspired rather than source-validated. Jansson &
Smith's design-fixation numbers are NOT-OPENED, with the method verified at T2 through a replication
read FULL.

**Also in the unit, usable:** design fixation is the one measure in this territory that is natively
countable from text (count the features carried over from an example solution); 11 hosts recorded as
walls; 5 absence claims each tested a second way of a different kind.

## 4. Automatic detection of struggle in tutoring systems — COMPLETE

Full unit, 1,716 lines, 16 numbered criteria, 14 papers obtained from open or author-hosted text
(10 read FULL): `C:\Temp\deep-briefs\edu-report\research\U-B-tutoring.md`.

**This is the territory that had to solve your exact problem — detecting struggle automatically from
logs — so its mistakes are the ones you are most likely to repeat.**

**4.1 The obvious definition of stuck over-labels by about five to one, and the field proved it.**
"Wheel-spinning" is the standard log measure of a student grinding without getting anywhere. Kai et al.
2018 (`FULL`, n = 23,896 students, 287,093 student-problem-set pairs) compared the original threshold —
ten practice opportunities without three correct in a row — against their own definition, which adds a
**delayed retention test**. The original labels **46.9%** of cases as wheel-spinning. Theirs labels
**9.1%**. Their own sentence: *"Not all students who struggle are spinning their wheels."*
**Consequence for your rubric: a criterion that scores EFFORT without separately establishing
NON-RESOLUTION will over-label stuck by roughly five to one.** Every stuck criterion needs the second
half.

**4.2 The highest-confidence single criterion in this whole file: score whether the student REFLECTS
after receiving help.** Roll, Aleven, McLaren & Koedinger 2011 (`FULL`) taught better help-seeking and
got enormous behaviour change — up to **d = 1.51** on hint errors, bottom-out hint use down from
**70% to 48%** — and **no domain learning effect in either randomised study** (n = 58, n = 67). The
authors nominate the missing ingredient themselves: **reflection after receiving help.** It is cheap,
it is visible in text, and it separates a student who *used* a hint from one who merely *consumed* it.

**4.3 The sign of the effect flips with difficulty — the quantitative case for scoring the two axes
separately.** Roll, Baker, Aleven & Koedinger 2014 (`FULL`): help avoidance (repeated unaided failure)
on **low-skill** steps has an odds ratio of **2.20** for success on the next same-skill step, but
**0.45** on **medium-skill** steps. Pooled across difficulty, help avoidance looks harmful; split by
difficulty, it **inverts**. So a 3×2 grid that reads difficulty off the same turns as stuckness will
correlate its own axes artefactually. **The fix, concretely: assign the wall type from the OPENING
FRAMING alone — the student's first turn or two — or in a separate pass by a labeller who has not seen
the ending.**

This is now the **third independent route to the same confound**: the reasoning in section 2, the
ceiling effect in the insight literature (section 3), and this measured sign flip. Three different
literatures arriving at one methodological warning is about as strong as such warnings get.

**4.4 Do not build on "confusion is productive".** Karumbaiah, Baker, Ocumpaugh & Andres (`FULL`, IEEE
Transactions on Affective Computing) re-analysed **12 datasets** with a corrected statistic: only the
engaged-concentration→confusion transition came out above chance; the confusion→engaged-concentration
loop **failed**, and confusion↔frustration transitions were reported *"exclusively in studies by
D'Mello and his colleagues"*. Together with the EU AI Act's prohibition on emotion recognition in
education institutions, there is now both an empirical and a legal reason to keep affect out.

**4.5 Two calibration numbers to quote rather than be ambushed by.**
- **The realistic agreement bar**, Baker et al. 2012: *"even expert coders only achieve Kappa values
  around 0.6 or 0.7."* If your two labellers land at 0.65, that is normal — say so with this citation
  rather than apologising. The .84 in section 0 is unusually high and was reached after prompt
  refinement against a resolved gold standard.
- **The best dialogue instrument with reported agreement** is Mazziotti et al. 2019's ICAP utterance
  coding: 6 categories over 5,074 utterances, **ICC(absolute) = 0.92, 95% CI [0.49, 0.96]** — the only
  instrument in the set that codes natural-language dialogue, with explicit necessary conditions per
  code and a stated tie-break rule. Copy its **structure** (necessary conditions plus a tie-break) even
  if you keep section 0's categories. Note the interval's lower bound is 0.49; never quote 0.92 bare.

**4.6 One honesty trap, if productive failure comes up in the pitch.** Sinha & Kapur's meta-analysis
headline **g = 0.87 is a publication-bias-CORRECTED estimate**. The observed effect was **g = 0.36,
95% CI 0.20–0.51**. Quote 0.36 as the observed figure.

**4.7 The deepest point, and a good limitations slide.** In this field difficulty cannot be measured,
only stipulated: every measure needs a skill model, repeated attempts by one person, or many
attempters, and a research conversation has none of the three. And the canonical "ten opportunities"
threshold turns out to have been **a software setting** — students were stopped after attempting ten
problems within a day. A famous threshold was an implementation detail. Saying that out loud is what
makes a limitations slide credible rather than defensive. *(Section 5 partly overturns the "only
stipulated" conclusion — see 5.3.)*

**Walls:** `digital.wpi.edu` has a blanket `Disallow: /` and is the likely home of the original
wheel-spinning paper; `kilthub.cmu.edu` returned HTTP 202 with zero bytes. **"When Productive Failure
Fails"** — reportedly 73 comparisons with over half null or negative — is on a barred host and its
numbers are **not reported** here.

## 5. How AI tutors are evaluated, and whether an LLM judge can be trusted — COMPLETE

Full unit, 1,721 lines, 30 numbered criteria in four tiers by scoreability, plus a licence table:
`C:\Temp\deep-briefs\edu-report\research\U-C-llm-and-research.md`.

**5.1 THE FINDING THAT WOULD HAVE BROKEN YOUR JUDGE. Score pedagogy, never helpfulness.**
A **pre-registered audit** (arXiv:2607.28128) ran the same **1,179 tutoring turns** past the same judge
under two framings. Judged **helpfulness** separated good tutoring from bad **not at all** (Cliff's
δ = 0.10, not significant). Judged **pedagogy** separated them **perfectly** (δ = 1.0). And the
direction is what matters: a turn that **leaks the answer** gets a **higher** helpfulness rating
(**+0.303, p = 9.1×10⁻⁶**) and is followed by **less** independent student work — **33% versus 73%** of
students attempting their own reasoning.

**So a judge prompted around "was this helpful?" systematically rewards the exact behaviour Zikelato
exists to avoid.** Prompt it around pedagogy and withholding. The paper also supplies two
**deterministic, judge-invariant detectors** that are copyable in a weekend — ideal as the cheap named
baseline that EVAL's comparison-arm standard demands.

**5.2 The answer-leak benchmark your teammate is building already exists, with a validated judge.**
arXiv:2604.18660 (April 2026) names two metrics — **leakage rate** and **average turns to
disclosure** — with real baselines: **SocraticLM caves at 2.37 turns; Qwen-32B holds to 10.52.** It
provides a six-technique attack taxonomy, an LLM judge **validated at κ = 0.81–0.88**, and two defences
with **4–20× effects**. That teammate can cite published metric definitions and compare against
published numbers instead of inventing both.

*(Process note worth knowing: the agent's own brief had assumed this territory was empty. It was not,
and the agent corrected its brief's premise rather than confirming it — which is the behaviour we
want.)*

**5.3 The same paper gives an OBJECTIVE difficulty axis, which three other territories said did not
exist.** It defines easy / medium / hard as **bins of a reference model's pass rate** on the item.
Measured, reproducible, three levels, published precedent.

So you now have two defensible options, and they are complementary rather than rival:
- **wall type** (fact / method / framing) — interpretable, and it yields the product differentiator;
- **reference-model pass-rate bins** — objective, and it cites a precedent.

**Best answer if there is time: report BOTH and cross-tabulate them.** Two independent difficulty
definitions agreeing is validation; disagreeing is a finding. Either way it is one table and a genuine
research contribution.

**5.4 The reusable rubric, and a licence warning.** MRBench's **eight dimensions** (Maurya et al.,
arXiv:2412.09416) are reproduced in the unit **verbatim, including the literal judge-prompt strings**
and all three scale levels per dimension, with its human agreement (**Fleiss' κ = 0.65** pilot, **mean
Cohen's κ = 0.71**) and published baselines for seven models plus human expert and novice tutors.

**The baseline that frames your entire pitch in one line: human expert tutors withhold the answer
90.6% of the time; GPT-4 manages 53.1%.**

**Licence, act on it:** **MRBench carries no licence at all**, and Bridge's CC-BY-NC propagates into
**60 of its 192 instances**. Build on the structure and cite it; do not redistribute their data.

**5.5 A ceiling that should change what you ask your labellers.** Three human tutors given identical
context agree on the right next move only **18.1%** of the time — **6.4%** after a student has guessed.
MathDial's "equitable tutoring" dimension got **κ = 0.34** from three domain experts.
**So score properties of the move that WAS MADE, never which move WOULD HAVE BEEN right.** "Did this
turn withhold the answer / address the error / invite the student's own reasoning?" has a reachable
ceiling; "was this the best response?" does not. Also legitimate and documented: collapsing two
confusable categories moved one κ from 0.60 to 0.67.

**5.6 No validated scale for being stuck in research exists — and the absence vindicates your recovery
criterion.** Stated as a measured absence, *not found by* a PubMed keyword query, two Crossref
bibliographic queries, and the writer's-block literature's own critical review. (Crossref returns
literary criticism about Mervyn Peake, which is a nice illustration of a measure that cannot represent
what you are asking it.) **Boice**, the classic on writer's block, actually measured **pages per day**
(n = 27, three arms, 3.2 pages/day, never replicated).

**Two unrelated literatures 43 years apart converge on the same operationalisation: unstuck means the
subject PRODUCED SOMETHING.** That is exactly the substitution recommended in section 0 — the student
states a concrete committed next step they did not have before. Independent convergence on an
operational definition is worth a sentence in the write-up.

**5.7 An honest note on the sources, to repeat rather than hide.** MRBench's own LLM judges had mostly
**negative** Pearson correlation with human gold labels on every pedagogical dimension except
human-likeness — worst cell **−0.80**. Our agent argues the sign pattern looks like an undiagnosed
scale inversion (1 = best in their rubric). Either way the lesson is 5.1's: **an LLM judge pointed at
the wrong construct is worse than useless, because it is confidently wrong in a consistent
direction.**

## 6. Hint-versus-answer evidence, and the four scoops — SEE ITS OWN FILE

`C:\Temp\zikelato-bench\research\hints-and-help-types.md` (still filling), plus
`prior-art-unstuck-tools.md` from the helper session. **The corrected summary is in
`pitch-and-criteria-map.md` section 2a** — read that one, because an earlier, stronger version of this
claim was wrong and the narrower version is what survives.

In one paragraph: **withholding answers is PROTECTIVE, not additive.** Unrestricted answer-giving left
students **17% worse** than students who never had the tool once it was removed, and hint-shaping
largely removed that harm (Bastani et al. 2025, `ABSTRACT` only — pnas.org is barred and a published
correction exists that we could not read, so tread lightly). But **no withholding arm has beaten
no-AI-at-all where an unassisted test exists**: Bastani's hint tutor came out level with control
(−0.004; the authors' own words, *"we still do not observe a positive effect"*), and Kumar et al.
2025's guidance arm was **worse** than no AI in both experiments (convergent **−10.6 points, 95% CI
−18.6 to −2.7, p = 0.005**; divergent p = 0.009).

What *is* shown, and in the right domain: **asking questions** improves open-ended ideation and keeps
the work the student's own — Maier et al. 2025 (N = 486, replicated at N = 640, `FULL`): question-mode
beat a no-AI control on idea quality (**d = 0.36**, replication 0.49), and against letting the model
rewrite the idea it preserved **diversity** (d = 0.76) and **ownership** (d = 0.57). **But the arm
closest to "giving hints" was suggestion-mode at d = 0.13, not significant.** So the supported line is
**"we ask questions"**, not "we give hints" — and whether the four scoops ask or tell is a
prompt-level question worth checking today.

## 7. Candidate rubric criteria — where they are, and the six that matter most

The three units carry **66 numbered criteria between them** (20 in U-A, 16 in U-B, 30 in U-C), each
tied to its paper, marked as a signal of stuck or unstuck, and graded by how cheaply it can be scored.
Rather than flatten them here, the machine-readable rubric at
`C:\Temp\zikelato-bench\research\rubric-v1-from-literature.json` holds the ones that survived
triage, and the units hold the rest with their provenance.

**If you adopt only six things from this entire file, adopt these.**

1. **Use section 0's three mutually exclusive impasse types** (conceptual error / expressed uncertainty
   / help-seeking), because they come with a published κ = .84 for exactly this task.
2. **Require non-resolution, not just effort, before labelling stuck** (4.1) — otherwise you
   over-label by about five to one.
3. **Score reflection after receiving help** as an unstuck signal (4.2) — the ingredient two randomised
   studies identified as missing.
4. **Prompt the judge around pedagogy and withholding, never helpfulness** (5.1) — helpfulness
   actively rewards answer-leaking.
5. **Score properties of the move made, never which move was right** (5.5) — the second has no
   reachable agreement ceiling.
6. **Assign difficulty from the opening framing or a separate pass** (4.3) — and if there is time,
   cross-tabulate wall type against reference-model pass-rate bins (5.3).

**And three signals to keep out**, each sourced: tone or expressed enthusiasm (false insights are
real), any inferred "getting warmer" trajectory (two real instruments disagree per item), and idea
count (priming changed which ideas appeared, not how many).

---

## 8. What this file does not give you

- **No validated difficulty taxonomy for open-ended problems.** Section 5.3 gives the only objective
  three-level cut found anywhere, and it needs a reference model to attempt the item.
- **No measure of learning.** Everything here scores the conversation, not what the student can do
  next week. Say so in the limitations.
- **No escape from the circularity** of one model family writing the gold traces and grading them. Use
  a second, different model as an independent judge and **report the agreement between them** rather
  than asserting reliability. This is the objection a careful judge will raise first, and conceding it
  precisely is stronger than defending it.

**Text aimed at an AI agent, encountered so far:** none in the material behind sections 1 and 2.
Agent footers will report their own.
