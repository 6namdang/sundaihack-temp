# The judges' map, and the pitch spine

Written 2026-12-12 ~17:10 UTC by the `deep-briefs` session, for the Zikelato team's pitch today.
**Everything asserted here about the event comes from the organisers' own event page**, read FULL from
`(local) event-briefs\sundai-ai-education-2026-12-12\fetched\sundai\event.txt` (saved 2026-12-08
14:53 UTC). Where a claim comes from our team lead instead, it says so. Nothing here is from memory.

**Read time: about 8 minutes.** Class: `bite`.

---

## 0. The clock

**The event is today, Saturday 12 December 2026, 09:00–18:00 ET, at Harvard iLabs.** It ends at
23:00 UTC. The page's visible text and its add-to-calendar parameter
(`dates=20261212T140000Z/20261212T230000Z`) agree, so this is not a transcription slip.

Plan backwards from 18:00 ET, not forwards from now.

---

## 1. The one sentence that should reshape the pitch

The event page lists what teams may deliver. Verbatim, all four:

> - Working prototypes and EdTech tools
> - Experiments and benchmarks
> - Evaluation frameworks
> - Open-source models and components

and then, verbatim: **"Not every contribution needs to become a product."**

our team lead's own task is an **unstuckness benchmark**. A teammate's is an **evaluation framework**. Another's
is **groundedness**, which is an evaluation framework too. Those are not the booby prize for a team
whose app is "GPT 6.2 Astra in a harness" — **they are two of the four things the organisers asked
for, in the organisers' own words.**

So the pitch must not open by apologising for a thin prototype. The strongest honest framing available
to this team is:

> *Most teams here will bring you a tool. We brought you a tool **and the measuring instrument that
> tells you whether it works** — because the thing this field is short of is not tools, it is evidence.*

That framing is not a rhetorical trick. It is the organisers' own framing question, verbatim from the
page: *"How can we translate research in AI and education into practical applications that can be
tested and improved with the people who will use them?"* The words **tested and improved** are theirs.
A benchmark is the direct answer to the question as asked.

**Why this matters mechanically, not just rhetorically.** A judge scoring twenty projects in an
afternoon has one scarce resource: a reason to believe a claim. Every team will claim their tool
helps. A team that hands over a labelled gold set, a judge, and a confusion matrix has converted an
unfalsifiable claim into a falsifiable one. That is the only move in the room that changes what a
judge *can know*, and it is why the same move wins grant panels, not just hackathons.

---

## 2. The criteria, and the sentence you must be able to say for each

**A caution first.** The public event page names **three unweighted** criteria: *"Projects will be
recognized for their technical innovation, research contribution, and potential educational impact."*
The **five weighted** criteria below are **our team lead's**, from something he saw that is not on the public
page (a slide, a venue briefing, or the sign-in-walled Ideas tab, which was a wall and was not
passed). Use them — he is in the room and the page is four days stale — but do not cite the page for
them, and if the weights differ on the day, the mapping below still holds because the substance
overlaps.

| # | Criterion (our team lead's wording and weight) | What the judge is actually asking | The sentence you must be able to say |
|---|---|---|---|
| 1 | **Innovation & Educational Impact — 25%** | Is this a new application of AI to a real educational problem, and would it matter if it worked? | "Hint-not-answer tutoring exists for school maths. **Nobody has built it for an undergraduate researcher hitting a wall**, and nobody has a measure of whether it worked. We built both." |
| 2 | **Technical Execution — 20%** | Does the thing run, and is the build sound? | "The app runs; here it is. Behind it: a six-cell labelled gold set, an LLM judge that returns a label with the rubric evidence quoted, and a confusion matrix against the gold set." |
| 3 | **Research & Evaluation — 20%** | Is this grounded in prior work, and did you measure anything? | "Our rubric is not invented. It is seeded from the measurement literature on impasse, wheel-spinning and help-seeking, cited, and we say which parts we adopted and which do not transfer to a chat log." |
| 4 | **Potential for Further Development & Adoption — 25%** | Could this leave the room and survive? | "The benchmark is the adoption path. Any lab or vendor building a research-support tool can run it against their own system. We are handing you an instrument, not a dependency." |
| 5 | **Responsible AI — 10%** | Privacy, safety, fairness, risks in an educational setting. | "Hints-not-answers *is* the safety design. And we have a teammate on alignment and privacy, plus a groundedness benchmark so a hint cannot cite a paper that does not say that." |

### The two criteria worth the most are the two teams usually waste
Criteria 1 and 4 are **25% each — half the total score** — and they are the two that need no code.
They need a claim about the world and a claim about the future, both of which can be made true in the
last hour by writing them down properly. Technical Execution is 20%, and no amount of extra polish in
the final hour moves it as much as fixing a missing adoption story.

### Criterion 4 has a named route, so use its name
The page says, verbatim, that selected projects **"will be introduced to a state representative"** and
receive advisory support from the **EVAL (Evidence-Based AI in Learning) Industry Collaborative**,
which is hosted at Boston University's AI and Education Initiative and which the page describes as
*"Focused on evaluating AI tools to determine what works in education, for whom, and under what
conditions"*.

**Read that description again, because it is almost a job advertisement for this team's work.** The
body that decides which projects continue is a body whose stated purpose is *evaluating AI tools to
determine what works*. A benchmark is the artefact they are built to use. Say so explicitly:

> *"We built the kind of thing EVAL exists to run. Point it at Zikelato, point it at anyone else's
> research-support tool, and you get a comparable number."*

Naming the collaborator back to the room is not flattery; it shows you read the brief, which most
teams will not have.

---

## 2a. What the evidence actually supports about hints — corrected 18:05 UTC

**This section replaces a stronger claim I made earlier today.** A full-text read arrived after the
first draft and narrowed it. The narrow version is still a good story, and it is one a judge cannot
knock down.

**NOT shown: that withholding answers teaches more than working alone.** Every study that includes an
unassisted follow-up test fails to show it.
- **Bastani et al. 2025** (*Proceedings of the National Academy of Sciences*; read ABSTRACT only —
  pnas.org is a barred host for us, and a published correction exists that we could not read, so do
  not over-lean on it): the hint-shaped tutor finished **level with the control** on the closed-book
  exam (−0.004). The authors' own words: *"we still do not observe a positive effect."*
- **Kumar et al. 2025**: the guidance arm was **worse than no AI at all** in both experiments
  (convergent task **−10.6 points, 95% CI −18.6 to −2.7, p = 0.005**; divergent p = 0.009), while the
  answer-giving arm merely equalled the control.

**Shown, and enough to build on:**
1. **Withholding removes a real harm.** Unrestricted answer-giving left students **17% worse** than
   students who never had the tool once it was taken away; hint-shaping largely removed that damage
   (Bastani). So the claim is *protective*, not *additive*.
2. **Asking questions improves the work and keeps it the student's.** Maier et al. 2025, N = 486,
   replicated at N = 640, read FULL: question-mode beat a no-AI control on idea quality (**d = 0.36**,
   replication 0.49), and against having the model rewrite the idea it preserved **diversity**
   (d = 0.76) and the student's **sense of ownership** (d = 0.57, replication 0.49). For a research
   student, ownership is not a soft outcome — it is their thesis.
   **Caveat to state if asked:** Maier measured the idea produced *with* the tool. There is no
   unassisted follow-up, so this is evidence of a better product with ownership preserved, not of
   learning.

### The distinction that should change a prompt before it changes a slide
In Maier, the arm closest to *giving hints* was **suggestion-mode** (the model offers tips):
**d = 0.13, not significant.** The arm that worked was **question-mode**.

**So the supported line is "we ask questions", not "we give hints."** If connect / support / surprise
/ challenge are implemented as tips rather than questions, the evidence base does not cover them —
and that is a prompt-level fix available in minutes. Question-mode also cost more effort (cognitive
load **60.0** versus 40.9 for rewrite), so if a judge says the tool feels like hard work: that is the
mechanism, and it is the point.

### The sentence to say
> *"Unrestricted answers measurably harm learners once the tool is taken away. Asking questions
> instead protects against that and keeps the idea the student's own. Whether it teaches more than
> working alone is not established — which is exactly why we built a benchmark."*

That last clause converts the weakest part of the evidence into the reason the project exists. It is
also true, which is why it will survive follow-up questions.

### One hard legal line, not a preference
Under the **EU AI Act**, **emotion recognition in education institutions falls in the prohibited
tier**. So "we do no affect or emotion detection" is a legal boundary, not a design taste — and it
converges with an independent finding from the insight literature that tone is an unreliable signal
anyway (false insights are real: pleasure, suddenness and certainty predict the "Aha!" feeling for
*wrong* answers too). Keep every emotion signal out of the rubric, and say on the Responsible AI slide
that you did it deliberately and for both reasons.

*(Caveat the Responsible AI unit insists on: the Act's own Annex III text was not readable from here —
all three official hosts are barred — so that classification is our reasoned reading of the European
Commission's own description, not a legal conclusion. Say "our reading" on stage.)*

---

## 3. The pitch spine — who, why, how, what

our team lead's house order (from his own deck rules): **who, why, how, what, each told against its
alternatives.** Weight it for the audience. The primary audience here is **a judge who has eight
minutes and will see twenty projects**, so the weighting is: *why* and *what we measured* heavy,
*how* light but concrete.

Slots marked `[FILL]` need the team's real numbers. Do not ship a slide with a placeholder visible.

**S1 — The wall.** One real moment of being stuck, told as a story, from a real researcher's day.
Not "students struggle with research" but a specific wall: the experiment that will not replicate and
the week lost before anyone asks the right question. `[FILL: one true example from a team member]`

**S2 — Why this and not a chatbot.** The alternatives, named and dismissed with a reason: a
general-purpose assistant hands over an answer and ends the thinking; a search tool finds papers but
does not tell you your question is the wrong one; a human advisor is the right answer and is
unavailable at 2 a.m. **Zikelato's premise — hints, not answers — is a bet that the help that works is
the help that leaves the work with the learner.** Say that the bet is contestable, because it is.

**S3 — The thing itself.** The app, live, one conversation, one scoop. Show the **connect / support /
surprise / challenge** choice as the interesting design decision it is: the user picks *what kind of
help they want*, which is an unusual and defensible move, because it makes the help-type an
experimental variable rather than a hidden model behaviour. `[FILL: screenshot or 20-second recording]`

**S4 — The measurement, which is the real contribution.** The six cells
(easy/medium/hard × stuck/unstuck), the gold set, the judge, the confusion matrix.
`[FILL: n traces, the agreement number, the matrix figure]`

**S5 — What the literature gave us and what it could not.** One slide. The honest version wins here:
name the constructs adopted, and name the measures that do **not** transfer to a free-form research
chat. `[FILL from ./research\unstuckness-literature.md when it lands]`

**S6 — Responsible AI in one slide.** Hints-not-answers as safety; the alignment and privacy
benchmark; groundedness so hints cite real sources; and what we did **not** do (no student data, no
claims about real pupils). `[FILL: the alignment teammate's one number]`

**S7 — What continues on Monday.** The benchmark as a public instrument; the EVAL and state-representative
route named; what a collaborator would have to do to run it. One concrete ask.

---

## 4. The four objections a judge will raise, and the answers

Rehearse these aloud. An objection answered in one sentence reads as command of the work; the same
objection answered in four reads as a wound.

**1. "You wrote the gold examples yourselves, and you are grading with the same kind of model that
wrote them. That is circular."**
This is the strongest objection and it is correct. **Concede it fast and precisely, then bound it:**
"Yes. Eighteen self-written traces are a smoke test, not a validation — we say so in the write-up.
What they establish is that the rubric is *applicable*: a judge can read a conversation and return a
label with evidence quoted. What they cannot establish is that the labels are *right*. The fix is the
team's real traces, labelled blind by two people, and a second model as judge so we can report
agreement rather than assert it." A judge who hears a team name its own confound stops hunting for it.

**2. "Is 'stuck' even a real thing, or did you invent a construct?"**
Answer with the literature, not with conviction. There are decades of measurement here — impasse in
problem solving, fixation in design, wheel-spinning in tutoring systems, help-avoidance, productive
failure. Our file names them with their operational definitions. **The honest addition:** most of
those measures were built for a task with a known right answer and repeated attempts, and a research
conversation has neither, so we adapted rather than adopted — and we say which is which.

**3. "Your difficulty axis looks made up."**
Probably true, and worth saying so before they do. The defensible version is not "easy/medium/hard"
as a vibe but **a named taxonomy of what is missing**: a *fact* (the student needs a piece of
information), a *method* (they need a procedure they do not have), or a *framing* (their question is
the wrong question). That ordering is principled — it maps onto genuinely different repair operations,
and the third is the one no search engine can fix. If the gold set is organised that way, difficulty
is a claim about the wall, not a guess about the person. `[CONFIRM: the rubric uses this axis]`

**4. "Undergraduate researchers are not K-12. Your project is off-track."**
Do not pretend otherwise; the three focus areas are K-12 students, educators, and school operations.
Two honest answers, and the second is better:
- The instrument is track-agnostic: an unstuckness benchmark measures a tutoring behaviour, and that
  behaviour is the same one the K-12 track wants (guide, do not tell).
- **The stronger one:** the organisers' stated goal is *"to help researchers apply and expand their
  work"*. This event is explicitly about research translation, and a tool for researchers who are
  stuck sits inside that goal, not outside it. Quote their sentence back.

---

## 5. The one unforced error to avoid

The deployed public page at `app.zikelato.com` presents a **creative makerspace** — its own visible
text is *"Bring an idea, choose a cup and flavors, and develop it one spoonful at a time with
questions and small making activities"* — and **never mentions research, researchers, or being
stuck.** (Read 2026-12-12; robots allows all, no AI bar; public landing view only, the `Sign in` wall
was not passed.)

A judge who opens the link during or after the pitch sees gelato, not research unslumping. **Fifteen
minutes of landing-page copy that states the premise in one line is probably the highest-value
non-technical change available today** — it costs nothing and it closes the gap between what you say
and what they see. The gelato metaphor is good and should stay; it just needs the premise beside it.

---

## 6. What this file is not

It is not the report, and it is not sourced research. It is a map of the judging surface, built from
one primary page plus our team lead's own words, written so the team can aim the last hours. The substantive
literature lands separately at
`./research\unstuckness-literature.md`.

**Text aimed at an AI agent, encountered while gathering this:** none.
