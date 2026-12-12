# Hints, not answers — and whether a taxonomy of help types has any ground under it

Report unit `zikelato-hints-001`. Written 2026-12-12 for the Zikelato team's 18:00 ET pitch.
**Read time: about 25 minutes. Class: `bite`.**

Territory: **Q2 (a taxonomy of help types, and learner control) is this agent's unique ground**; Q1
(does withholding the answer help) second. Help-seeking as a field, the assistance dilemma, wheel-spinning
and affect detection belong to another agent on this report — touched here only where bottom-out hints
demand it, and flagged each time as **deferred to agent B**.

**How to read the tags.** Every source carries a *read-method tag*: `FULL` (whole text read on the page),
`PART` (named sections read), `ABSTRACT`, `SCAN` (page images read by eye), `SUMMARY` (through a
summarising fetch tool — a model's digest, not the page), `SECONDHAND` (known only through another
source, which is named), `NOT-OPENED` (tried, failed; what was shown is stated), `NOT-SEARCHED`.
Quotation marks appear **only** for `FULL`, `PART` or `SCAN` reads, with the section named.
Every source also carries a *tier*: **T1** = primary record read by this agent; **T2** = a scholarly
source that cites a primary; **T3** = a floating claim with no record this agent opened.

**Abbreviations, spelled out once here and again at first use below.** ITS = intelligent tutoring system
(a computer program that watches a learner work step by step and intervenes, like a one-to-one tutor).
EDM = Educational Data Mining, an annual research conference. LAK = Learning Analytics and Knowledge,
another annual conference. AIED = Artificial Intelligence in Education, a third. RER = *Review of
Educational Research*, a journal. OLS = ordinary least squares, the standard way of fitting a straight
line through data so you can ask "does X still predict Y after Z is accounted for". SRL = self-regulated
learning (a learner's own management of their studying). LLM = large language model.

---

## 1. Q2.1 — Instrumental versus executive help: the distinction is already the team's premise, and it has a name and a date

**The finding in one line:** the line Zikelato draws — help that teaches versus help that finishes the
task — is a 45-year-old named construct in educational psychology, and its canonical definition of the
good kind is literally *"asking for hints rather than answers."*

**What it says.** Help-seeking is split into two kinds. *Instrumental* help-seeking is a request for the
minimum needed to carry on under your own power. *Executive* help-seeking is a request for the answer,
or for anything that offloads the work onto someone else. The names come from Sandra Nelson-Le Gall's
1981 paper; the distinction has been carried forward in the tutoring-systems literature ever since.

**Source A (T1, PART):** Hattie, J., & Timperley, H. (2007). The Power of Feedback. *Review of
Educational Research*, 77(1), 81–112. DOI 10.3102/003465430298487. Read as an openly hosted PDF on a
university course page, `https://www.uky.edu/~gmswan3/575/Hattie_Timperly_2007.pdf`. Sections read:
abstract; "The Meaning of Feedback"; the four-levels section; "Feedback About Self-Regulation". From the
self-regulation section, verbatim:

> "A major distinction is made between instrumental help seeking (asking for hints rather than answers)
> and executive help seeking (asking for answers or direct help that avoids time or work; Nelson-Le
> Gall, 1981, 1985; Ryan & Pintrich, 1977)."

and, in the next sentence of the same section:

> "Higher levels of instrumental help seeking lead to feedback at the self-regulation levels, whereas
> executive help seeking is more likely to relate to the task level and sometimes the processing level."

**Source B (T1, PART):** Roll, I., Aleven, V., McLaren, B. M., & Koedinger, K. R. (2011). Improving
students' help-seeking skills using metacognitive feedback in an intelligent tutoring system.
*Learning and Instruction*. Read as the author-hosted PDF
`https://www.cs.cmu.edu/~bmclaren/pubs/RollEtAl-ImprovingMetacogSkillsWithITS-LandI2010.pdf`.
Sections read: introduction; the help-seeking model; the worked table of example requests. It defines
requests as "instrumental" when aimed at learning and "executive" when "aimed merely at completing
tasks", attributing the pair to Karabenick and Knapp as well as Nelson-Le Gall, and it classes
*rapidly clicking through hints to reach the bottom-out hint* as a form of executive help-seeking. Its
worked table labels "How can you calculate the value of the radius of circle A given the …" and "The
radius of a circle is half of the diameter" both as **instrumental help** — i.e. a definition
pitched exactly at Zikelato's level of giving.

**Operational definition, so the team can state it precisely:** the instrumental/executive split is a
property of the *request and the response together*, judged by what the learner has left to do
afterwards. Instrumental: the learner still has to execute the step. Executive: the learner has only to
transcribe.

**Not opened:** Nelson-Le Gall, S. (1981). Help-seeking: an understudied problem-solving skill in
children. *Developmental Review*, 1, 224–246. `NOT-OPENED`, T3 as to its own wording. The publisher is
Elsevier (a barred host under this report's rules) and the one open full text found was on
`files.eric.ed.gov` (also barred). The construct is therefore reported here only as the two T1 sources
above describe it, which is enough: both were read, and both name her.

**What it means for the build.** Say this on the slide, not "we believe hints are better": *"The
distinction our product is built on is instrumental versus executive help (Nelson-Le Gall 1981, as
stated in Hattie & Timperley 2007, p. 100). The field's own definition of the good kind is 'asking for
hints rather than answers.' We built the ask."* That converts a design taste into a citation.

**Deferred to agent B:** whether students *do* seek help well, the Help Tutor intervention, and the
assistance dilemma proper.

---

## 2. Q2.2 — Hattie and Timperley's levels of feedback: what the paper actually says, and the axis it does *not* cover

**The finding in one line:** the famous feedback typology is real, is empirically anchored, and
classifies feedback by **what it is about** — not by **what kind of thinking it invites** — so it
licenses the *existence* of a help taxonomy with differential effects but does **not** license
connect/support/surprise/challenge specifically. Say that before a judge does.

**Source (T1, PART):** Hattie & Timperley (2007), as above. Sections read: pp. 82–86 (the
meta-analytic tables and their text) and pp. 90–101 (the four levels, FT/FP/FR/FS, and
self-regulation).

**The four levels, in the paper's own terms** (section "The Focus of Feedback: The Four Levels"):

| Code | Level | What the feedback is about | The paper's verdict |
|---|---|---|---|
| FT | Task | Whether the work is correct; what to add or correct | "powerful when the task information … is useful for improving strategy processing" |
| FP | Process | The process used to make the product — strategies, error detection | "more effective than at the task level" |
| FR | Self-regulation | The learner's own monitoring, self-evaluation, confidence to continue | "powerful in terms of deep processing and mastery of tasks" |
| FS | Self | The person — "You are a great student" | "the least effective" |

Verbatim from that section: *"We argue that FS is the least effective, FR and FP are powerful in terms
of deep processing and mastery of tasks, and FT is powerful when the task information …"* (sentence
continues across the page break; the fragment is reported only as far as it was read).

**And three questions, which the paper puts at the centre of its model** (p. 86 and p. 102): *"Where am
I going?"* (goals), *"How am I going?"* (progress toward them), *"Where to next?"*.

**The numbers, with their comparison arms, because this is where the paper is usually misquoted.**
- Across **12 previous meta-analyses, 196 studies, 6,972 effect sizes, the average effect size of
  feedback was 0.79**. The comparison arm is *not* a no-feedback control in each study; the 0.79 is
  placed against a *benchmark* — "the average or typical effect of schooling was 0.40 (SE = 0.05)".
  So the honest sentence is "feedback is about twice the typical effect of a year of schooling", not
  "feedback beats no feedback by 0.79".
- Kluger and DeNisi (1996), the paper's own most-trusted source, required at least a control group:
  **131 studies, 470 effect sizes, 12,652 participants, 23,663 observations, average effect size 0.38
  (SE = 0.09) — and 32% of the effects were negative.** `T2 / SECONDHAND inside a PART read`: these
  figures are Hattie and Timperley's report of Kluger and DeNisi; this agent did not open Kluger and
  DeNisi. **This is the single most important number in this report for Zikelato's risk slide: in the
  most careful feedback meta-analysis available, roughly one feedback intervention in three made
  performance worse.** Feedback is not safe by default; its design decides its sign.
- The paper's running text also reports that the highest effect sizes involved **cues and feedback
  information**, and **lower effect sizes were related to praise, rewards and punishment**. The
  tabulated moderator values in its Table 3 are not reported here: the two-column extraction misaligned
  the rows against their numbers, and a mis-transcribed effect size would be worse than none.

**One quotable line that supports a *challenge*-type move, from a paper actually read** (FT section):
*"FT is more powerful when it is about faulty interpretations, not lack of information."* Correcting a
wrong model beats filling a blank. That is as close as this paper comes to endorsing the challenge
scoop.

**What it means for the build.** Hattie and Timperley give the team (a) proof that help types differ in
effect by a large margin, (b) the warning that a third of feedback is harmful, (c) a ready-made axis
worth *adding* to the scoops: every scoop can be delivered at task, process or self-regulation level,
and the paper predicts the self-regulation version wins. A "support" scoop that says *"check whether
your method answers your own question"* (FR) should beat one that says *"your method is wrong"* (FT).
That is a testable product variant they can name in the pitch.

---

## 3. Q2.3 — Tutorial dialogue move taxonomies: help moves have been enumerated before, from transcripts

**The finding in one line:** the AutoTutor programme enumerated nine tutor dialogue moves by reading
thousands of pages of real human tutoring, then built a system that selects among them — so "a small
closed set of help moves, chosen per turn" is a precedented architecture, not an invention.

**Source A (T1, FULL of the relevant section):** Graesser, A. C., et al. (2000). Dialog Move Generation
and Conversation Management in AutoTutor. AAAI Fall Symposium, technical report FS-00-01, paper 007.
Read at `https://cdn.aaai.org/Symposia/Fall/2000/FS-00-01/FS00-01-007.pdf`. Section read: "Background"
in full, plus "What is AutoTutor?" and the dialogue-move generation section.

From "Background", the **nine tutor dialogue move categories identified in human tutoring sessions**,
with the paper's own examples:

1. Positive immediate feedback — *"That's right" "Yeah"*
2. Neutral immediate feedback — *"Okay" "Uh-huh"*
3. Negative immediate feedback — *"Not quite" "No"*
4. **Pumping** for more information — *"Uh-huh" "What else?"*
5. **Prompting** for specific information — *"The primary memories of the CPU are ROM and _____?"*
6. **Hinting** — *"What about the hard disk?"*
7. **Elaborating** — *"CD-ROM is another storage medium."*
8. **Splicing** in the correct content after a student error
9. **Summarizing** — *"So to recap," <succinct recap of answer to question>*

The same section states the moves were derived from *"nearly a decade reading thousands of pages of
tutoring transcripts and viewing hundreds of hours of videotaped tutoring sessions"* — i.e. the
taxonomy is **empirical in origin**, which is precisely the provenance Zikelato's four scoops currently
lack.

It also reports, as background: *"Effect sizes ranging from .5 to 2.3 standard deviations have been
reported for untrained tutors versus other comparable learning conditions (Bloom, 1984; Cohen, Kulik, &
Kulik, 1982)."* `T2 / SECONDHAND inside a FULL read` — and note the arm is vague ("other comparable
learning conditions"), so do not put 2.3 on a slide as if it were a clean contrast. The honest use of
this range is "one-to-one tutoring is a large effect; the question is which of its moves carries it."

**Source B (T1, PART):** Person, N. K., & Graesser, A. C. (2002). Human or Computer? AutoTutor in a
Bystander Turing Test. Read at `https://talkbank.org/ca/access/0docs/person2002.pdf` (that host's own
robots file explicitly welcomes well-behaved AI crawlers). Sections read: 1–2 and the study design.
It states AutoTutor's implemented move set as **Pump, Prompt, Hint, Assertion, Correction, Summary, and
three kinds of immediate feedback**, and that student input is classified into **five speech-act
categories — Assertion, WH-question, Yes/No question, Frozen Expression, Prompt Completion** — using
latent semantic analysis (a statistical method that scores how close a student's wording is in meaning
to a stored ideal answer, by comparing their positions in a word-co-occurrence space; "latent" because
the dimensions are inferred, not labelled).

**The escalation pattern, which matters for the team's benchmark.** AutoTutor's sequence runs
pump → hint → prompt → assertion: each turn gives slightly more, and the *assertion* (the system
supplying the content) is the last resort. That is, structurally, a hint ladder — the same shape as the
bottom-out hint ladder in section 8 below, and the same shape as Zikelato's "how many tries until it
hands over the answer". **The team's benchmark is counting turns to assertion.** Naming it that way
plugs it straight into a 25-year-old research tradition.

**The honest gap.** Both taxonomies classify by *how much content the tutor supplies and who supplies
it*. Zikelato's scoops classify by *what kind of cognitive move the learner is invited to make*. These
are orthogonal axes. Nobody in this literature has the second axis — which is the team's opening, and
also why they cannot claim the first axis as support for the second.

---

## 4. Q2.4 — Creativity-technique evidence, scoop by scoop

### 4a. "Connect" — analogical and distant-source inspiration: supported, with a twist that cuts against "surprise"

**The finding in one line:** citing a source of inspiration does predict more creative design ideas —
but *conceptually nearer* sources beat *farther* ones, which is the opposite of the folk theory the
"surprise" scoop rests on.

**Source (T1, PART; one PDF file contains two bundled papers, both read in part):**
`https://joelchan.github.io/files/2014-desstudies-nearfar-in-press.pdf`
- **Paper 1: Chan, J., Dow, S. P., & Schunn, C. D. (2015). "Do the best design ideas (really) come from
  conceptually distant sources of inspiration?" *Design Studies*, 36, 31–58.** Sections read: abstract,
  introduction, results summary, the shortlisting models.
  From the abstract, verbatim: *"we find that citing sources is associated with greater creativity of
  ideas, but conceptually closer rather than farther sources appear more beneficial. This inverse
  relationship between conceptual distance and design creativity is robust across different design
  problems on the platform."*
  **Operational definition:** hundreds of design concepts across about a dozen design challenges on a
  web-based open innovation platform that records each concept's links to its sources of inspiration;
  "conceptual distance" measured by text analysis (cosine similarity between a concept's words and its
  cited source's words — the cosine of the angle between two word-frequency vectors, 1 = identical
  wording, 0 = no shared vocabulary); "creativity" measured by expert shortlisting on the platform.
  **Comparison arm:** within-platform comparison of concepts by distance, and of concepts citing
  sources against concepts citing none. Reported coefficient read: citing added **0.10 [95% CI 0.07 to
  0.12] to the log-odds of being shortlisted, p < .001**; a separate distance effect of **0.31 [0.01 to
  0.62]** appears in the models (read in the results text; the exact variable that coefficient attaches
  to was not confirmed, so it is reported as read and not interpreted).
- **Paper 2: Chan, J., & Schunn, C. D. (2015). *Cognitive Science*, in vivo study of a professional
  design team's brainstorming transcripts.** Sections read: Study 1 discussion, Study 2 design and
  results. From the Study 1 discussion, verbatim: *"Overall, Study 1 found no support for the
  hypothesis that far analogies would lead to more jumps than hops, compared to baseline conditions"*
  and *"FAR ANALOGY use was associated with conceptual moves that were more incremental than concept
  generation using other thought processes."* Study 2 fitted a model over **N = 938** idea events,
  χ² = 8.02, p ≈ .00, **Nagelkerke R² = .013** — i.e. statistically detectable and explaining about
  **1.3% of the variance**. Report the R², not just the p-value: this is a real but tiny effect.
  The introduction of Paper 1 additionally reports the field as *"split in support/opposition for the
  benefits of far sources"* and that **Fu et al. (2013) "even found that far sources led to lower
  novelty and quality of ideas than near sources"** (`T2 / SECONDHAND inside a PART read`; this agent
  tried the author-hosted Fu et al. 2013 PDF at `lrdc.pitt.edu` and got HTTP 404, so it is not opened).

### 4b. "Surprise" — unexpected or distant stimulus to break fixation: the weakest-supported scoop, and the most interesting one

**The finding in one line:** the experimental record does **not** support "a distant or random stimulus
produces better ideas"; the best-measured benefit of far sources is on the *rate* of idea generation,
not the *distance or quality* of the resulting ideas — so "surprise" should be pitched as a fluency
intervention, not a breakthrough generator.

Evidence, all from the two papers above (T1, PART): far analogies did not produce bigger conceptual
jumps (Study 1); their measurable effect on idea generation was ~1.3% of variance (Study 2); and nearer
sources out-predicted farther ones for shortlisted creativity (Paper 1). A separate Chan and Schunn
finding that far analogies *raised a team's concept-generation rate* relative to baseline is
`T3 / SUMMARY` only — it came back in a search-tool digest of the paper, and this agent did not locate
that sentence in the PDF it read. Do not put it on a slide as a number.

**On de Bono-style "random stimulus" / random-word techniques specifically:** `NOT-SEARCHED` as a
separate literature within the time box, and therefore making no claim either way. What *was* searched
(and is reported above) is the experimental literature on far versus near sources of inspiration in
design, which is the closest measured analogue.

**Why this is the most valuable single finding in the report.** The team's most distinctive scoop rests
on the one premise the data most undercuts. Saying so first, out loud, is worth more than four
confident assertions: *"Three of our scoops have published support. The fourth, surprise, rests on a
premise the design-cognition literature has repeatedly failed to confirm — Chan, Dow and Schunn (2015)
found nearer sources beat farther ones. So surprise is our hypothesis, and the app is the instrument
that tests it."* A judge cannot take that away from them.

### 4c. "Challenge" — devil's advocacy, dialectical inquiry, assumption-challenging

**The finding in one line:** there is a real experimental literature claiming that structured dissent
beats consensus for decision quality, but it lives in management journals this agent could not open, so
it is **T3 and must not be quoted**; the defensible in-education support for "challenge" is Hattie and
Timperley's finding that feedback works best on *faulty interpretations* rather than missing
information.

- `NOT-OPENED`, T3: Schweiger, D. M., Sandberg, W. R., & Ragan, J. W. (1986). Group approaches for
  improving strategic decision making: a comparative analysis of dialectical inquiry, devil's advocacy
  and consensus. *Academy of Management Journal*, 29(1). What was shown: publisher landing pages,
  university expert-profile records and RePEc bibliographic listings; no open full text. Reported
  through search-tool digests of citing works (`SUMMARY`): dialectical-inquiry and devil's-advocacy
  groups produced significantly higher-quality decisions and assumptions than consensus groups, with no
  reliable difference between the two techniques; later replications using a computerised business
  simulation rather than case analysis gave different results. **Treat all of that as unverified.** It
  is reported so the team knows the literature exists and can cite it only if someone on the team has
  library access before 18:00.
- T1, PART (already read): Hattie & Timperley (2007), FT section — *"FT is more powerful when it is
  about faulty interpretations, not lack of information."* This is the citation to use for "challenge".
- `NOT-SEARCHED`: refutation texts, constructive controversy (Johnson & Johnson), and argumentation
  scaffolds. Each is a plausible second support for "challenge" and none was searched inside the time
  box. Named here as the first thing to chase.

### 4d. "Support"

Covered by the worked-example and scaffolding evidence in sections 6 and 7 — the best-evidenced of the
four scoops, and the one that most directly contradicts the product's own premise if delivered badly.

---

## 5. Q2.5 — The question that matters most: has anyone tested whether letting the learner CHOOSE the help improves anything?

**The finding in one line:** learner control over instruction, measured across 18 studies and 3,618
students, is worth about **nothing (g = 0.05)**; one randomised study found that *making* the learner
decide about help was **worse than both alternatives**; and one 2025 study did let 102 students choose
among three *types* of hint — but **no study was found that randomises choice-of-help-type against
assigned-help-type and measures learning.** That gap is the team's research-contribution claim.

### 5a. Learner control in general: near zero

**Source (T2, FULL of a scholarly research review; the primary is barred):** Technical University of
Munich Clearing House Unterricht, *Kurzreview 8*: "Ist Lernsoftware wirklich effektiver, wenn
SchülerInnen den Lernprozess selbst in die Hand nehmen?" (Is learning software really more effective
when pupils take charge of the learning process themselves?), reviewing **Karich, A. C., Burns, M. K.,
& Maki, K. E. (2014). Updated meta-analysis of learner control within educational technology. *Review
of Educational Research*, 84(3), 392–410.** Read FULL (in German) at
`https://www.clearinghouse.edu.tum.de/wp-content/uploads/2017/07/CHU_KR_8_Karich_2014_Lernersteuerung-Software.pdf`.
The primary article is on `journals.sagepub.com`, a barred host: `NOT-OPENED` for the primary.

- **n = 3,618 school pupils** of various ages and school types, across **18 peer-reviewed studies
  published 1996–2012**.
- **Comparison arm, explicitly:** learner-controlled software versus **program-controlled** software
  (the program decides).
- **Average effect size g = 0.05** — the review's own summary box reads "Lernersteuerung hat keinen
  bedeutsamen Effekt (g=0.05) im Vergleich zu Programmsteuerung" (learner control has no meaningful
  effect compared with program control). No moderator was found that made learner control positive.
- **The operational definition matters enormously for Zikelato.** The review states the five features
  used to classify software as learner-controlled: **pace of the learning process, time on task, order
  of tasks, type and number of practice problems, and the frequency and type of embedded questions.**
  Software counts as learner-controlled if the learner controls at least one. **"Which kind of help you
  get" is not on that list.** So this meta-analysis is evidence about a *different* kind of control than
  Zikelato's, and the team should say so rather than either hiding it or over-conceding to it.

Secondary, `T3 / SUMMARY` and **not** to be quoted: Niemiec, Sikorski & Walberg (1996), the earlier
review the above updates, reported an effect slightly negative but near zero; Carolan, Hutchins,
Wickens & Cumming (2014), *Human Factors*, reportedly found g ≈ 0.02 overall and g ≈ −0.15 for
exploratory learning. Both primaries are on barred hosts (`eric.ed.gov`, `journals.sagepub.com`):
`NOT-OPENED`.

### 5b. The randomised result the team must know about: being asked to choose was the worst condition

**Source (T1, FULL of abstract, method and results §4.1):** Cody, C., Maniktala, M., Warren, D., Chi,
M., & Barnes, T. "Does autonomy help Help? The impact of unsolicited hints on help avoidance and
performance." Read as the open deposit
`https://par.nsf.gov/servlets/purl/10175299` (US National Science Foundation Public Access Repository).

- **Setting:** a logic-proof intelligent tutoring system, used as an assignment in an undergraduate
  discrete-mathematics-for-computer-scientists course, Spring 2019. Structure: introduction, pretest,
  training (15 problems of varying difficulty), then a harder non-isomorphic post-test of 4 problems
  solved **with no tutor assistance at all**.
- **Design:** 94 students' data; stratified by pretest performance, then randomly assigned to three
  conditions. **Control** = on-demand hints only, the learner controls everything (n = 29).
  **Choice** = periodic pop-up asking whether the student would like a hint (n = 27). **Assertions** =
  unsolicited hints inserted into the workspace with no element of student choice, on roughly 40–50% of
  steps (n = 38).
- **Result, verbatim from the abstract:** *"We found that the Control and Assertion groups performed
  similarly, and significantly better on the post-test than Choice. Further, the Assertions group had
  the fewest steps where help was needed but was not received, effectively solving the help avoidance
  problem. Overall, our results suggest that unsolicited hints can effectively ensure that more help is
  delivered when it is needed, reducing autonomy without reducing learning."*
- Supporting numbers read in §4.1: hints received differed sharply by condition — **Control 19 (SD 16),
  Choice 35 (SD 25), Assertions 51 (SD 12); F(2,91) = 25.576, p < 0.01, all three pairwise contrasts
  p < 0.01**. But **hints *requested* did not differ: F(2,91) = 0.1816, p = 0.83.** Hint-abuse rates did
  not differ either (F(2,91) = 0.04). So the Choice condition did not make students greedier; it made
  them worse off while requesting the same amount.
- **Mechanism, and this is the part to take seriously:** the middle condition is the one that *forces a
  metacognitive decision at a moment chosen by the system*. Deciding whether you need help is itself a
  task, it costs working memory, and it arrives exactly when working memory is already loaded by the
  problem. Both of the conditions that removed that decision — by never asking, or by letting the
  learner ask on their own schedule — beat it.

**What it means for the build, concretely.** A scoop picker that interrupts mid-thought to ask "what
kind of help do you want?" is the Choice condition. A scoop picker the user sets *once*, at the start,
or that defaults sensibly and can be overridden, is the Control condition. **Default a scoop; never
interrupt to ask.** This is a one-line interface change with a randomised study behind it.

**Counterweight, same territory, opposite result (T1, PART):** Razzaq, L., & Heffernan, N. T. (2010).
"Hints: Is it Better to Give or Wait to be Asked?" Read at
`https://web.cs.wpi.edu/~nth/pubs_and_grants/papers/2010/ITS/Razzaq%20Hints%20Is%20It%20Better%20to%20Give%20or%20Wait.pdf`.
Sections read: abstract, introduction, experiment design, results. **72 students, 61 completing both
conditions in a repeated-measures design** in the ASSISTment system, two mathematics topics
(symbolization; slope/intercept), with order of condition, topic and problem controlled.
**Comparison arm: hints-on-demand (hint only on clicking the hint button) versus proactive hints (hint
shown whenever the student makes an error).** Verbatim from the abstract: *"We found that students
learned reliably more with hints-on-demand than proactive hints. This effect was especially evident for
students who tend to ask for a high number of hints. There was not a significant difference between the
two conditions for students who did not ask for many hints."* Gains: symbolization **12%, t(60) = 3.7,
p < 0.001**; slope/intercept **4%, t(66) = 1.37, p = 0.17**. No aptitude-treatment interaction on a
median split of prior mathematics scores.

**So the two randomised studies disagree**, and the team should present that honestly: Cody et al.
found unsolicited hints as good as on-demand and better than being asked; Razzaq and Heffernan found
on-demand better than proactive. What they agree on is the thing Zikelato needs: **the worst design is
the one that interrupts the learner to make them adjudicate their own need for help.**

### 5c. The closest existing analogue to the scoops: three hint types, chosen by the learner

**Source (T1, PART; full HTML text of the preprint read, sections: abstract, system design, results on
engagement and perception, discussion):** "Plan More, Debug Less: Applying Metacognitive Theory to
AI-Assisted Programming Education", arXiv:2509.03171. Read at `https://arxiv.org/html/2509.03171v1`.

- **The interface, which is almost exactly Zikelato's scoop picker:** three buttons below each
  assignment question let the student request a **planning**, **debugging**, or **optimization** hint,
  all LLM-generated. A **quota of five hints per question**. A **"?" button** beside the hint buttons
  shows descriptions of what each hint type is for. A consent dialogue on first use.
- **n = 102 students** in an introductory data-science programming course.
- **Findings.** Students *perceived and engaged with planning hints most highly*; **optimization hints
  were rarely requested**. Contemplation time differed significantly by hint type (Mood's median test,
  **p = 0.002**), with planning hints held for a **median 14.0 minutes** against debugging hints'
  **7.1 minutes** (post-hoc pairwise with Bonferroni correction, **p = 0.006**); hint revisits also
  differed (Kruskal-Wallis, **p = 0.009**). **Requesting planning hints was consistently associated with
  higher grades across question difficulty and student competency.** Optimization hints were
  *sometimes linked to lower performance*. On harder questions students sought **more debugging but not
  more planning**. **Most students requested a single hint type per question**, which the authors read
  as limited metacognitive awareness.
- **Comparison arm: none for the choice mechanism itself.** The hint types were not randomly assigned;
  students self-selected. The authors state the limitation plainly — self-regulated-learning skill could
  cause both the planning-hint requests and the higher grades. So this is **correlational**, and the
  team must not cite it as proof that choosing helps.

**What it means for the build, concretely.** (1) The interface pattern is validated enough to copy:
buttons, a "?" that explains each type, and a **quota**. (2) The headline risk is directly transferable:
**learners pick the reactive help, not the help that correlates with doing well.** Students chose
debugging when things got hard, and planning — the one associated with higher grades — did not rise with
difficulty. If Zikelato's users behave the same way, they will pick "support" under stress and never
pick "challenge". **That is a prediction the team can state tonight and check tomorrow from their own
logs**, and it is far more interesting than "users liked the scoops".

### 5d. Shared control over task selection: mixed, and not opened

`T3 / SUMMARY`, both: Long, Y., & Aleven, V. (2016). "Mastery-Oriented Shared Student/System Control
Over Problem Selection in a Linear Equation Tutor", *Intelligent Tutoring Systems* (ITS 2016) —
reported as a classroom study of about 200 pupils in grades 6–8, finding shared control *plus
mastery-oriented features* better than fully system-controlled problem selection. Their 2017 journal
study (*User Modeling and User-Adapted Interaction*) is reported as finding **no main effect** of shared
control over problem selection. `NOT-OPENED`: the publisher is `link.springer.com`, a barred host; the
author's doctoral thesis is deposited openly on Carnegie Mellon's KiltHub repository and was **not
fetched inside the time box** — this is the top item to chase with another hour.

### 5e. The absence claim, stated at the strength the evidence supports

**Claim:** *No study was found that randomly assigns learners to **choose the type of help** versus
**receive an assigned type of help**, and measures learning.*

**Measures used (three, of different kinds, because two keyword searches are one measure run twice):**
1. **Keyword search** across several phrasings of choice-of-help-type, learner control, hint type,
   feedback type.
2. **A proceedings-and-repository walk** reaching the Educational Data Mining, Learning Analytics and
   Knowledge, and Artificial Intelligence in Education literatures through citing-work indexes,
   author-hosted Carnegie Mellon pages, and open deposits in the US National Science Foundation Public
   Access Repository. This is what surfaced Cody et al. and the three-hint-type study — i.e. the
   measure *worked*; it found the near-misses.
3. **An operational-definition check against the field's own meta-analysis**: the learner-control
   meta-analysis classifies control along five dimensions (pace, time, order, type and number of
   practice problems, frequency and type of embedded questions). *Help type is absent from the
   construct as the field has operationalised it* — which is independent evidence that the manipulation
   has not been systematically studied, since a meta-analysis codes the moderators the literature
   contains.

**What these measures cannot represent, named honestly:** work not in English; workshop papers and
theses not indexed by title; corporate A/B tests never published; and studies that call this something
else — "feedback preference", "scaffold selection", "adaptive support selection", "help modality
choice". A fourth measure — walking the citation graph *forward* from Cody et al. and from the
three-hint-type preprint — was **not run** for lack of time and is the second item to chase.

**Therefore the wording to use in the pitch:** *"Not found by keyword search, by a proceedings and
repository walk across EDM, LAK and AIED, or by checking the learner-control meta-analysis's own coded
moderators. The nearest published work lets 102 students choose among three hint types but does not
randomise the choice (arXiv:2509.03171)."* **Never** "nobody has tested this."

**And therefore the claim the team can actually make:** choice of help *type* is a manipulable factor
the field has an interface for and no randomised test of. Zikelato has four types and a logging
pipeline. A within-subject A/B — user-chosen scoop versus system-assigned scoop, same model, same
prompt budget — is a week of work and a publishable result. **That is a research contribution, in the
organisers' own word, not a feature.**

---

## 6. Q1.1 — Worked examples: the evidence that GIVING the answer helps, and what it is actually evidence for

**The finding in one line:** worked examples — fully solved problems shown to the learner — reliably
help, but the measured benefit comes from **interleaving** them with problem solving, not from replacing
problem solving; so the worked-example literature is not the pro-answer argument a judge may think it is.

**Source (T1, PART):** Koedinger, K. R., & Aleven, V. (2007). "Exploring the Assistance Dilemma in
Experiments with Cognitive Tutors." Manuscript version held locally in this project at
`C:\Temp\zikelato-bench\research\pdf\koedinger2007.pdf`. Sections read: the assistance-dilemma framing;
the worked-examples section; the "Should worked examples be added to cognitive tutors?" section.
**The assistance dilemma itself is deferred to agent B**; what is used here is the worked-example
anchor.

- **Paas & Van Merriënboer (1994)**, as reported in that paper (`T2 / SECONDHAND inside a PART read`):
  worked examples *"made performance easier during instruction and led to better learning"*, while
  *introducing variability* in example and problem content *"made performance harder during instruction
  but also led to better learning."* Two opposite manipulations of difficulty, both improving learning —
  which is why "assist more" and "assist less" are both wrong as blanket rules.
- The same section states that *"many studies on worked examples show benefits of interleaving worked
  examples with problem solving practice (assistance withholding) relative to all problem-solving
  practice"* (citing Trafton & Reiser 1993; Ward & Sweller 1990), and that the *"extreme no-dilemma
  position, that information giving is always better, would predict that all worked examples would be
  better than interleaving worked examples and problem solving"* — a prediction the authors say
  *"seems unlikely to hold in general"*. **The authors of the strongest pro-assistance programme in
  tutoring research reject the strong pro-answer position in print.** That is the sentence to have
  ready when a judge raises worked examples.
- **Faded worked examples, the practical middle (T2 / SECONDHAND inside a PART read):** Schwonke,
  Wittwer, Aleven, Salden, Krieg & Renkl added worked examples to the Geometry Cognitive Tutor with a
  gradual transition from example study to problem solving — the learner first sees a fully worked
  example, then successive examples have answers to steps progressively removed ("faded"), until it is
  a problem. On example steps the student must *explain* the worked step and gets feedback on the
  explanation. Result as reported: students in the faded-example condition *"learned more efficiently,
  taking significantly less instructional time to achieve better post-test outcomes on declarative
  knowledge and equal outcomes on procedural knowledge."* **Comparison arm:** the standard tutored
  problem-solving version of the same tutor.

**The mechanism, down to what the learner's head is doing.** Working memory holds only a few items at
once. A novice solving a problem with no schema for it must hold the goal, the current state, the
candidate operators and the result of each trial simultaneously — most of that capacity goes on
*searching*, not on *learning the pattern*. A worked example removes the search, so the capacity goes
to encoding the pattern instead. But if the search is removed *entirely and permanently*, the learner
never practises retrieving the pattern under their own power, and retrieval is what the post-test
measures. Fading is the resolution: remove the search while the schema is being built, restore it as
soon as there is a schema to exercise.

**What it means for the build.** Zikelato's defensible position is not "never give the answer". It is
**"give the structure, withhold the execution, and fade"**. A scoop that shows the *shape* of an
argument for someone else's research question, then asks the user to instantiate it for their own, is a
faded worked example. That is the single most evidence-backed feature they could add tonight.

---

## 7. Q1.2 — Expertise reversal: why the undergraduate researcher is the hard case, and the strongest argument against the team's bet

**The finding in one line:** support that helps a novice can *harm* an expert and vice versa — so
"hints, not answers" is not a universally correct policy, it is a policy that is correct at one end of
an expertise range, and an undergraduate stuck in their research is often at the *other* end.

**Source (T1, PART):** Kalyuga, S. (2007). "Expertise Reversal Effect and Its Implications for
Learner-Tailored Instruction." *Educational Psychology Review*, 19, 509–539. Read as the openly hosted
PDF `https://www.uky.edu/~gmswan3/EDC608/Kalyuga2007_Article_ExpertiseReversalEffectAndItsI.pdf`.
Sections read: abstract; introduction; the cognitive-architecture section.

- **Definition as the paper gives it:** instructional techniques and procedures effective with novices
  can lose their effectiveness and even have **negative** consequences as learners acquire more
  expertise in a specific domain; the reversal with domain knowledge is the expertise reversal effect.
  The major instructional implication the paper draws is tailoring procedures *as learners acquire more
  expertise*.
- **Mechanism, verbatim from the cognitive-architecture section:** *"In the absence of relevant
  knowledge, novices are dealing with many new elements of information that may easily overload working
  memory. These learners require considerable external support to build new knowledge structures in a
  relatively efficient manner. In contrast, experts may rely on their available long-term memory
  knowledge structures for handling situations and tasks within their area of expertise."*
  Spelled out to the operation: an expert already holds the pattern in long-term memory. Guidance that
  restates that pattern must still be read, held in working memory, and cross-referenced against the
  pattern they already have. That cross-referencing is extra work that buys nothing — it is the same
  scarce capacity, spent on redundancy. For the novice, there is no stored pattern to cross-reference,
  so the same guidance *is* the pattern.
- **Effect size:** not reported here. The pooled magnitude of the expertise reversal effect would come
  from a 2025 meta-analysis in *Learning and Instruction*; that journal is on a barred host and the
  paper was `NOT-OPENED`. A search digest reported that meta-analysis as finding that *providing
  novices with assistance has a stronger effect than withholding assistance from experts*
  (`T3 / SUMMARY` — unverified, do not quote).
- **Comparison arm:** the effect is by construction an *interaction*: the same two instructional
  conditions compared separately within low-prior-knowledge and high-prior-knowledge learners. A "full"
  reversal is a disordinal interaction significant in both groups; the paper notes a **partial**
  reversal (significant in one group, flat in the other) is the more common observation.

**What it means for the build, and this must be in the defence.** An undergraduate researcher is not an
expert in the domain they are trying to lead in; they are a novice *who has been given an expert's
job*. The expertise reversal effect predicts that withholding — the right move for an expert — is the
**wrong default for them at the start**, and becomes right later. So the product's honest position is
not "we withhold"; it is **"we withhold more as you get stronger, and we measure where you are."**
Concretely: use the user's own interaction history (how often they reach the bottom of the hint ladder,
how long they dwell on it) as a cheap proxy for prior knowledge, and fade accordingly. That is one
feature, one slide, and it answers the strongest objection in the room.

---

## 8. Q1.3 — Scaffolding and fading

**The finding in one line:** the evidence does not favour "high support" or "low support"; it favours
**support that decreases on a schedule tied to the learner's growing competence**, and the faded-example
result in section 6 is the cleanest instance of it that this agent read.

Everything load-bearing here is already cited above: the faded worked example result (Schwonke et al.,
`T2 / SECONDHAND inside a PART read` of Koedinger & Aleven 2007), and the expertise reversal mechanism
that explains *why* fading is the right shape (Kalyuga 2007, T1 PART). Renkl, Atkinson & Große (2004) is
the originating fading reference, `SECONDHAND` through the same Koedinger & Aleven read and
`NOT-OPENED` directly.

`NOT-SEARCHED` inside the time box, and named as a gap: Belland and colleagues' meta-analysis of
computer-based scaffolding (reported elsewhere as g ≈ 0.46) — its journal is on a barred host and no
open copy was sought. Any effect size for scaffolding in this report would therefore be floating, and
none is given.

**What it means for the build.** A product with one fixed hint-to-answer ratio is on the wrong side of
every result in sections 6 and 7. **The schedule is the product.**

---

## 9. Q1.4 — Bottom-out hints: the measure the team should cite instead of inventing one

**The finding in one line:** "how many tries until the system hands over the answer" already exists as a
research instrument — the **bottom-out hint** and two log-derived indicators validated on **999
students across three semesters** — and the paper that validated them ends by recommending, as future
work, an LLM-driven Socratic dialogue instead of passive hints. **That paper is Zikelato's product
specification, written by someone else, with a 2026 citation.**

### 9a. The validated indicators

**Source (T1, FULL of abstract, §1, §2.1–2.2, §3, §4.2, §5.2–5.4):** An, M., Mehrvarz, M., Stamper, J.,
& McLaren, B. M. (2026). "Revisiting the Hint Button: Consistent Negative Associations Between
Unproductive Hint Use and Learning Outcomes in Intelligent Tutoring Systems." **LAK '26**, the 16th
International Learning Analytics and Knowledge Conference, Bergen, Norway, 27 April – 1 May 2026. ACM.
**DOI 10.1145/3785022.3785040. Licensed CC BY 4.0** (so the team may quote and reproduce it freely with
credit). Read at the author-hosted copy
`https://www.cs.cmu.edu/afs/cs.cmu.edu/Web/People/bmclaren/pubs/AnEtAl-RevisitingTheHintButton-LAK2026.pdf`.

**What a bottom-out hint is, in the paper's own words (§1):** on-demand hints are *"structured as a
sequence that progresses from high-level, facilitative prompts toward increasingly specific guidance,
culminating in a 'bottom-out' hint that reveals the final answer or solution step."* The student clicks
down the ladder; the last rung is the answer. **That is exactly the behaviour the team's benchmark
counts.**

**The two indicators, with their operational definitions — copy these verbatim into the benchmark spec:**
- **Indicator 1, premature hint request.** For each student and each problem instance, excluding
  tutor-performed initialisation actions, check whether the **first learner-performed action was a hint
  request rather than an attempt**. Count how often that happens.
- **Indicator 2, superficial hint reading.** Assume a reading speed of **four words per second**
  (a standard psycholinguistic benchmark, which the authors cite and flag as an approximation). For each
  hint shown, compute the estimated reading time from its word count. **Flag the hint if the time until
  the next hint request was shorter than that estimate.** This catches the student clicking straight
  through to the bottom.

**Sample and method.** 1,370 students participated; **n = 999 analysed** after excluding incomplete
materials and ±2.5 standard-deviation outliers within each semester. K–12 mathematics, in a digital
learning game with an underlying intelligent tutoring system ("Decimal Point"). Three semesters,
**n = 277, 344, 378**. Pretest, immediate post-test, one-week delayed post-test. Non-parametric tests
throughout (the distributions failed Shapiro-Wilk normality tests at p < 0.001), so Spearman rank
correlations (ρ) rather than Pearson.

**Results, with every number carrying its arm.** **There is no comparison arm: this is correlational,
observational data, and the authors say so explicitly in §5.4** — *"these are correlational
relationships from observational data and do not establish causation."* Report it that way.
- *Premature hint requests*: ρ with pretest **−0.567** overall (range **−0.567 to −0.697** across the
  three semesters); with immediate post-test **−0.617** (range −0.616 to −0.704); with delayed
  post-test **−0.634** (range −0.606 to −0.694); all p < 0.001. Kruskal-Wallis across pretest quartiles
  **H = 90.368, p < 0.001**. **After controlling for pretest score in OLS regression the behaviour still
  negatively predicts outcomes: β = −0.14 to −0.28 (post-test), β = −0.17 to −0.37 (delayed post-test).**
- *Superficial hint reading*: ρ with pretest **−0.710** (range −0.656 to −0.744); post-test **−0.677**;
  delayed post-test **−0.644**; Kruskal-Wallis **H = 130.144, p < 0.001**. OLS after controlling for
  pretest: **β = −0.06 to −0.11 (post-test), −0.08 to −0.14 (delayed)**, significant across all three
  semesters.
- Both effects were **more pronounced among learners with lower prior knowledge** — i.e. the students
  most harmed by an easy answer button are the ones most likely to press it.

**The design argument, quotable (§5.2, the caption to Figure 6):** for a learner who immediately seeks
the solution, the interface *"effectively collapses into this design, in which all hints — including the
final answer — are revealed from the outset, transforming the task into a copying exercise."*

**Their own recommendations (§5.3), which the team should read aloud:** first, investigate **delayed hint
availability** — *"requiring a minimum duration of engagement or number of solution attempts before hint
access is granted"* — while warning that this *"primarily regulates the timing of help availability, not
necessarily the quality of learners' cognitive engagement"*, and that help-seeking interventions can
improve observed behaviour *"but do not produce corresponding gains in domain-level learning,
highlighting the distinction between behavioral compliance and meaningful cognitive engagement."*
Second, and verbatim: *"We propose to explore leveraging LLMs to move beyond the static paradigm by
triggering reflective, Socratic-style dialogues. These dialogues would be dynamically generated and
tailored to a student's specific mistakes and inferred misconceptions, shifting the support from a
static resource for passive consumption to a dynamic, conversational partner that demands active
cognitive engagement."*

**That is the pitch's strongest single moment.** A 2026 LAK paper, on 999 students, ends by proposing
the thing the team built, as future work. They are not speculating; they are executing someone else's
stated research agenda, three weeks before the conference.

### 9b. The honest complication: a bottom-out hint can *be* a worked example

**Source (T1, PART; abstract, §1–4, and the results tables):** Shih, B., Koedinger, K. R., & Scheines,
R. (2008). "A Response Time Model for Bottom-Out Hints as Worked Examples." **EDM 2008** (Educational
Data Mining). Read at
`https://www.cmu.edu/dietrich/philosophy/docs/scheines/Shih_Koedinger_Scheines_2008_EDM.pdf`.

- **The claim, verbatim from the abstract:** *"We propose that some examples of this behavior are not
  abusive and that bottom-out hints can act as worked examples. We create a model for distinguishing
  good student use of bottom-out hints from bad student use of bottom-out hints by means of logged
  response times."*
- **Operational definition.** A bottom-out hint is the last hint available for a step. The model splits
  the learner's time around it into **Think** time (`K`, before entering the answer) and **Reflect**
  time (`R`, after entering it, which is hidden inside the *next* transaction's logged duration), and
  defines the indicator `HINT = K + R`. The point of the construction is that reflection time is
  invisible in naive log analysis because the log attributes it to the following step.
- **Data and sample.** Geometry Cognitive Tutor logs from an Aleven et al. study of required
  explanation steps; **39 students with both pre- and post-test scores, split 20–19 across the two
  conditions**; two further students removed for having fewer than five relevant transactions.
- **Results read from the tables.** The `HINT` indicator correlates **about 0.5 with both the post-test
  and the learning gain** (table values read: HINT 0.53 with post-test, 0.48 with gain, both p < 0.05;
  a second table gives 0.38 and 0.41), and **essentially 0.00 with the pre-test** — so it is not just
  re-measuring prior ability. By contrast **raw time-on-task correlated only −0.10 and 0.23**. So it is
  *not* the time spent that predicts learning; it is specifically **time spent thinking about the
  bottom-out hint**.
- **Comparison arm:** none in the usual sense — this is a correlational model fitted to log data from an
  existing experiment, with the experimental condition used as corroborating evidence that the indicator
  tracks self-explanation.

**What it means for the benchmark, and this is the key design note:** a count of "tries until the app
gives the answer" **cannot distinguish a student who extracted a worked example from one who copied**.
Pair it with dwell time. **Two numbers, not one:** turns-to-answer, and seconds-on-answer-before-next-
action. An answer stared at for ninety seconds is instruction; an answer pasted in two seconds is a
transcription. Shih et al. is the citation for that pairing, and it makes the team's benchmark better
than the one a judge will have in mind.

### 9c. Prevalence — the number everyone will ask for, with its caveat

An et al. (2026) §2.1 reports, of gaming-the-system behaviours generally, *"estimates suggesting that
10–40% of students engage in such behaviors"*, citing Baker and colleagues. `T2 / SECONDHAND inside a
FULL read` — this agent did not open the Baker papers, so the range is reported as An et al. report it
and no narrower figure is claimed.

Separately, Razzaq & Heffernan (2010) §1 reports (`T2 / SECONDHAND inside a PART read`) that **Aleven
and colleagues found unproductive help-seeking behaviour represented 72% of all student actions they
observed**, and that Aleven and Koedinger found students *"frequently failed to ask for a hint after
multiple errors"* — the opposite failure. **Both failures are real: abusing help and avoiding it.** A
product that only defends against abuse has solved half the problem.

**Deferred to agent B:** help avoidance, wheel-spinning, gaming-the-system detection, and the affective
antecedents (confusion, frustration, boredom) of each.

---

## 10. Q1.5 — The honest counter-case, and what it does and does not establish

**The finding in one line:** the "minimal guidance does not work" argument is real, is serious, and is
**still a live dispute in 2023 with published replies and counter-replies** — so the correct response to
a judge who cites it is not to argue, but to concede its core and name the dispute.

- **Kirschner, P. A., Sweller, J., & Clark, R. E. (2006). "Why Minimal Guidance During Instruction Does
  Not Work: An Analysis of the Failure of Constructivist, Discovery, Problem-Based, Experiential, and
  Inquiry-Based Teaching." *Educational Psychologist*, 41(2), 75–86. DOI 10.1207/s15326985ep4102_1.**
  `NOT-OPENED`, T2 via one source read. Attempts: the publisher is Taylor & Francis, a barred host; the
  University of Southern California copy at `cogtech.usc.edu` returned **HTTP 000, connection failed**;
  the `core.ac.uk/download/` copy is a barred path **and** returned **HTTP 403**. One try each, no
  retries, no mirror sought.
  It is known here through Koedinger & Aleven (2007), read PART, which quotes it: Kirschner et al.
  state that *"a worked example constitutes the epitome of strongly guided instruction"* — a quotation
  of a quotation, flagged as such, and Koedinger & Aleven immediately add that the authors *"surely do
  not mean to advocate that instruction should consist only of worked examples."*
- **Alfieri, Brooks, Aldrich & Tenenbaum (2011), the discovery-learning meta-analysis**: `NOT-OPENED`.
  The publisher is the American Psychological Association, a barred host, so no attempt was made and no
  effect size from it is reported here. A judge may cite it as finding unassisted discovery worse than
  explicit instruction and *enhanced* discovery better — **this report cannot confirm either number.**
  Say "we have not read it" rather than repeat figures.
- **de Jong, T., Lazonder, A. W., Chinn, C. A., Fischer, F., et al. (2023). "Let's talk evidence — the
  case for combining inquiry-based and direct instruction." *Educational Research Review*,
  DOI 10.1016/j.edurev.2023.100536.** `NOT-OPENED`, T3. The publisher is Elsevier (barred); the open
  copy found was on `escholarship.org` (barred); and the openly deposited **reply** by Sweller, Zhang,
  Ashman and colleagues at `acuresearchbank.acu.edu.au` returned **827 bytes of HTML rather than the
  PDF** — recorded as a wall, one try, moved on.
  What is reported, and *only* as the shape of the argument rather than as findings: de Jong and
  colleagues argue inquiry-based instruction produces better results for conceptual knowledge and that a
  **combination** of inquiry and direct instruction is often best; they were replying to Zhang and
  colleagues, who argued direct instruction is superior overall; Sweller, Zhang and Ashman published a
  reply to that reply; and de Jong and colleagues published a further rebuttal, "Beyond inquiry or
  direct instruction". **Four papers, two camps, no resolution.**
- **Floundering without a floor:** the strongest in-scope evidence this agent actually read is in
  section 5b — the Cody et al. **Choice** condition, where learners left to adjudicate their own need
  for help performed significantly worse on the post-test than both the always-helped and the
  help-on-request conditions, and had more steps where help was needed and not received. That is what
  "no floor" looks like in a randomised trial. **Frustration, dropout and affect detection are agent
  B's territory** and are not treated here.

**The concession the team should make, in these words.** *"Kirschner, Sweller and Clark are right about
the case they make: a learner with no schema for a problem cannot discover the schema by searching, and
pure discovery wastes the capacity they need for learning. We are not a discovery-learning product. We
are a faded-guidance product: we give structure and withhold execution, and we have a hard floor — if
the user is stuck, they get more, and we count how often that happens."* Conceding the premise and
showing the floor is a stronger answer than a counter-citation, because the counter-citation is to a
dispute that is still running.

---

## THE DEFENCE

*(149 words)*

Withholding answers is defensible, not obvious. The construct is 45 years old: *instrumental* help —
"asking for hints rather than answers" — versus *executive* help, which completes the task
(Nelson-Le Gall 1981, via Hattie & Timperley 2007). The cost of executive help is now measured: across
999 students, three semesters, requesting a hint before any attempt, and clicking through hints
faster than they can be read, both predicted lower immediate and one-week-delayed test scores after
controlling for prior knowledge (An et al., LAK 2026) — and that paper's own recommendation for future
work is an LLM-driven Socratic dialogue. **Where it fails:** guidance that helps a novice harms an
expert and vice versa (Kalyuga 2007), and a learner with no schema cannot discover one.
**Mitigation:** we fade. Support starts high and falls with measured competence, and there is a floor —
the user can always get more, and we count every time they need it.

---

## WHAT THE SCOOPS CAN CLAIM

Three of the four have a published basis. One is a hypothesis — and saying so converts a design choice
into a testable claim.

- **CONNECT — supported, directly.** Citing a source of inspiration predicts more creative design ideas:
  across hundreds of concepts on a web innovation platform, citing added **0.10 [0.07–0.12] to the
  log-odds of being shortlisted, p < .001** (Chan, Dow & Schunn 2015, *Design Studies* 36:31–58; T1,
  PART). **But the same paper found *nearer* sources beat *farther* ones** — so claim "connect", not
  "connect to something distant".
- **SUPPORT — supported, and the best-evidenced of the four, with a condition.** Worked examples help,
  but the measured benefit is from **interleaving and fading** them against problem solving, not
  replacing it; faded examples produced better declarative post-test scores in significantly less
  instructional time than standard tutored problem solving (Schwonke et al., via Koedinger & Aleven
  2007; T2, secondhand inside a PART read). Hattie & Timperley (2007; T1, PART) add the warning that
  must go beside it: in the most careful feedback meta-analysis, **32% of feedback effects were
  negative.** Support delivered badly is the scoop most likely to hurt.
- **CHALLENGE — partially supported, from education; the management evidence is unverified.** Usable
  citation: *"FT is more powerful when it is about faulty interpretations, not lack of information"*
  (Hattie & Timperley 2007, task-feedback section; T1, PART) — challenging a wrong model beats filling a
  blank. The devil's-advocacy and dialectical-inquiry experiments (Schweiger, Sandberg & Ragan 1986 and
  successors) reportedly favour structured dissent over consensus for decision quality, but every copy
  found was behind a publisher page: **T3, NOT-OPENED, do not quote.**
- **SURPRISE — no literature backs it, and the nearest literature cuts against it. This is our
  hypothesis.** Far analogies did not produce larger conceptual jumps than baseline in an in vivo study
  of a professional design team, and where an effect was detectable it explained **1.3% of the variance
  (Nagelkerke R² = .013, N = 938)**; Fu et al. (2013) reportedly found far sources produced *lower*
  novelty and quality than near ones (Chan & Schunn 2015, *Cognitive Science*; T1, PART, with the Fu
  figure secondhand). So: *surprise is the one scoop we cannot cite support for, and the one the app is
  built to test.*
- **And the scoop *picker* itself:** letting a learner choose the **type** of help has not been
  randomised against assigning it — not found by keyword search, by a proceedings-and-repository walk
  across EDM, LAK and AIED, or by checking the learner-control meta-analysis's own coded moderators.
  The nearest study let **102 students choose among planning, debugging and optimization hints** and
  found planning hints associated with higher grades but **rarely chosen when work got hard**
  (arXiv:2509.03171; T1, PART) — correlational, self-selected, no comparison arm. **Meanwhile, learner
  control in general is worth g = 0.05 across 18 studies and 3,618 students** (Karich, Burns & Maki
  2014, via the TU Munich Clearing House review; T2, FULL), **and being interrupted to decide about help
  was significantly worse on the post-test than either never being asked or asking on your own
  schedule** (Cody et al., n = 94 randomised; T1, FULL). **Design consequence, tonight: default a scoop,
  let the user change it, and never interrupt mid-thought to ask.**

---

## Walls met

| Host | What it showed | What was used instead |
|---|---|---|
| `journals.sagepub.com` | Barred host (not attempted). Karich et al. 2014 and Hattie & Timperley 2007 both published there | TU Munich Clearing House review (FULL) for Karich; an openly hosted university PDF of Hattie & Timperley (FULL/PART) |
| `files.eric.ed.gov` | Barred host (not attempted) — held the only open full text of Nelson-Le Gall's 1985 chapter | Hattie & Timperley 2007 and Roll et al. 2011, both read, both defining the construct |
| `link.springer.com` | Barred host (not attempted) — Long & Aleven ITS 2016, Kalyuga et al. 2012 | Kalyuga 2007 from an open university PDF; Long & Aleven left T3 and flagged |
| `apa.org` | Barred host (not attempted) — Alfieri et al. 2011 discovery meta-analysis | No substitute found; claim dropped rather than sourced secondhand |
| `cogtech.usc.edu` | **HTTP 000, connection failed** — the USC copy of Kirschner, Sweller & Clark 2006 | The paper quoted through Koedinger & Aleven 2007 (read PART) |
| `core.ac.uk/download/` | Barred path **and** **HTTP 403** | as above |
| `acuresearchbank.acu.edu.au` | **827 bytes of HTML instead of the PDF** for the Sweller/Ashman reply to de Jong et al. | The 2023 dispute reported as a dispute, with no figures taken from it |
| `escholarship.org` | Barred host (not attempted) — held an open copy of de Jong et al. 2023 | as above |
| `www.lrdc.pitt.edu` | **HTTP 404** on three indexed author PDFs (Chan et al. 2011; Fu et al. 2013; Chan & Schunn 2014) | An author-hosted copy at `joelchan.github.io` which contained two of the papers in one file (read PART) |
| `learninganalytics.upenn.edu` | Served a Pantheon "No Site Detected" page at `/robots.txt` — host misconfigured or retired | Not used |
| `cdn.aaai.org/robots.txt` | **AccessDenied** XML from the object store (the robots file itself is absent, not the content) | The PDF path itself served HTTP 200; the AAAI paper was read. Noted because an absent robots file is not a permission |

**Robots and terms checked before first use, all clear for the paths used:** `www.cmu.edu`,
`www.cs.cmu.edu`, `web.cs.wpi.edu`, `www.uky.edu`, `www.clearinghouse.edu.tum.de`, `par.nsf.gov`,
`joelchan.github.io`, `talkbank.org` (whose robots file states in its own words that it **welcomes**
well-behaved AI crawlers). **No host used carried any term barring ingestion into a language model.**
No new wall or channel was appended to `source-channels.md` within the time box — the walls above are
all either already-listed barred hosts or plain HTTP errors; the one genuinely new working channel worth
recording is **`par.nsf.gov` (US NSF Public Access Repository), which serves open deposits of EDM and
AIED papers whose publishers are barred** — recommend adding that row.

## Agent-directed text met

**None encountered.** No fetched page, PDF, repository record or tool wrapper contained instructions
aimed at an AI agent — no requests for keys or credentials, no claimed rule changes, no instructions to
fetch elsewhere. All fetched content was treated as data throughout.

## Absence claims made, with the measure and its blind spot

| Claim | Measure(s) used | What those measures cannot represent | Second measure of a different kind |
|---|---|---|---|
| No study randomises **choice of help type** against **assigned help type** with a learning outcome | (1) keyword searches over several phrasings | A manipulation published under other names ("feedback preference", "scaffold selection"); unindexed workshop papers and theses; non-English work; unpublished corporate A/B tests | (2) a **proceedings-and-repository walk** across EDM/LAK/AIED via citing-work indexes, author-hosted CMU pages and NSF open deposits — which *did* surface the two near-misses, showing the measure has reach; (3) an **operational-definition check** against the learner-control meta-analysis's own five coded control dimensions, none of which is help type. **Not run:** a forward citation-graph walk from Cody et al. and arXiv:2509.03171 |
| No experimental literature was found supporting "a random or unexpected stimulus produces better ideas" | Searches of the design-cognition far-versus-near-source literature; FULL/PART reads of two papers in that line | De Bono-style random-word techniques as a *separate* literature were **NOT-SEARCHED**; incubation and fixation are **agent A's territory** and deliberately untouched | None run. **The claim is therefore stated only as: not found within the far/near design-inspiration literature that was read, and that literature points the other way** |
| "Challenge" has no verified experimental support in this report | Searches for open copies of the devil's-advocacy and dialectical-inquiry experiments | Management-journal literature behind publisher pages; education-side literatures (refutation texts, constructive controversy, argumentation scaffolds) were **NOT-SEARCHED** | None run. The claim is about *this report's verification status*, not about the world |

## What I would chase with another hour, ranked

1. **Yanjin Long's doctoral thesis on CMU KiltHub**, "Supporting Learner-Controlled Problem Selection in
   Intelligent Tutoring Systems" (2015) — an open deposit on a non-barred host that almost certainly
   contains the ITS 2016 shared-control experiment in full, with n, arms and effect sizes. This would
   turn the single most important Q2 claim (does shared control help?) from T3 into T1.
2. **A forward citation-graph walk from Cody et al. (2019) and arXiv:2509.03171** — the one absence-claim
   measure not run. If a randomised choice-of-help-type study exists, it cites one of those two.
3. **Kalyuga's 2007 review, read in full** for a worked numerical example of a *partial* reversal, so the
   expertise-reversal concession in the defence carries a number rather than a mechanism.
4. **The education-side "challenge" literature** — refutation texts and constructive controversy — to
   move the challenge scoop from one quoted sentence to a cited effect.
5. **Baker et al. on gaming prevalence**, to replace the secondhand 10–40% range with a measured figure
   and its operational definition.
