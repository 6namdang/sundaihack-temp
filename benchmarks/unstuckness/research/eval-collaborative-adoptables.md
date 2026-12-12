# EVAL's published standards → what the unstuckness benchmark can adopt today
Written 2026-12-12 for the Applied AI in Education Hackathon (Sundai Boston / Harvard iLabs, demo 18:00 ET).
Companion file: `collaborators-and-adoption.md` (who is in the room, the state route, the ESSA tiers in full).

## THE FIVE LINES (act on these; the rest is evidence)
1. **EVAL has a published framework and it is the federal one**: "All evaluations are conducted using
   rigorous Institute of Education Sciences standards. We assess evidence on three tiers— strong, moderate,
   and promising —with a focus on whether AI tools provide additive gains beyond traditional instruction."
   → Put a tier label on our claim. Ours is **Tier 4, "demonstrates a rationale"**, with a costed route to Tier 3.
2. **Their comparison arm is "traditional instruction", never nothing.** → Every number we report names its
   comparison arm in the same sentence, or says "no comparison arm — this is a reliability measure".
3. **Their whole question is "for whom, and under what conditions".** → Report the benchmark **by subgroup
   and by condition**, never as a single average, and state the conditions under which the result holds.
4. **Their rubric names Theory of Change second, before anything technical.** → One slide: feature → what
   the researcher does differently → what changes → the measure. Written before the numbers.
5. **Their rubric scores Ethical and Compliance Preparedness and Research Readiness.** → Say out loud what
   data we used, that no student or personal data touched it, and name the one artefact (a frozen test set +
   a pre-registered measure) that would let an outside team re-run us without our help.

---

## 1. Put an evidence tier on the claim, using EVAL's own three (plus the fourth below them)

**What EVAL says**, verbatim, under the heading "Research Framework":
> "All evaluations are conducted using rigorous **Institute of Education Sciences standards**. We assess
> evidence on three tiers— **strong, moderate, and promising** —with a focus on whether AI tools provide
> **additive gains beyond traditional instruction**. This ensures that technology represents a genuine
> improvement in learning outcomes, not just a substitution for existing practice."

- Citation: *Our Approach*, Evidence-Based AI in Learning (EVAL) Industry Collaborative, Boston University
  Hariri Institute for Computing. https://www.bu.edu/hic/eval-our-approach/
- **READ-METHOD: FULL** (whole page, fetched 2026-12-12 by plain HTTP and converted to text locally — not
  through a summarising tool). **TIER: T1 primary** (the organisation's own page).

**What it changes in our benchmark, today.** Add one line to the results slide and the README:
*"Evidence tier claimed: Tier 4 — demonstrates a rationale (34 CFR 77.1). Route to Tier 3 (promising):
one pre-registered study of N conversations with statistical control for selection into the stuck label."*
Tier 4 is a real legal tier, not a consolation prize: it means the logic model is informed by research
findings that make the effect plausible, and it is the tier that makes a project eligible for
evidence-requiring grant programmes. Claiming it correctly is worth more in this room than claiming
something we cannot defend. Full definitions of all four tiers, with the primary regulation, are in
`collaborators-and-adoption.md` §4.1. The short form:
- **Tier 1 strong** = well-run randomised experiment, multiple sites, 350+ people, positive and significant.
- **Tier 2 moderate** = same but quasi-experimental (matched, not randomised) or weaker setting overlap.
- **Tier 3 promising** = one study, possibly correlational, with statistical controls for selection bias.
- **Tier 4 demonstrates a rationale** = a logic model informed by research, plus a plan to measure it.

## 2. Name the comparison arm in every sentence that carries a number

**What EVAL says**: the phrase is "additive gains **beyond traditional instruction**" (same page, same
heading, FULL, T1, URL above). The control condition is business-as-usual, not an empty baseline. EVAL also
states on its landing page that impact "depends on the instructional mechanisms a product engages, the
learners it serves, and how it is implemented in real-world educational settings" — i.e. an average against
nothing is not an answer.
- Citation: *Bridging the Critical Evidence Gap in Educational AI* (EVAL landing page).
  https://www.bu.edu/hic/centers-and-initiatives-2/ai-and-education-initiative/evidence-based-ai-in-learning-eval-industry-collaborative/
  — **FULL**, **T1**.

**What it changes.** Our benchmark's own baseline must be the thing a researcher would otherwise have: not
a random labeller, but **the obvious cheap alternative** — e.g. a keyword/heuristic detector of stuckness, a
single-prompt zero-shot judgement, or the human-rater agreement ceiling. Report the headline as
`X vs <named alternative>, n=…`, and where there is no comparison, write **"no comparison arm"** in the
visible text. Cost: one extra baseline run and a sentence. This is the single cheapest credibility win on
the list, and the one most teams will skip.

## 3. Report by subgroup and by condition, not as one average

**What EVAL says**, verbatim from *Our Approach* (FULL, T1): "We measure not only whether tools work, but
also **for whom they work best, and under what conditions**", and EVAL "examines how AI tools support
learning, which instructional mechanisms drive outcomes, for whom they are most effective, and under what
conditions." Its Phase One criterion **Equity and Access** reads: "Potential to improve outcomes for diverse
learners, including students with or at risk for literacy difficulties", and the Phase Two criterion
**Differentiation and Accessibility** reads: "Commitment to inclusive, adaptive design that supports diverse
learners and instructional contexts".
- Citation: *Official Rules: The 2026 The Collaborative AI in Literacy EdTech Challenge*, Trustees of Boston
  University through its EVAL Collaborative, 7 pages, linked from EVAL's competition page.
  https://drive.google.com/file/d/1ylDUBPMdZIz7KVwheXLKU4rfBTcvK70X/view?usp=sharing
  — **READ-METHOD: FULL** (all 7 pages, downloaded and extracted with `pdftotext -layout`).
  **TIER: T1 primary** (the sponsor's own governing rules). Same criteria also appear on
  https://www.bu.edu/hic/centers-initiatives-labs/eval-competition/ — **FULL**, **T1**.
- EVAL's own worked example of what subgroup reporting means, from BU's announcement of its first winner:
  the study design includes "Subgroup and equity-focused evaluation, including effects for **English
  learners and students with disabilities**".
  https://www.bu.edu/hic/2026/03/03/boston-universitys-eval-collaborative-names-amira-learning-winner-of-inaugural-eval-edtech-evaluation-challenge-advancing-evidence-based-literacy-reform-in-massachusetts/
  — **FULL**, **T1**.

**What it changes.** Break the results table by whatever strata we actually have, and show the spread, not
the mean: by **domain of the conversation** (wet-lab vs computational vs theory), by **conversation length**,
by **who was stuck** (the human vs the model vs the pair), by **language or register**, and by **whether the
stuckness is explicit** ("I'm stuck") **or implicit** (looping, hedging, repeated re-derivation). One extra
`groupby` and one extra table. Then write the sentence EVAL's question demands:
*"Works for <stratum>; does not yet work for <stratum>; untested on <stratum>."*

## 4. Write the theory of change before the numbers, and put it on the slide

**What EVAL says**: it is criterion 2 of 6 in Phase One and criterion 2 of 11 in Phase Two, ahead of every
technical criterion, verbatim: "**Theory of Change**: A well-specified instructional model linking product
features to learner experiences and expected outcomes." Related, criterion 3: "**Pedagogical Quality**:
Alignment with evidence from literacy and learning science and a clear rationale for the instructional
decisions the product makes." And criterion 4 of Phase Two: "**Learning Engineering**: Integration of data
collection, analytics, and continuous improvement processes to strengthen product effectiveness over time."
- Citation: *Official Rules* PDF (above) — **FULL**, **T1**; and EVAL competition page — **FULL**, **T1**.

**What it changes.** One diagram, four boxes, three arrows:
`benchmark labels a conversation stuck → the researcher (or the agent) is told and changes move →
the unstuck move happens sooner → the measured outcome (time-to-resolution, or correct-answer rate) moves`.
Then, under it, the two citations that make the middle arrow plausible. This is also exactly what Tier 4
("demonstrates a rationale… informed by research or evaluation findings") requires, so items 1 and 4 are the
same work done once.

## 5. Pre-specify the outcome measure, and document the counterfactual

**What EVAL says**: criterion 7 of Phase Two is "**Research Readiness**: Preparedness for rigorous
evaluation, including data-sharing capability, alignment with RCT or component study protocols, and budget
feasibility", and criterion 8 is "**Technical and Data Readiness**: The product demonstrates stable
functionality, secure data systems, and sufficient infrastructure to support research integration and
**outcome measurement**." EVAL's stated toolkit includes "**psychometric validation**" alongside
experimental and quasi-experimental design. (All *Official Rules* PDF and *Our Approach*, **FULL**, **T1**.)

The matching requirement from the standards body EVAL defers to, which is worth borrowing verbatim because
it is free to satisfy: the What Works Clearinghouse handbook describes **SEER** (Standards for Excellence in
Education Research) as IES-wide principles encouraging "**preregistration of research questions and
analysis plans, documentation of core components of the intervention and of the counterfactual condition,
description of the characteristics of the analytic sample, and reporting of cost information**."
- Citation: *What Works Clearinghouse Procedures and Standards Handbook, Version 5.0*, WWC 2022008, August
  2022, US Department of Education / Institute of Education Sciences / NCEE.
  https://ies.ed.gov/ncee/wwc/Docs/referenceresources/Final_WWC-HandbookVer5.0-0-508.pdf
  — **READ-METHOD: PART** (research-rating chapter incl. Table 3; effectiveness-ratings chapter incl. Table
  23; the SEER paragraph; the ESSA-incorporation passages). **TIER: T1 primary**. Public domain, per the
  document's own front matter. **Labelled as coming from the WWC/IES, not from EVAL.**

**What it changes, in four lines we can write in twenty minutes and timestamp before the final run:**
- **Pre-registration block** in the README: the primary outcome measure, the exact decision rule for the
  stuck/unstuck label, and the analysis we will run — written and committed *before* the last evaluation run.
- **Counterfactual documented**: what the comparison condition is, precisely (see item 2).
- **Analytic sample described**: how many conversations, from where, how sampled, what was excluded and why.
- **Cost reported**: tokens and wall-clock per 1,000 conversations scored. SEER asks for cost; nobody
  reports it; it takes one number.

## 6. Declare the compliance posture, and who the tool is NOT for

**What EVAL says**: Phase Two criterion 10, verbatim: "**Ethical and Compliance Preparedness**: The product
adheres to responsible AI, data privacy and protection standards (e.g., **FERPA, COPPA, GDPR**) and includes
safeguards for responsible research participation." The rules also require, as an operational condition,
"**Legal Compliance**: Adherence to all applicable data protection laws (for example, FERPA, COPPA, GDPR)",
and state that "Sponsor will not access identifiable student data except as approved by the IRB", with all
research under the Research Agreement requiring **Boston University Institutional Review Board (IRB)
approval** before implementation. (*Official Rules* PDF, **FULL**, **T1**.)
Spelled out: **FERPA** = Family Educational Rights and Privacy Act, the US law on school records; **COPPA** =
Children's Online Privacy Protection Act, covering data from children under 13; **GDPR** = the European
Union's General Data Protection Regulation; **IRB** = the committee that must approve research on people.

**What it changes.** Two sentences on the slide and in the README:
- *"Data: no student data, no personal data, no under-13 data. Conversations are <source>, <licence>.
  Nothing we ran would require IRB review as it stands; a classroom deployment would."*
- **A "not for" line** — the declaration almost nobody makes: *"This benchmark is not a measure of a
  person's ability, is not for evaluating students or teachers, and its label must not be used in any
  decision about an individual."* EVAL's human-oversight framing and the state's own guidance both push in
  this direction, and it is the sentence that makes an evaluator trust the rest.

## 7. State the conditions of use under which the result holds, and the dosage

**What EVAL says**: Phase One criterion 4, verbatim: "**Implementation Feasibility**: A realistic model for
use in K–12 settings, including **appropriate dosage**, educator involvement, and access to the intended
student population", and Phase Two criterion 9: "The product can be reliably deployed in school or online
settings under real-world conditions, with clear procedures for participant access, **fidelity
monitoring**, and support." (*Official Rules* PDF, **FULL**, **T1**.)

**What it changes.** A short "conditions of use" box: which models the benchmark was validated against and
at what context length; how many turns a conversation needs before the label is meaningful (that is our
"dosage"); what happens outside those bounds (we should say "undefined", not extrapolate); and how someone
would check we are still calibrated later (our "fidelity monitoring" = a held-out slice re-scored on a
schedule).

## 8. Where EVAL's three rungs put us — say which rung we are on

**What EVAL says**, verbatim from its landing page (FULL, T1): "Depending on the question, a study may test
whether **a core technical function operates reliably**, whether **a specific instructional mechanism causes
a measurable change in learning**, or whether **an integrated product improves independent outcomes in
authentic educational settings**." Its competition page adds that a study "may be a **rapid randomized
experiment focused on a specific instructional mechanism** or a **whole-product randomized controlled trial
(RCT)** focused on student learning outcomes", and that "Evidence from each stage informs what should be
tested next." (Both **FULL**, **T1**.)

**What it changes.** One line, said before anyone asks: *"We are on rung 1 — does the measurement work
reliably at all. The next step is rung 2, a component study that randomises whether the stuck signal is
shown, measuring time-to-resolution. Rung 3 is out of scope for a weekend and we are not claiming it."*
The person most likely to be advising this project runs rung-3 studies for a living; pre-empting the
question is worth more than surviving it.

---

## What EVAL has NOT published, stated as a measured absence

**Claim: EVAL has published no numbered scoring rubric, no evidence-standards report and no evaluation
framework document of its own beyond the criteria quoted above — not found by the measures listed below.**
It publishes (a) the three-tier IES standard by reference, (b) the six Phase One criteria, (c) the eleven
Phase Two criteria with a 1–7 scale, and (d) prose descriptions of its approach. It does **not** publish
item weights, score thresholds, a worked scoring example, or an evaluation handbook.

Measures used, each a different kind, and what each cannot see:
1. **Its own site, read page by page** — landing page, *Our Approach*, *About Us*, *Partnership
   Opportunities*, the competition page, the parent *AI and Education Initiative* page, and the winner
   announcement: 7 pages, all **FULL**. *Cannot see*: documents not linked from those pages.
2. **Its own governing document, read in full** — the 7-page *Official Rules* PDF linked from the
   competition page. This is where the eleven-item 1–7 rubric was found, which a page-reading measure alone
   would have missed. *Cannot see*: internal scoring sheets, which a rules document would not contain.
3. **Link harvest across all seven pages** — every outbound link extracted from the fetched HTML and
   inspected for a framework, report, handbook or publications page. Only one document link exists (the
   rules PDF). *Cannot see*: a report hosted on a BU page that no EVAL page links to.
4. **A named-person route** — EVAL's leadership and board are listed on *About Us*; its director's BU
   profile page (`bu.edu/hic/profile/ola-ozernov-palchik/`) is linked from the winner announcement. **This
   one I did not open — NOT-OPENED, no attempt** (time, and it would bear on publications rather than on
   EVAL's own framework). *So the absence claim does not cover EVAL-authored academic papers*, which may
   well describe a framework; it covers only what EVAL publishes as its own standard.
5. **Not searched**: BU's site search; a sitemap for `bu.edu/hic`; eric.ed.gov (**barred host**); any
   journal publisher (most relevant ones barred). Named here so the gap is visible rather than implied.

**The honest version for the slide**: *"EVAL's published standard is the IES three tiers plus eleven scored
criteria from its challenge rules. We built to those."* Not: *"we match EVAL's framework"*, which overstates
what exists.

## Walls met while writing this file
- **ed.gov**: HTTP 403 to our client on `robots.txt` and on the ESSA non-regulatory guidance PDF. One try,
  no retry, no mirror. Used **ies.ed.gov** (HTTP 200, robots checked, no AI-ingestion prohibition) for the
  WWC handbook, and **govinfo.gov** for the regulation itself.
- **uscode.house.gov**: HTTP 404 on the section URL tried for 20 U.S.C. 7801. One try. The regulation at 34
  CFR 77.1 is the operative text and was obtained instead.
- **mass.gov**: HTTP 403 (both `robots.txt` and a content page). Not used; state material taken from
  `doe.mass.edu` and `masstech.org`, which served normally.
- **eric.ed.gov, linkedin.com and the journal publishers**: barred by standing rule, **not approached**.

## Agent-directed text met
**None encountered.** No page, PDF or tool output read for this file contained text addressed to an AI
agent, requested a key or credential, or claimed to change the rules.

## Anything contacted, signed up for, or published
**Nothing.** No account, no mailing list, no form, no message. EVAL's page carries a contact address
(`evalcoll@bu.edu`) and the competition's winners-list postal address; both are recorded here as facts about
public pages. Contacting anyone is our team lead's own act.
