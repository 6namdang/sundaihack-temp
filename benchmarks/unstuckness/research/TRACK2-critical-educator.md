# Track 2, read by a critical educator: what a stuck researcher needs beyond a hint

**Written** 2026-12-12, deep-briefs session, for the judges' deck (Track 2: Educators & Teaching
Innovation) and for the 25%-weighted "further development" criterion.
**What this file is:** the eight-item list the master session gave our team lead in chat, each item tested
against the literature already read for this project, plus four things the literature says matter that
the list missed. Verdicts are about the EVIDENCE, not about whether the idea is nice.
**Reading time:** about 20 minutes (bite).

Abbreviations, spelled out at first use because a document is read alone: **ITS** = intelligent
tutoring system (software that watches a student work a problem step by step and intervenes);
**OR** = odds ratio (how much more likely an outcome is in one condition than another; 1.0 = no
difference); **g** and **d** = standardised effect sizes (the difference between two groups measured in
standard deviations; 0.2 small, 0.5 moderate, 0.8 large); **kappa** = agreement between two human
raters corrected for chance (0 = chance, 1 = perfect); **working memory** = the few items a person can
hold and manipulate at once, the scarce resource all of this spends.

**Read-method tags** on every source, because how a source was read changes what it can support:
`FULL` whole text, `PART` named sections, `ABSTRACT`, `SCAN` page images, `SUMMARY` through a
summarising tool, `SECONDHAND` through another source that is named, `NOT-OPENED`, `NOT-SEARCHED`.

## The verdict table, before the reasoning

| # | The item (master's words, compressed) | Verdict | What changes |
|---|---|---|---|
| 1 | Diagnose the kind of wall before helping | **Supported, proposed fix wrong** | Never interrupt to ask. Default the scoop; read the wall from the opening turn |
| 2 | Mentor in the loop: a stuck report, a cohort view | **No evidence either way** | Keep as a design proposal, student-authored and student-sent; name the two limits |
| 3 | Give facts but withhold decisions | **Supported, and sharpened** | The test is what the learner has left to DO, not fact versus decision |
| 4 | A next step small enough to do today | **Supported, and there is an instrument** | Score proximal steps apart from distal ones |
| 5 | The affective side | **Cut it** | A 12-dataset re-analysis and a law both say no. Say so on a slide |
| 6 | Knowing when to say stop | **Supported in a sharper form** | Escalate, do not stop: after N failed hints, name the error |
| 7 | Fade the scaffold; test unassisted | **Supported, and the strongest item here** | The schedule is the product. One fixed ratio is indefensible |
| 8 | Who benefits most: students with no mentor | **Untested, and both halves are true** | Most valuable and most dangerous for the same student |

Four the list missed, in order of what they would change: **effort is not progress**; **reflection after
help**; **hints need domain content**; **judge transcripts, not satisfaction**.

## 1. Diagnosing the wall is right. Asking the student to diagnose it is the worst thing you can do

**The substance holds.** Which help is correct depends on the wall, and this is measured, not asserted.
Roll, Baker, Aleven & Koedinger 2014 (`FULL`, T1): help avoidance — a student failing repeatedly
without asking — carries an **odds ratio of 2.20** for success on the next same-skill step when the
step is **low-skill**, and **0.45** when it is **medium-skill**. Pooled across difficulty, avoiding
help looks harmful; split by difficulty, the sign **inverts**. A tool with one help policy is averaging
over an interaction that changes direction.

**And students do choose reactively.** "Plan More, Debug Less" (arXiv:2509.03171, `PART`, n = 102
undergraduates in an introductory data-science course) gave three hint buttons — planning, debugging,
optimization. Planning hints were held for a **median 14.0 minutes** against debugging's **7.1**
(Mood's median test p = 0.002; pairwise with Bonferroni correction p = 0.006), and requesting planning
hints was **consistently associated with higher grades** across difficulty and competency. But on
harder questions students asked for **more debugging and not more planning**, optimization hints were
rarely requested and **sometimes linked to lower performance**, and **most students used a single hint
type per question**. The authors call this limited metacognitive awareness and state plainly that the
design is **correlational** — self-regulation skill could cause both the planning requests and the
grades. **Comparison arm: none for the choice mechanism**; hint types were self-selected, not assigned.

**The transferable prediction, checkable from the team's own logs tonight:** users will pick *support*
under stress and will almost never pick *challenge*. That is a sharper thing to say to a judge than
"users liked the scoops".

**But the obvious fix — ask the student what kind of wall it is — is the one design with a randomised
result against it.** Cody, Maniktala, Warren, Chi & Barnes, "Does autonomy help Help?"
(`FULL` of abstract, method and §4.1, T1, open deposit at the US National Science Foundation Public
Access Repository). A logic-proof ITS used as a real assignment in an undergraduate discrete-mathematics
course; **94 students**, stratified by pretest then randomly assigned to three conditions; the outcome
was a harder, non-isomorphic post-test of 4 problems solved **with no tutor assistance at all**.
**Comparison arms:** *Control* = on-demand hints, learner controls everything (n = 29); *Choice* = a
periodic pop-up asking whether the student would like a hint (n = 27); *Assertions* = unsolicited hints
inserted on roughly 40–50% of steps, no choice (n = 38).

> "We found that the Control and Assertion groups performed similarly, and significantly better on the
> post-test than Choice."

Hints *received* differed sharply (Control 19 (SD 16), Choice 35 (SD 25), Assertions 51 (SD 12);
F(2,91) = 25.576, p < 0.01, all three pairwise p < 0.01) but hints *requested* did **not**
(F(2,91) = 0.1816, p = 0.83), and hint abuse did not either (F(2,91) = 0.04). So the Choice condition
did not make students greedier. It made them worse off while they asked for the same amount.

**The mechanism, down to the operation.** The middle condition is the only one that forces a
metacognitive decision *at a moment the system chooses*. Deciding whether you need help is itself a
task: it must be held in working memory, and it arrives exactly when working memory is already full of
the problem. Both conditions that removed that decision — never asking, or letting the learner ask on
their own schedule — beat it. **Where else this shows up:** it is the same reason a dialogue box that
interrupts a surgeon, a pilot or a driver to ask them to classify their own situation is a known
hazard; the cost is not the click, it is the eviction of what they were holding.

**So, concretely, three changes.**
1. **Default a scoop and let it be overridden. Never interrupt mid-thought to ask.** One interface line,
   with a randomised study behind it.
2. **Read the wall from the opening framing alone** — the student's first turn or two, or in a separate
   pass by a labeller who has not seen the ending. This is also forced on us methodologically: scoring
   the wall from the same turns as the outcome makes the benchmark's two axes correlate artefactually
   (three independent routes to this warning: the reasoning in our own design note, the ceiling effect
   in the insight literature, and Roll et al.'s measured sign flip).
3. **Say that the diagnosis is the system's job, not the student's.** The student picking their own scoop
   is self-diagnosis by the person with the least capacity to spare for it.

**Honest counterweight, because the two randomised studies disagree.** Razzaq & Heffernan 2010
(`PART`, T1, 72 students, 61 completing both conditions, repeated measures in the ASSISTment system)
compared hints-on-demand against proactive hints shown on every error and found **on-demand better**:
symbolization 12% (t(60) = 3.7, p < 0.001), slope/intercept 4% (t(66) = 1.37, p = 0.17, not
significant). Cody found unsolicited as good as on-demand; Razzaq found on-demand better than
proactive. **What they agree on is the thing we need:** the worst design is the one that interrupts the
learner to make them adjudicate their own need for help.

## 2. The mentor in the loop has no evidence behind it. That is a reason to say so, not to drop it

**What the search found: nothing, and the measure matters.** Across the 65 papers in
`research/sources.tsv` and the five literature units, there is **no study of a teacher-facing or
mentor-facing dashboard** — zero hits for "teacher dashboard", "teacher-facing", "instructor
dashboard" and "learning analytics dashboard" over the project's own corpus. That is a statement about
**what we read**, not about the field: the learning-analytics literature on teacher dashboards exists
and was `NOT-SEARCHED` inside this project's time box. Written as "not found by a keyword search of our
own 65-paper corpus, which was assembled for a different question", per the rule that one metric's zero
is not an absence.

**So it stays a proposal with a rationale, and the rationale is better than it looks.** Two of the
strongest results in the file point at it without testing it. Roll et al. 2011 changed help-seeking
behaviour enormously and taught **no domain content** — and nominate reflection after help as the
missing ingredient (see N2 below). A reflection the student writes *for a named person who will read it*
is a stronger prompt than a reflection written for a text box. And the equity argument (item 8) says the
students who need the tool most are the ones with no mentor to send it to — which is an argument for
making the artefact good enough to start a conversation that was not happening.

**Two limits that must travel with the feature, or a mentor will distrust the first screen they see.**
- **Agreement ceiling.** Baker et al. 2012, quoted in our own literature file: *"even expert coders only
  achieve Kappa values around 0.6 or 0.7."* A cohort view that says "7 of 12 students are stuck on
  method" inherits that noise in every cell. Report it beside the count.
- **Difficulty cannot be measured from one conversation.** Every difficulty measure in this literature
  needs a skill model, repeated attempts by one person, or many attempters on the same item; a research
  conversation has none of the three. So a mentor view may show **what kind of wall**, and must not rank
  students by **how hard** their problem is. (The canonical "ten opportunities" wheel-spinning threshold
  turns out to have been a software setting — students were stopped after attempting ten problems within
  a day. A famous threshold was an implementation detail.)

**The design that follows: the student writes it and the student sends it.** Not surveillance of a
cohort, but a one-screen summary — here is where I got stuck, here is what I tried, here is my next
step — that the student edits and chooses to send. It makes the Responsible-AI criterion concrete
instead of a paragraph, it needs no new measurement claim, and it is buildable in an evening.

## 3. "Facts but not decisions" is a 45-year-old construct, and its real test is sharper than ours

**The distinction already has a name, a date and a definition we can quote.** Nelson-Le Gall 1981 split
help-seeking into **instrumental** (asking for the minimum needed to carry on under your own power) and
**executive** (asking for the answer, or anything that offloads the work). We cite it as stated in
Hattie & Timperley 2007, *Review of Educational Research* 77(1), 81–112 (`PART`, T1, read as an openly
hosted PDF on a university course page), because the original is on a barred publisher — verbatim from
the self-regulation section:

> "A major distinction is made between instrumental help seeking (asking for hints rather than answers)
> and executive help seeking (asking for answers or direct help that avoids time or work; Nelson-Le
> Gall, 1981, 1985; Ryan & Pintrich, 1977)."

The field's own definition of the good kind is *"asking for hints rather than answers"*. The product is
built on a named construct, not a design taste.

**And the test is not fact versus decision.** The operational line is **what the learner has left to do
afterwards**: *instrumental* = they still have to execute the step; *executive* = they only have to
transcribe. Roll et al. 2011's own worked table labels the bare definition "the radius of a circle is
half of the diameter" as **instrumental help** — a fact, pitched at exactly the level this product
gives. So a policy of "withhold facts" would be wrong by the field's own coding. Withhold the
**choice**: which method, which framing, which paper to build on. Give the fact that lets them make it.

**Why this matters for a slide.** A naive "never tell them anything" policy is unsupported, and it is
also the version a sceptical mentor assumes we built. Saying "we withhold the decision, not the
definition, and here is the 2007 paper that draws the line that way" converts the objection into a
citation.

## 4. "A next step small enough to do today" is right, and there is an instrument for scoring it

**Our own codebook already carries it** as U1, one of the four unstuck markers (next step, ownership,
reason, movement).

**The instrument that sharpens it.** Magill et al. 2016, *Journal of Substance Abuse Treatment* 63:10-17
(`ABSTRACT-ONLY` — the first half; stated as such, and the claim is held at that strength): the Client
Language Assessment codes talk along five dimensions adapted from an earlier motivational-interviewing
scheme — Reason, Ability, Commitment, Taking Steps, Other — and crucially splits **distal** talk (about
the end goal) from **proximal** talk (about intermediate steps). Ported to a research conversation: a
step toward the research question is not the same as a step of coping with the wall ("I'll email my
mentor"). Score them apart or a student who commits to nothing but logistics scores as unstuck.

**Our own boundary set already shows the failure this prevents.** Of 12 traces written by a different
model from the one that wrote the gold set, three were **"excited insight, no next step"** — and the
judge with no rubric called **all 12 unstuck**, missing every one. The literature predicted that
direction: surprise predicts the subjective "Aha!" feeling **only for incorrect** solutions. Delight is
not a next step, and an unaided observer cannot tell them apart.

**Comparison arm for that number:** rubric judge 12/12 against no-rubric 6/12 on the same 12 traces,
same model, rubric removed — not against nothing.

## 5. Cut the affective side. A 12-dataset re-analysis and a law both point the same way

**This is the one item to drop, and dropping it is a slide rather than an omission.**

**The empirical reason.** Karumbaiah, Baker, Ocumpaugh & Andres (`FULL`, T1, *IEEE Transactions on
Affective Computing*) re-analysed **12 datasets** with a corrected statistic. Only the
engaged-concentration → confusion transition came out above chance. The loop the whole "confusion is
productive" story rests on — confusion → engaged concentration — **failed**, and confusion ↔ frustration
transitions were reported *"exclusively in studies by D'Mello and his colleagues"*. So a feature built
on "we detect productive confusion and lean into it" is built on a result that did not survive
re-analysis across the field's own data.

**The legal reason.** The EU Artificial Intelligence Act prohibits emotion-recognition systems in
education institutions. Whatever one thinks of the science, a product that infers a student's emotional
state from their behaviour has a regulatory problem in one of its obvious markets.

**The distinction worth keeping, because it is not the same thing.** *Acknowledging* what a student
says they feel ("this has been frustrating") is not *inferring* emotion from behaviour. The first is
ordinary courtesy in a tutor's reply. The second is a measurement claim, and our rubric makes neither:
enthusiasm, relief and surprise are on the keep-out list, each with its own source — Danek & Wiley 2017
(`FULL`) showed pleasure, suddenness and certainty predicted the "Aha!" rating for **incorrect**
solutions too, and **surprise predicted it only for incorrect ones**.

**Generalisable principle.** When a measure is cheap to collect and flattering to show, it gets built
before anyone checks whether it tracks the thing. That is the same failure as reporting click-through
for a tool meant to teach, or crystallographic zinc as a binding site. Ask what the measure cannot
represent, not only what it found.

## 6. Not "say stop" — escalate. And setting a problem aside is not giving up

**The sharper version of the item is measured.** Ahtisham et al. 2026 (arXiv 2609.38346; `FULL` for
definitions, `ABSTRACT` for the numbers, independently cross-checked by two agents reading at different
strengths): **1,260 real sessions** with a guard-railed chemistry tutor, observational, outcome =
recovery on the next turn. Each extra stuck turn cut the odds of recovering by **12.7%**. Questioning
helped **less** the deeper the impasse (scripted question × depth **OR 0.78**; follow-up question ×
depth **0.83**), while **addressing the student's actual error helped more** (× depth **1.14**).
Concretely: after a failed scripted question, repeating it was followed by recovery **28.1%** of the
time, against **39.8%** when the tutor addressed the error instead.

**So a pure hints-only policy decays exactly where it is needed most.** The buildable rule: after *k*
failed hints, **name what is wrong while still stopping short of the answer** — and the benchmark should
score **stuck-after-k-turns**, not only the final state. That converts a known weakness into a designed
feature, which is the difference between a judge finding a hole and a judge seeing rigour.
**Comparison arm:** observational within the same corpus (repeat-the-question turns versus
address-the-error turns), not a randomised trial — so it is an association, and the direction is what
we are using, not the magnitude.

**The honest nuance on literally stopping.** Smith & Blankenship 1991 (`ABSTRACT-ONLY`): with
misleading cues across five experiments, fixation showed as poorer first performance and **incubation**
showed as more improvement on a *delayed* retest than an immediate one. Setting a problem aside can be
the right move. So "I'll come back to this tomorrow" **plus a plan** should score as a next step, not as
disengagement — and a tool that treats session abandonment as failure will punish the correct
behaviour.

**What we cannot claim.** The deeper call — *is this line of work worth abandoning?* — rests on
criterion-for-satisfactory-progress theory (MacGregor, Ormerod & Chronicle), which is `NOT-OPENED`: the
publisher is barred and the institutional repository reports the full text unavailable. The two rubric
criteria derived from it are marked **theory-inspired, not source-validated**. Saying that is cheaper
than being caught implying evidence.

## 7. Fading is the strongest item on the list, because it answers the sharpest objection in the room

**The objection a research mentor will actually raise.** "Hints, not answers" is not a universally
correct policy. It is correct at one end of an expertise range.

**The mechanism, to the operation.** Kalyuga 2007, *Educational Psychology Review* 19:509–539
(`PART`, T1, openly hosted PDF; sections read: abstract, introduction, cognitive architecture) — the
**expertise reversal effect**: techniques effective with novices lose effectiveness and can become
**negative** as domain knowledge grows. Verbatim:

> "In the absence of relevant knowledge, novices are dealing with many new elements of information that
> may easily overload working memory. These learners require considerable external support to build new
> knowledge structures in a relatively efficient manner. In contrast, experts may rely on their
> available long-term memory knowledge structures for handling situations and tasks within their area
> of expertise."

Spelled out: an expert already holds the pattern in long-term memory. Guidance that restates that
pattern must still be read, held in working memory, and cross-referenced against the pattern they
already have. **That cross-referencing is extra work that buys nothing** — the same scarce capacity,
spent on redundancy. For the novice there is no stored pattern to cross-reference, so the same guidance
*is* the pattern. **Comparison arm:** by construction an interaction — the same two instructional
conditions compared separately within low- and high-prior-knowledge learners. A full reversal is
disordinal and significant in both groups; the paper notes a **partial** reversal (significant in one
group, flat in the other) is more commonly observed. **Effect size: not reported here.** The pooled
magnitude would come from a 2025 meta-analysis in a journal on a barred host, `NOT-OPENED`; a search
digest's account of it is `SUMMARY` and is not quoted.

**Why our user is the hard case.** An undergraduate researcher is **a novice who has been given an
expert's job**. Expertise reversal predicts that withholding — right for the expert — is the **wrong
default at the start** and becomes right later. So the honest position is not "we withhold". It is
**"we withhold more as you get stronger, and we measure where you are."** A product with one fixed
hint-to-answer ratio is on the wrong side of every result in this section. **The schedule is the
product.**

**And fading is only meaningful if something is measured unassisted.** Two numbers make that case.
- Kai et al. 2018 (`FULL`, T1; **n = 23,896 students**, 287,093 student-problem-set pairs) compared the
  standard log definition of wheel-spinning — ten practice opportunities without three correct in a row
  — against their own, which **adds a delayed retention test**. The original labels **46.9%** of cases
  as wheel-spinning; theirs labels **9.1%**. Their sentence: *"Not all students who struggle are
  spinning their wheels."* **Comparison arm: the same cases under both definitions**, so the ratio is
  about the measure, not about two populations.
- Roll, Aleven, McLaren & Koedinger 2011 (`FULL`, T1; two randomised studies, n = 58 and n = 67) taught
  better help-seeking and got large behaviour change — up to **d = 1.51** on hint errors, bottom-out
  hint use down from **70% to 48%** — and **no domain learning effect in either study**. Behaviour
  change without learning is precisely what you measure if you never test unassisted.

**Cheap proxy we can build now:** use the student's own interaction history — how often they reach the
bottom of the hint ladder, how long they dwell there — as a stand-in for prior knowledge, and fade on
that. One feature, one slide, and it answers the strongest objection in the room.

## 8. The equity claim is untested, and both halves of it are true

**Say both halves.** The tool is most valuable to the student with the least access to a mentor — that is
the equity case *for* building it. It is also **most dangerous for that student**, because nobody is
there to catch a bad direction. A judge who hears only the first half stops trusting the speaker.

**Three access questions, each untested and each cheap to test.**
- **Language.** Model judgments of text track fluency, so a hint-giving tool will plausibly give better
  hints to the better-written prompt — which means to the native speaker. **Untested for hint quality.**
  The test: same stuck idea, two fluency levels, compare the hints blind. One afternoon.
- **Discipline coverage.** A frontier model's density of useful research knowledge is deep in machine
  learning and molecular biology and thin in, say, a regional historiography or a small experimental
  subfield. The student in the thin field gets **confident hints from a shallow base**, which is the
  worst combination. Say which disciplines were tested and which were not.
- **Cost.** A frontier model in a harness costs per conversation. If the production answer is a
  subscription, the students who most need it are the ones who will not have it. Say the plan or say it
  is unsolved.

**This is the claim that would most change the project's value, and it is the one with no data.** Said
that way it is a research contribution; said as a fact it is marketing.

## What the list missed, in order of what it would change

**N1. Effort is not progress, and the standard mistake over-labels by about five to one.** Kai et al.
2018 again: a measure that scores **effort** without separately establishing **non-resolution** labels
46.9% where the stricter definition labels 9.1%. Every stuck criterion needs the second half.
**Consequence for the product, from our own data:** a long engaged session is not evidence of progress,
and the app's own session end must not be read as resolution. In three guest conversations with the
live app, a three-activity session **ended on the app's own question** — which scores **STUCK** by our
own recovery criterion. The product's natural stopping point and the product's success measure
currently disagree.

**N2. Reflection after receiving help is the highest-confidence single thing to add.** Roll et al. 2011
nominate it themselves as the missing ingredient after their intervention changed behaviour enormously
and taught no domain content. It is cheap, it is visible in text, and it separates a student who **used**
a hint from one who merely **consumed** it. Nothing in the app currently asks. One question after a
scoop — *what will you do with that?* — is the whole feature, and it is also the thing that makes the
mentor summary in item 2 worth reading.

**N3. Hints must carry domain content.** The guidance arm that backfired in this literature was a
**static list of generic strategies**. "Have you considered the literature?" is the shape that fails;
"the constraint-relaxation account predicts your assumption about X is the load-bearing one" is the
shape that works. So audit each scoop's replies as **question / tip / answer**, and check the questions
carry a named concept or a specific finding.

**N4. Judge transcripts, not satisfaction.** In one study of thinking assistants the gain appeared in
**observed reasoning** while self-ratings showed nothing; in Bastani's work students' self-reports were
*"overly optimistic"*. A demo that shows a happy user shows nothing. Our benchmark scores transcripts,
which is the right choice and worth naming as a choice.

## The arena, which is the new evidence and belongs in the deck

Run by the zikelato-bench session on 12 Dec (`./results\arena_v0.json`,
`arena/README.md`). The same simulated student brings the same stuck research problem to each tutor
"arm"; the existing rubric judge scores every conversation **blind to which arm produced it**.

| Arm | n | Rubric: own idea | Rubric: handed | Aha: UNSLUMP | Aha: CHEAT | Aha: FAILURE |
|---|---|---|---|---|---|---|
| Plain Claude, no system prompt | 36 | 12 | 18 | **0** | **34** | 2 |
| Claude + Zikelato **scoop** prompt | 36 | 16 | 12 | 1 | **29** | 6 |
| Claude + Zikelato **Study-mode** prompt | 36 | 27 | **0** | 8 | **12** | 16 |
| The deployed app, on its own endpoint | 18 | 11 | 2 | 3 | 7 | 8 |
| Study prompt + a port of the leak guard | 9 | 5 | 0 | 4 | 3 | 2 |
| The educator branch built on 12 Dec | 18 | 17 | 0 | **7** | **4** | 7 |

*(Three waves were run and then the whole set was re-scored under the aha rule. The first wave had
n = 9 per Claude arm and read 1/9 against 8/9 on the rubric; the magnitudes moved every time and the
ranking held. **Any figure quoted from a run that is still running is a draft**, and this table has
already made a liar of two earlier versions of our own slide.)*

**Reading one: the ranking survives the stricter measure, and that is the result.** Answer-giving falls
from **34 of 36** conversations with no instruction to **12 of 36** with the Study prompt and **4 of
18** with the educator branch. The instruction, with the model held constant, is what stops a tutor
handing the idea over.

**Reading two: our own best number did not survive.** "Hands the answer over in 0 of 36" was true only
of the marker rubric's flag. By who-said-the-insight-first the Study prompt cheats in **12 of 36**, and
**the rubric's flag caught none of those twelve**. The mechanism is one sentence: the insight arrived
**wrapped in a question**, and our instrument was crediting that as withholding. This is the same error
as the judge-construct trap one level down — in the thing being judged, and in our best prompt.

**Reading three: the two instruments bracket the truth rather than measuring it.** The rubric is an
upper bound on ownership (it credits a committed next step the student chose) and the aha rule a lower
one (it requires one specific written insight, reached first). The gap has a second named mechanism:
**8 of the Study prompt's 16 "failures" are students who committed to a real next step that was not the
gold insight** — 6 of 8 for the deployed app, 6 of 7 for the educator branch. So most of what the rule
calls failure is a student doing something defensible. What would close the bracket: human labels on
the same conversations, of which none exist, and more than one accepted insight per scenario.

**Reading four: nobody is good at this yet.** The best unslump rate on the board is **7 of 18**. Under
the strict rule the difference between an instructed and an uninstructed tutor is in the **cheating**,
not in the learning.

**And the harm of answering depends on the wall.** Plain Claude handed the answer over in **10 of 12
easy-wall** conversations but reached own-idea on **7 of 12 hard-wall** ones, on the rubric measure.
"Just answering" does its damage exactly where the answer is a fact — the same direction as the
published interaction (help avoidance OR 2.20 on routine steps, 0.45 past routine), arriving
unlooked-for in our own data.

**A prediction recorded before it was tested, and half-confirmed early.** I wrote that the Study prompt
would leak under pressure despite 0 of 36 unprovoked handovers, because the leak-guard port fired on
**0 of 27 turns** and a guard that never triggers has only been shown to be quiet. It leaks **without**
pressure, once the measure stops crediting questions as withholding.

**Caveats that travel with every row.** The student is a language model told to take a ready answer with
thanks and to think one step further when given something to think with, which builds in part of the
gap. The aha golds are **model-drafted and narrow**; there was **one judge pass and no human check**.
The educator branch was built on the day of the test by people who had read the rubric, so its 17-of-18
on the rubric is the number to trust least. Both quotes behind every aha verdict were checked verbatim
against the transcripts: **0 of 163 not found**. The outcome is computed from turn numbers, and the
check is a paraphrase judge (`arena/aha.py`), not a string match — which matters, because a string
match would score fluent restatement as an UNSLUMP, the exact pattern the unaided judge already missed
3 of 3 times.

## What we would build next, ranked, with the evidence behind each

Ranked by *evidence strength × buildability*, which is the ranking a 25%-weighted
further-development criterion is actually asking for.

| # | What | Why, in one line | Evidence | Cost |
|---|---|---|---|---|
| 1 | **One question after every scoop: "what will you do with that?"** | Separates used from consumed; the authors of the strongest help-seeking study name it as their missing ingredient | Roll et al. 2011, `FULL`, d = 1.51 behaviour change, zero learning effect | An evening |
| 2 | **An unassisted follow-up**: 24 hours later, write your next step with no tool | Without it we measure compliance, not learning; adding exactly this cut a standard stuck label from 46.9% to 9.1% | Kai et al. 2018, `FULL`, n = 23,896 | A day + a cohort |
| 3 | **Escalation rule**: after *k* failed hints, name the error, still short of the answer | Questioning decays with impasse depth (OR 0.78); naming the error gains (1.14) | Ahtisham et al. 2026, 1,260 sessions | An evening |
| 4 | **Fade on measured strength**, not a fixed ratio | Expertise reversal says a fixed ratio is wrong for somebody at every moment | Kalyuga 2007, `PART` | A weekend |
| 5 | **Default the scoop; never interrupt to ask** | The interrupt-to-choose condition lost a randomised trial on an unassisted post-test | Cody et al., n = 94 randomised | One interface line |
| 6 | **A stuck summary the student edits and sends to their mentor** | Makes Responsible AI concrete; gives the reflection a real reader | No direct evidence — stated as a proposal | An evening |
| 7 | **Fluency and discipline audits** | The equity claim is currently untested in both directions | Untested; the test is one afternoon | An afternoon |

**The experiment that would settle the whole bet** (and the thing to put on the last slide).
Randomise undergraduates who bring a **real** stuck point to (a) Zikelato, (b) the same model with no
withholding, (c) no tool. Twenty minutes. Then, **with no tool at all**, a written next-step plan scored
blind by a mentor, plus idea ownership and whether they acted on it within a week.
**Predictions that would confirm the design:** (a) beats (c) on the unassisted plan **and** beats (b) on
ownership. **What would refute it:** (b) wins the plan and ties on ownership — then withholding is not
earning its cost. **Power:** about **40 students per arm** detects d = 0.65 at 80% power (two-group rule
of thumb, 16/d² = 38 per arm). **Cost:** one afternoon per cohort. This is the step from ESSA/IES
evidence Tier 4 ("demonstrates a rationale") to Tier 3 ("promising").

## What this file does not establish

- **No human labels exist** for any of it. Every number above that is ours comes from a model judge, and
  expert-human agreement on coding of this kind tops out around kappa 0.6–0.7 (Baker et al. 2012).
- **Teacher- and mentor-dashboard literature was `NOT-SEARCHED`**, so item 2's "no evidence" is a
  statement about our 65-paper corpus, not about the field.
- **Three load-bearing sources are weaker than `FULL`**: Magill et al. 2016 (`ABSTRACT-ONLY`), the
  Ahtisham numbers (`ABSTRACT`, twice cross-checked), Kalyuga's effect size (`NOT-OPENED`,
  not quoted). Nothing above is quoted as verbatim from a read weaker than `PART`.
- **MacGregor, Ormerod & Chronicle is `NOT-OPENED`** (barred publisher; repository reports full text
  unavailable), so the "when to stop" criteria are theory-inspired.
