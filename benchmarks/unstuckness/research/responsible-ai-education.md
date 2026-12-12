# Responsible AI for Zikelato — the defensible version

**Unit:** `rai-edu-001` · **Written:** 2026-12-12 · **For:** the 18:00 US Eastern pitch, Responsible AI criterion (10% of score)
**Scope:** what law actually applies to a hint-giving research aid used by undergraduates; the documented
failures of AI in education; the honest risks of this specific design; and the cheap measures a weekend
project can truthfully claim.

**Not legal advice.** Every legal statement below is a report of what a named official source says, with the
read method tagged. Where the answer is genuinely unsettled, it says so.

Read-method tags: `FULL` · `PART` (sections named) · `ABSTRACT` · `SCAN` · `SUMMARY` · `SECONDHAND` ·
`NOT-OPENED` · `NOT-SEARCHED`. Tiers: `T1` primary (statute, regulator, the paper itself) · `T2` scholarly
source citing a primary · `T3` floating claim. Quotation marks appear only on `FULL`/`PART`/`SCAN` reads.

---

## 1. The regime that actually applies — and the three that do not

**The finding in one line.** For a tool that an *undergraduate* chooses and uses on their own, the binding
regime today is ordinary consumer-privacy and consumer-protection law plus the terms of whatever model
provider sits underneath — **not** FERPA, **not** COPPA, and **not** US state student-privacy statutes; FERPA
only bites the moment a university adopts Zikelato and feeds it student records, and the EU AI Act only
bites if the tool is offered in the EU, where its education high-risk category is about *access and
assessment*, not brainstorming. The one EU obligation that is already live is the transparency duty to tell
a user they are talking to a machine. IRB (institutional review board) review is the one that most likely
*does* apply to the team, and it applies to their **benchmark**, not to their product.

### 1.1 FERPA — Family Educational Rights and Privacy Act (20 U.S.C. § 1232g; 34 CFR Part 99)

**Plain words first.** FERPA is a 1974 US federal law that does two things: it gives students the right to
see and correct the records their school keeps about them, and it forbids the school from handing those
records to outsiders without written consent. It is enforced by the US Department of Education's Student
Privacy Policy Office (SPPO).

**(a) FERPA regulates the institution, not the app.** 34 CFR § 99.1(a): "this part applies to an educational
agency or institution to which funds have been made available under any program administered by the
Secretary". § 99.1(c)(2) sweeps in essentially every US college, because funds count as "made available"
when they "are provided to students attending the agency or institution and the funds may be paid to the
agency or institution by those students for educational purposes, such as under the Pell Grant Program and
the Guaranteed Student Loan Program". So: nearly all US universities are covered; a startup is not a
covered entity. **A vendor has no direct FERPA duty. It inherits duties only through the institution's
contract.** `[T1, FULL of §99.1 on ED's own page]`

**(b) The hook that would catch Zikelato: the "school official" exception.** 34 CFR § 99.31(a)(1)(i)(B): "A
contractor, consultant, volunteer, or other party to whom an agency or institution has outsourced
institutional services or functions may be considered a school official under this paragraph provided that
the outside party— (1) Performs an institutional service or function for which the agency or institution
would otherwise use employees; (2) Is under the direct control of the agency or institution with respect to
the use and maintenance of education records; and (3) Is subject to the requirements of §99.33(a) governing
the use and redisclosure of personally identifiable information from education records." § 99.33(a)(2) then
pins the vendor down: "The officers, employees, and agents of a party that receives information under
paragraph (a)(1) of this section may use the information, but only for the purposes for which the
disclosure was made." `[T1, FULL of §§99.31, 99.33 on ED's own page]`

> **What this means for the pitch.** Three words decide whether Zikelato is in or out: *direct control*. A
> consumer app a student signs up for herself is not under the university's direct control, so it is not a
> "school official" and it holds no education records — FERPA is silent on it. The instant a university
> licenses it, rosters students into it, or pipes in grades, the university must put it under direct control
> by contract, and § 99.33(a)(2) makes the team's own benchmark corpus legally awkward: training or
> evaluating on logged conversations is a *new purpose*, not "the purposes for which the disclosure was
> made". That is a real, checkable reason to keep the gold set synthetic.

**(c) Undergraduates are adults in FERPA's eyes, which changes who consents.** 34 CFR § 99.3 defines
"Eligible student" as "a student who has reached 18 years of age or is attending an institution of
postsecondary education", and § 99.5(a)(1): "When a student becomes an eligible student, the rights accorded
to, and consent required of, parents under this part transfer from the parents to the student." Note the
"or": a 17-year-old first-year is already an eligible student because they attend a postsecondary
institution. **There is no parental-consent step in this product's world.** `[T1, FULL of §§99.3, 99.5]`

**(d) What a conversation log actually is under FERPA.** "Education records" are records "(1) Directly
related to a student; and (2) Maintained by an educational agency or institution or by a party acting for
the agency or institution" (§ 99.3). A chat transcript held by a vendor acting for nobody is not an
education record. A chat transcript held by a vendor acting *for* the university is one — and then the
student has a right to inspect it (§ 99.7(a)(2)(i)) and to seek amendment of it. `[T1, FULL of §99.3]`

**(e) FERPA's teeth are funding, not damages.** 34 CFR § 99.67(a): the Secretary may "(1) Withhold further
payments under any applicable program; (2) Issue a complaint to compel compliance through a cease and
desist order; or (3) Terminate eligibility to receive funding under any applicable program." § 99.67(e) adds
the vendor-specific sanction: a third party found to have improperly redisclosed may be cut off from
education records "for at least five years". `[T1, FULL of §99.67]` **Unsettled / not verified here:** whether
a student can sue a vendor directly under FERPA. The widely repeated answer is no (the US Supreme Court's
2002 *Gonzaga University v. Doe* decision is cited for it), but **we did not read that opinion** — the
openly readable court-text hosts on our list are barred. Say "FERPA is enforced by the Department of
Education against institutions, not by students in court" and stop there. `[NOT-OPENED: Gonzaga v. Doe,
536 U.S. 273 (2002); no non-barred full-text host attempted within the time box]`

### 1.2 COPPA — Children's Online Privacy Protection Act — and why it is almost certainly irrelevant

**Plain words first.** COPPA is a 1998 US federal law, enforced by the Federal Trade Commission (FTC), that
requires verifiable parental consent before an online service collects personal information from a young
child.

**The one definition that settles it.** 15 U.S.C. § 6501: "The term 'child' means an individual under the age
of 13." `[T1, FULL of the section text on GovInfo, the Government Publishing Office's own site]`

**And the one that stops the usual objection.** The current COPPA Rule (16 CFR Part 312, as amended at
**90 FR 16918**, published 22 April 2025) defines a covered service as "a commercial website or online
service, or portion thereof, that is **targeted to children**", judged on "its subject matter, visual
content, use of animated characters or child-oriented activities and incentives, music or other audio
content, age of models, presence of child celebrities … as well as whether advertising promoting or
appearing on the website or online service is directed to children", plus "competent and reliable empirical
evidence regarding audience composition and evidence regarding the intended audience". It also states: "A
mixed audience website or online service shall not be deemed directed to children with regard to any
visitor not identified as under 13." `[T1, PART — definitions section of the final rule, read from the
Federal Register's own raw text]`

> **What this means for the pitch.** Zikelato is aimed at undergraduate researchers. It is not
> child-targeted on any of the Rule's factors. The residual COPPA risk is the *actual knowledge* path — if
> the product knowingly lets an under-13 sign up and collects their information, COPPA attaches regardless
> of the audience. **The cheap, honest mitigation is a stated minimum age of 13+ (16+ is the safer default
> for an EU-facing consumer product) in the terms, and no child-directed marketing.** Being able to say
> "COPPA does not apply to us, and here is the definition that makes that true, and here is the one path by
> which it *could* apply and how we closed it" is a stronger answer than a compliance claim.

### 1.3 US state student-privacy laws — do they reach higher education?

**Finding: the two best-known ones are written for K–12 and do not reach a university undergraduate — but we
could not read either statute's text at source within the time box, so this is held at low confidence and
the team should not assert it on stage.**

What we can and cannot say:
- California's Student Online Personal Information Protection Act (SOPIPA, Cal. Bus. & Prof. Code § 22584)
  is framed around "K–12 school purposes". `[NOT-OPENED — `leginfo.legislature.ca.gov` served a Cloudflare
  "Just a moment…" JavaScript bot check (HTTP 403) on `/robots.txt`; one try, no retry, no mirror. The
  "K–12" framing is stated here from general knowledge, which is exactly the kind of claim this report
  refuses to let stand — treat it as unverified.]`
- New York Education Law § 2-d applies to "educational agencies", a term defined by that law around school
  districts, BOCES and the State Education Department. `[NOT-OPENED — `www.nysenate.gov/legislation/laws/EDN/2-D`
  returned HTTP 403 to a plain fetch, although the host's robots file is permissive; one try.]`

**The honest form of the claim for the slide:** "US state student-privacy statutes are, as a class, written
around K–12 schools and school districts; we have not verified that for each state, and if a university
adopts us we will take their contract's terms as controlling." That is defensible. "State student-privacy
laws don't apply to us" is not, because 40-odd statutes exist and we read none at source.
**Not found by:** direct fetch of two state-legislature sites (both walled). **What that measure cannot
represent:** a state law that *does* reach postsecondary institutions — e.g. a general consumer-privacy act
(California's CCPA/CPRA, Colorado, Virginia, Texas) that covers an adult student as an ordinary consumer and
has nothing to do with "student" status. Those almost certainly *do* reach this product once it has
California users above the applicability thresholds; we did not check the thresholds. `[NOT-SEARCHED]`

### 1.4 The EU AI Act — in or out, and the one obligation that is already live

**Finding: a brainstorming aid is not in the Act's education high-risk category as the Commission describes
it; the live obligation is transparency, from August 2026; and emotion recognition in education is
*prohibited outright*, which is a design constraint the team should name out loud.**

From the European Commission's own framework page (`digital-strategy.ec.europa.eu`, read 2026-12-12):
- **Prohibited practices** (nine of them, Prohibitions 1–8 effective February 2025) include "emotion
  recognition in workplaces and education institutions". `[T1, FULL of the page]`
- **High risk** includes "AI solutions used in education institutions, that may determine the access to
  education and course of someone's professional life (e.g. scoring of exams)". `[T1, FULL]`
- **High-risk obligations start 2 December 2027**: "adequate risk assessment and mitigation systems",
  "high-quality of the datasets feeding the system to minimise risks of discriminatory outcomes", "logging of
  activity to ensure traceability of results", "detailed documentation", "clear and adequate information to
  the deployer", "appropriate human oversight measures", "high level of robustness, cybersecurity and
  accuracy". `[T1, FULL]`
- **Transparency risk**: "when using AI systems such as chatbots, humans should be made aware that they are
  interacting with a machine so they can take an informed decision… The transparency rules of the AI Act
  will come into effect in August 2026." `[T1, FULL]`

> **What this means for the pitch.** The Commission's own gloss on the education category is *access* and
> *assessment* — admissions, placement, exam scoring. A tool that suggests directions and never grades,
> never gates, never scores, and never reports to an instructor is not doing either. Say it that way:
> **"we deliberately sit outside the EU's education high-risk category by refusing to assess, score or
> gate anyone."** That is a design claim a judge can check against the demo. Second, the chatbot
> transparency duty is in force *as of August 2026*, i.e. now, so a visible "you are talking to an AI
> model" line is not nice-to-have, it is the one EU box that is already ticked or not. Third, if the team
> is ever tempted to add sentiment or frustration detection to decide when a student is stuck — that is
> **emotion recognition in an education institution, which is in the prohibited tier, not the high-risk
> tier.** Infer stuckness from behaviour (turns taken, hints requested), never from affect.

**Unsettled, and say so:** the *legal* in/out test is Article 6 of the Act plus Annex III point 3, with the
Article 6(3) derogation for systems performing "a narrow procedural task" or "preparatory task". We could
**not** read that text at source — `eur-lex.europa.eu`, `europarl.europa.eu` and `artificialintelligenceact.eu`
are all barred for us, so the authoritative wording was never opened. `[NOT-OPENED — three official/primary
hosts barred by standing rule; the Commission's own summary page was used instead, and it is a summary of
the Act, not the Act.]` **The team should present the classification as our reasoned reading of the
Commission's description, not as a legal conclusion.** Also note the Act binds providers *placing a system
on the EU market or putting it into service in the EU*; a US-only hackathon demo is outside its territorial
scope entirely, which is the simplest true answer if a judge presses.

### 1.5 IRB / human subjects — the one that most likely *does* apply, and it applies to the benchmark

**Plain words first.** An IRB (institutional review board) is a committee at a university that must approve
research on people before it starts. The US rule it applies is the "Common Rule", 45 CFR Part 46.

**(a) Is a benchmark built from real students' conversations "research"?** 45 CFR § 46.102(l): "Research
means a systematic investigation, including research development, **testing, and evaluation**, designed to
develop or contribute to generalizable knowledge. Activities that meet this definition constitute research
for purposes of this policy, **whether or not they are conducted or supported under a program that is
considered research for other purposes**." `[T1, PART — definitions section of the 2017 Common Rule final
rule, 82 FR 7149, read from the Federal Register's own raw text]`

**(b) Are the students "human subjects"?** § 46.102(e)(1): "Human subject means a living individual about
whom an investigator (whether professional or **student**) conducting research: (i) Obtains information or
biospecimens through **intervention or interaction** with the individual, and uses, studies, or analyzes the
information…; or (ii) Obtains, uses, studies, analyzes, or generates **identifiable private information**…"
and "(3) Interaction includes communication or interpersonal contact between investigator and subject."
`[T1, PART]`

**(c) The exemption the team will probably land in.** § 46.104(d)(2) exempts "Research that only includes
interactions involving educational tests (cognitive, diagnostic, aptitude, achievement), survey procedures,
interview procedures, or observation of public behavior (including visual or auditory recording) if at least
one of the following criteria is met: (i) The information obtained is recorded by the investigator in such a
manner that the identity of the human subjects **cannot readily be ascertained**, directly or through
identifiers linked to the subjects; (ii) Any disclosure of the human subjects' responses outside the research
would not reasonably place the subjects at risk of criminal or civil liability or be damaging to the
subjects' financial standing, employability, educational advancement, or reputation; or (iii) … an IRB
conducts a limited IRB review…" `[T1, PART]`

**(d) Who the Common Rule binds.** The policy "applies to all research involving human subjects conducted,
supported, or otherwise subject to regulation by any Federal department or agency that takes appropriate
administrative action to make the policy applicable to such research". `[T1, PART]` So the trigger is
federal funding or an institution that has voluntarily extended the rule to all its research — which most
US universities have, through their Federalwide Assurance.

> **What this means for the pitch, stated precisely.** A hackathon team with no federal grant, building a
> product, is not automatically under the Common Rule. But the moment they (i) recruit real undergraduates,
> (ii) record the conversations, and (iii) publish a benchmark paper or leaderboard from them, they are doing
> "systematic investigation… testing and evaluation… designed to contribute to generalizable knowledge" with
> "interaction", and any university co-author's institution will treat it as human-subjects research needing
> at minimum an **exempt determination** — which only an IRB can make, not the investigator. The correct
> sentence on stage is: **"our gold set is synthetic, so no human-subjects review was required for what we
> built today; before we collect one real student conversation we will file for an IRB exempt determination
> under 45 CFR 46.104(d)(2), and we will not self-certify that exemption."** That last clause is the part
> judges who know the rule will be listening for.

### 1.6 What does *not* apply, in one table the team can rehearse

| Regime | Applies to Zikelato today? | The reason, in the source's own terms |
|---|---|---|
| FERPA (20 U.S.C. 1232g; 34 CFR 99) | **No**, unless a university adopts it | Binds "educational agencies or institutions" receiving ED funds (§99.1); a vendor is bound only as a contracted "school official" under "direct control" (§99.31(a)(1)(i)(B)) |
| COPPA (15 U.S.C. 6501; 16 CFR 312) | **No** | "'child' means an individual under the age of 13" (§6501); the Rule covers services "targeted to children" (90 FR 16918). Residual path: actual knowledge of an under-13 user |
| Parental consent | **No** | A postsecondary student is an "eligible student"; parents' rights and consents transfer to the student (34 CFR §§99.3, 99.5(a)(1)) |
| State student-privacy laws (SOPIPA, NY Ed L §2-d, …) | **Probably not**, unverified | Written around K–12 schools and districts — *we could not open either statute; held as unverified* |
| General state consumer-privacy laws (CCPA/CPRA et al.) | **Probably yes at scale** | An adult student is an ordinary consumer; nothing to do with "student" status — `NOT-SEARCHED`, flagged honestly |
| EU AI Act — education high-risk tier | **Out, on our reading** | Commission describes the category as systems that "may determine the access to education and course of someone's professional life (e.g. scoring of exams)" — Zikelato scores and gates nothing |
| EU AI Act — chatbot transparency | **Yes if offered in the EU, and live now** | "humans should be made aware that they are interacting with a machine"; in effect since August 2026 |
| EU AI Act — prohibited tier | **Only if we add affect detection** | "emotion recognition in workplaces and education institutions" is prohibited, effective February 2025 |
| Common Rule / IRB (45 CFR 46) | **Yes, for the benchmark, once real people are in it** | "Research" expressly includes "testing, and evaluation… designed to contribute to generalizable knowledge" (§46.102(l)); "Interaction includes communication" (§46.102(e)(3)) |

## 2. Documented failures of AI tutors and automated assessment

**The finding in one line.** The field has one spectacular governance failure (Los Angeles Unified's "Ed"),
one high-quality experiment showing that an AI tutor *without* guardrails measurably damages learning while
the same model *with* hint-style guardrails does not, and a consistent, replicated finding that language
models score and classify non-native English writers worse than native ones — which is the single most
relevant fairness result for a tool whose users are international undergraduates.

### 2.1 The LAUSD "Ed" chatbot and AllHere Education — what actually happened

Los Angeles Unified School District (LAUSD) is the second-largest school district in the United States,
with about 540,000 students. In March 2024 it launched "Ed", an AI chatbot built under contract by AllHere
Education.

- **Money and scope.** "The company had raised more than $12 million in venture capital, and its five-year
  contract with the LA district was for about $6 million over five years, about half of which the company
  had already been paid." `[T1 reporting, FULL — EdSurge, "An Education Chatbot Company Collapsed. Where Did
  the Student Data Go?", 15 July 2024, https://www.edsurge.com/news/2024-07-15-an-education-chatbot-company-collapsed-where-did-the-student-data-go]`
- **The collapse.** "last month, just a few months after the fanfare of the public launch event, the district
  abruptly shut down its Ed chatbot, after the company it contracted to build the system, AllHere Education,
  suddenly furloughed most of its staff citing financial difficulties." `[same source, FULL]`
- **The whistleblower's specific allegations.** Chris Whiteley, a former senior director of software
  engineering at AllHere laid off in April 2024, "told officials the app included students' personally
  identifiable information in all chatbot prompts, even in those where the data weren't relevant. Prompts
  containing students' personal information were also shared with other third-party companies unnecessarily,
  Whiteley alleges, and were processed on offshore servers. Seven out of eight Ed chatbot requests, he said,
  are sent to places like Japan, Sweden, the United Kingdom, France, Switzerland, Australia and Canada."
  And in his own words: "The issue is we're sending data overseas, we're sending too much data, and then the
  data were being logged by third parties… The product worked, right, but it worked by cheating. It cheated
  by not doing things right the first time." `[T1 reporting, FULL — Mark Keierleber, LA School Report,
  1 July 2024, https://www.laschoolreport.com/whistleblower-l-a-schools-chatbot-misused-student-data-as-tech-co-crumbled/
  — note this outlet is published in partnership with The 74; its own robots file is permissive and carried
  no AI-use restriction when read on 2026-12-12]`
- **The district's position.** "Pursuant to contract and applicable law, AllHere is not authorized to store
  student data outside the United States without prior written consent from the District." `[same, FULL,
  district spokesperson statement]`
- **The contract's data clause.** The agreement obtained by EdSurge under a public-records request provides
  that all project data "will remain the exclusive property of LAUSD" and that AllHere "shall delete a
  student's covered information upon request of the district." `[T1 reporting, FULL — EdSurge]`
- **Not verified here:** reports that founder Joanna Smith-Griffin was later charged with fraud, and the
  outcome of LAUSD's inspector-general inquiry. `[NOT-OPENED — the openly readable court-document hosts
  (justice.gov, courtlistener.com) are barred for us; a web search returned a model-written digest, which is
  a SUMMARY and is not quotable. Do not put a fraud claim on a slide from this report.]`

> **The three lessons for Zikelato, said plainly.** (1) The failure was **prompt hygiene**: PII was stuffed
> into every prompt whether or not the task needed it. Zikelato's equivalent sin would be putting a student's
> identity, institution or unpublished idea into context that doesn't need it. (2) The failure was
> **sub-processor and data-residency opacity**: nobody could say where a given request went. Our equivalent
> is: name the model provider, say which region, and say what is logged. (3) The failure was **vendor
> continuity**: when the company went dark the data question had no answer. For a hackathon the honest
> version is "we store no identifying data, so there is nothing to strand."

### 2.2 The one experiment that tests hints-versus-answers directly

**Finding, with its comparison arms.** In a field experiment with nearly a thousand Turkish high-school
mathematics students, access to a plain ChatGPT-style tutor ("GPT Base") raised practice-session grades by
48%, and a version whose prompts were designed to safeguard learning ("GPT Tutor") raised them by 127% —
but when access was then removed, the GPT Base students scored **17% lower than students who never had
access at all**, while the safeguarded GPT Tutor largely did not produce that harm. The authors describe
students using the unguarded model as a "crutch". `[Bastani, Bastani, Sungu, Ge, Kabakcı & Mariman,
"Generative AI without guardrails can harm learning: Evidence from high school mathematics", *PNAS* 2025,
doi:10.1073/pnas.2422633122. **ABSTRACT only** — read from the OpenAlex record (`api.openalex.org`), because
`pnas.org` is a barred host for us; the paper itself was never opened, nothing above is a quotation, and the
percentages are as the abstract states them. **A published correction exists** (doi:10.1073/pnas.2518204122,
*PNAS* 2025) and we did **not** read it, so treat the exact figures as provisional. A critique of the study
design also exists (Tan & Rajaratnam, SSRN, 2024) and was **NOT-OPENED** — ssrn.com is barred. Tier: T1 for
the abstract's own claims; the magnitudes are unverified against the full text.]`

> **Why this is the single best slide citation the team has.** It is the only study found here in which the
> *same underlying model* was deployed two ways — unguarded versus hint-shaped — against both an active and a
> no-access arm. That is the design that isolates the thing Zikelato is: not "does AI help", but "does the
> hint constraint matter". The abstract says it does. **And the honest framing is the stronger one:** "there
> is one good experiment supporting our core design choice, it has a published correction we have not read,
> and it was high-school maths rather than undergraduate research — so we treat it as a reason to measure
> ourselves, not as proof."

### 2.3 Bias in automated scoring and in model judgments of writing

Four results, each with its comparison arm:

1. **AI-text detectors flag non-native writers as cheats.** Seven widely used GPT detectors were run on 91
   human-written TOEFL (Test of English as a Foreign Language) essays and 88 US eighth-grade essays from the
   Hewlett Foundation's ASAP dataset. The paper reports: "The detectors demonstrated near-perfect accuracy
   for US 8-th grade essays. However, they misclassified over half of the TOEFL essays as 'AI-generated'
   (average false positive rate: 61.22%). All seven detectors unanimously identified 18 of the 91 TOEFL
   essays (19.78%) as AI-authored, while 89 of the 91 TOEFL essays (97.80%) are flagged as AI-generated by at
   least one detector." Rewriting the TOEFL essays with richer word choice cut the average false-positive
   rate from 61.22% to 11.77%; simplifying the US essays' word choice raised their misclassification from
   5.19% to 56.65%. **Comparison arm: US eighth-grade essays, n=88.** `[Liang, Yuksekgonul, Mao, Wu & Zou,
   "GPT detectors are biased against non-native English writers", arXiv:2304.02819v3 — FULL text of the
   Results section, read from the arXiv PDF with `pdftotext`. T1. The journal version is in *Patterns*,
   which we did not open.]`
2. **A fine-tuned open-weight model scores essays differently by first language.** Gemma-3-27B-it, LoRA-adapted
   on 480 argumentative essays, evaluated on the full TOEFL11 corpus (12,100 essays, 11 first-language
   backgrounds, 8 unseen prompts): 77.79% band agreement, quadratic weighted kappa 0.702 — and "within every
   proficiency band, essays from European-language backgrounds received consistently higher scores than
   essays from East-Asian-language backgrounds", a pattern the author says is not explained by the
   fine-tuning data. **Comparison arm: ETS proficiency bands, and L1 groups against each other.**
   `[Gayed, arXiv:2607.14605v1, 16 July 2026 — ABSTRACT only; paraphrased from the abstract, quotation above
   is from the abstract text as returned by the arXiv API. T1 for its own claim, single-author preprint, not
   peer-reviewed.]`
3. **Dialect prejudice is covert and survives the surface fixes.** Language models asked to make hypothetical
   decisions about people based only on how they speak showed stereotypes about African American English
   speakers "more negative than any human stereotypes about African Americans ever experimentally recorded",
   while the same models' *overt* stated stereotypes were much more positive. **Comparison arm: recorded
   human stereotype data across eras.** `[Hofmann, Kalluri, Jurafsky & King, arXiv:2403.00742v1 — ABSTRACT
   only; `nature.com`, where the journal version sits, is barred. Paraphrased. T1 for the abstract's claim.]`
4. **Twenty-five thousand essays, nine AES methods, seven fairness metrics.** A systematic evaluation on an
   open dataset of over 25,000 essays with gender, English-language-learner status and economic status
   labels, examining how accuracy, fairness and cross-prompt generalizability trade off. `[Yang, Raković, Li,
   Guan & Gašević, arXiv:2401.05655v1 — ABSTRACT only. T1 for existence and design; **we did not read the
   fairness numbers**, so do not cite a magnitude from this one.]`

> **Why this bears directly on Zikelato.** The tool's users include international undergraduates writing in
> English. Every one of these results says the same thing in a different register: **the model's judgment of
> a person's text covaries with how that person writes, not only with what they mean.** For a hint-giving
> tool the harm is not a wrong grade — it is a *worse hint*, delivered to the student who most needed a good
> one, invisibly, with no score to appeal. That is the fairness risk to name on stage, and it is the one the
> team's unstuckness benchmark could actually test: run the same research idea written in fluent and in
> non-fluent English and compare hint quality. **Nobody in the sources above has run that experiment on a
> hint-giving tool** — `not found by` an arXiv title/abstract search over automated-essay-scoring fairness
> terms and a second search over tutoring-plus-hints terms. **What those measures cannot represent:**
> education-specific venues that are not on arXiv (AIED, EDM, Learning Analytics & Knowledge) and ERIC-indexed
> grey literature; `eric.ed.gov` is barred for us and its API was `NOT-SEARCHED` inside the time box. So the
> claim is "we did not find it", not "it does not exist" — and if it genuinely has not been done, that is a
> publishable gap the team can claim as a contribution.

### 2.4 Groundedness: the numbers that justify a citation benchmark

- **26.5% fully correct.** 400 academic references generated by eight free-tier chatbots (ChatGPT, Claude,
  Copilot, DeepSeek, Gemini, Grok, Le Chat, Perplexity) across five fields were scored on authorship, year,
  title, source and location: 26.5% fully correct, 33.8% partially correct, **39.8% erroneous or entirely
  fabricated**. Grok and DeepSeek produced no false references; Copilot, Perplexity and Claude had the
  highest hallucination rates. **Comparison arm: the eight models against each other; no human baseline.**
  `[Cabezas-Clavijo & Sidorenko-Bautista, arXiv:2505.18059v1, 23 May 2025 — ABSTRACT only, paraphrased. T1
  for its own claim. Note the free-tier caveat and the May 2025 date: these rates move fast.]`
- **Citation retrieval fails in 48–98% of multi-reference queries.** The PaperAsk benchmark evaluated GPT-4o,
  GPT-5 and Gemini-2.5-Flash through their web interfaces on citation retrieval, content extraction, paper
  discovery and claim verification: citation retrieval failed in 48–98% of multi-reference queries,
  section-specific content extraction in 72–91% of cases, and topical paper discovery scored F1 below 0.32,
  missing over 60% of relevant literature. The authors report a behavioural split worth knowing: ChatGPT
  tends to withhold rather than risk an error, while Gemini produces fluent but fabricated answers.
  `[Wu, Liu, Feng, Ding & Ma, arXiv:2510.22242v1, 25 Oct 2025 — ABSTRACT only, paraphrased. T1 for its own
  claim.]`
- **Hallucinated citations are patterned, and they propagate.** A case study of one recurring non-existent
  reference found hallucinated citations to be "patterned recombinations of real authors, journals, dates,
  and keywords", with duplication in nearly 30% of cases, and that 9.2% of references in ten AI-generated
  essays remained hallucinated even with web-enabled models. `[Spennemann, arXiv:2604.16407v1, 31 Mar 2026 —
  ABSTRACT only, paraphrased. T1 for its own claim; single-author, not peer-reviewed.]`

> **What this means for the pitch.** These are the numbers that make the groundedness benchmark look like
> engineering rather than virtue. The headline line for the slide: **"between a quarter and a half of
> AI-generated academic references are wrong or invented, depending on whose measurement you take — so we
> made every factual claim either cite a resolvable source or say nothing, and we publish the rate at which
> we fail."** And the second-order point, which is the one a sharp judge will respect: **a resolving
> identifier is not a verified citation.** A DOI can resolve perfectly to a real paper that says the
> opposite of the claim citing it. The groundedness benchmark should therefore score two things separately —
> *does the source exist* and *does the source support the sentence* — because the first is cheap and
> automatable and the second is the one that matters.

## 3. The specific risks of hints-not-answers, argued against itself

**The finding in one line.** Hints-not-answers is a genuine safety feature with one good experiment behind
it (§2.2) — and it also *creates* three risks that giving answers does not have: a wrong hint is harder to
detect than a wrong answer, a hint invites the student to invest time rather than check a result, and the
conversation that makes a hint useful is exactly the conversation that contains unpublished work.

### 3.1 The case FOR the design, stated once so the counter-arguments have something to push against

Giving directions rather than answers (a) keeps the student doing the cognitive work, which is what the
Bastani et al. guardrail arm appears to protect (§2.2); (b) reduces the surface for plagiarism and academic
misconduct, because there is no passage to paste; (c) keeps the human as the decision-maker, which is what
every governance framework in §1 is reaching for when it says "human oversight"; and (d) sidesteps the EU
AI Act's education high-risk tier entirely, because nothing is scored or gated (§1.4). That is a real
argument. The rest of this section is the other side.

### 3.2 Counter-argument 1: a confidently wrong hint is more expensive than a confidently wrong answer

**The asymmetry.** A wrong answer is falsifiable in minutes — you check it. A wrong *direction* is falsified
only by following it, and in research that means days to weeks of reading, an experiment that was never
going to work, or a literature search in the wrong subfield. The error is also self-concealing: a student
who spends two weeks on a dead end usually concludes they are bad at research, not that the hint was bad.

**The evidence that the risk is real, not rhetorical.** §2.4's numbers are the mechanism: if 39.8% of
generated references are erroneous or fabricated (Cabezas-Clavijo & Sidorenko-Bautista, ABSTRACT), and
topical paper discovery misses over 60% of relevant literature (PaperAsk, ABSTRACT), then a tool that
*points* at literature is pointing wrongly a large fraction of the time, and the student has no score, grade
or confidence interval to appeal to.

**What a judge will ask, and the answer.** "What's your worst case?" — "A student spends three weeks on a
direction we invented. We cannot eliminate that. We reduce it three ways: plural directions rather than one,
a source attached to every factual claim or no claim at all, and an explicit 'this is a hint, verify it'
affordance in the interface, not in the terms. And we measure the rate at which we fail the second one."

**`[Our reasoning, not a citation — marked as such.]` The asymmetry argument above is ours. We found no
study measuring the cost of an incorrect research *direction* versus an incorrect *answer*; `not found by`
the arXiv searches run here. What those searches cannot represent: human-computer-interaction venues (CHI,
CSCW) and the information-seeking literature, which is where a study of "misdirection cost" would actually
live, and which we did not search.**

### 3.3 Counter-argument 2: hallucinated citations are worse in a research tool than anywhere else

An undergraduate who cannot yet tell a real reference from a plausible one is precisely the person a
patterned-but-fake citation fools — and §2.4's finding that hallucinations are "patterned recombinations of
real authors, journals, dates, and keywords" with ~30% duplication (Spennemann, ABSTRACT) means the fakes
are *consistent across sessions and across users*, so two students can corroborate each other on a paper
that does not exist. That is the failure mode the groundedness benchmark must be built to catch, and it is
why that benchmark needs the two-part score in §2.4: exists, and supports.

### 3.4 Counter-argument 3: dependence and deskilling, including when the guardrails work

**The direct evidence.** Bastani et al.'s unguarded arm lost 17% of grades relative to never having access
(§2.2, ABSTRACT only). Separately, a study of 54 participants writing essays in three conditions — a
language model, a search engine, and no tools — measured electroencephalography (EEG, electrical activity
recorded from the scalp) and reports that "Brain-only participants exhibited the strongest, most distributed
networks; Search Engine users showed moderate engagement; and LLM users displayed the weakest connectivity",
with self-reported ownership of the essay lowest in the model group. **Comparison arms: search-engine users
and no-tool users, plus a crossover session (n=18).** `[Kosmyna et al., "Your Brain on ChatGPT: Accumulation
of Cognitive Debt when Using an AI Assistant for Essay Writing Task", arXiv:2506.08872v2 — ABSTRACT only;
the quoted sentence is from the abstract as returned by the arXiv API. T1 for its own claim. **Caveats the
team should state if they cite it:** n=54 with only 18 in the crossover, a preprint, and EEG connectivity is
a proxy for cognitive engagement rather than a measure of learning.]`

**The honest hole in our own position.** The hint design is supposed to protect against exactly this, and the
only study isolating it (§2.2) is in high-school mathematics with a short horizon. **There is no evidence we
found that hint-shaped help protects skill acquisition in open-ended research work over months** — `not found
by` the arXiv searches above; what they cannot represent: longitudinal education research in ERIC-indexed
journals and dissertations (`eric.ed.gov` barred; its public API `NOT-SEARCHED`). So the correct posture is:
"our design follows the one experiment that tested the distinction, in a different domain, and we are
measuring it in ours."

### 3.5 Counter-argument 4 — the one nobody raises: a logged research conversation is unpublished work

**`[This subsection is our own reasoning, clearly marked. It is not drawn from a source, and no source below
is cited for it. It is included because it is the risk most specific to this product and the one least
discussed in the AI-in-education literature we read.]`**

Every treatment of privacy in educational AI that we read is about *student records*: grades, attendance,
special-education status, personally identifying information. That framing is correct for K-12 and it is
what FERPA and the state statutes are built around. It is the wrong frame for Zikelato, and the mismatch
matters.

The thing a Zikelato user types is not a record *about* them. It is their **intellectual property in its
most vulnerable state** — an idea before it has priority, before a preprint, before a grant application,
before a provisional patent. Four consequences follow, and none of them are addressed by de-identification:

1. **De-identification does not protect it.** Strip the name, the email and the institution, and you still
   have "I'm trying to use cryo-electron tomography to look at condensate interfaces in dividing cells, and
   I can't get the sample thin enough." Within the small number of labs doing that, the text identifies the
   *project*, and often the person, far more precisely than a student ID would. Privacy law's standard tool
   — remove the identifiers — is close to useless here, because the sensitive content *is* the identifier.
   The same structure appears in genomic data (a genome cannot be de-identified because it is the
   identifier) and in location traces (four timestamped points identify most people); the general principle
   is that **de-identification works only when the identity and the payload are separable, and in research
   ideas they are not.**
2. **The adverse party is not a hacker, it is a competitor.** The threat model in student-privacy law is
   breach and misuse by the vendor. Here the realistic harm is scooping: a rival lab, a reviewer, or a
   company learning what an undergraduate's lab is trying before they publish. That harm needs no breach at
   all — a log used for model improvement, a trace shown in a demo, a benchmark published with real traces,
   or an employee browsing examples is enough.
3. **It is not only the student's secret to give.** An undergraduate in a lab is typing their *advisor's*
   unpublished direction, often under a confidentiality expectation they have never been told about
   explicitly, and sometimes under a sponsored-research or materials-transfer agreement they have never seen.
   A consent checkbox the student ticks cannot validly release the principal investigator's unpublished work.
   This is a real limit on "we got consent" as an answer.
4. **Therefore the mitigation has to be structural, not procedural.** Do not log by default; log only on
   explicit per-conversation opt-in; keep the gold set synthetic; never use a real trace in a demo; and say
   out loud in the interface which model provider sees the text and whether that provider trains on it. The
   last point is the one users most want and most rarely get.

**Why this is the best thirty seconds on the slide.** Every team will say "we protect student privacy". A
team that says *"the normal privacy frame is wrong for us, because our users' input is unpublished research
and de-identification cannot protect it, so we changed the default to not-logging"* has demonstrated that it
understood its own product rather than downloading a checklist. **And it should be offered as reasoning, not
as a cited finding** — say "this is our analysis" and it becomes credible rather than inflated.

### 3.6 Counter-argument 5: fairness in who benefits

Four access questions, honestly held:

- **Language.** §2.3 is the evidence: model judgments of text track fluency. A hint-giving tool will
  plausibly give better hints to the better-written prompt, which means to the native speaker. **Untested
  for hint quality** (§2.3) — and cheap to test: same idea, two fluency levels, compare.
- **Discipline coverage.** A frontier model's density of useful research knowledge is wildly uneven —
  deep in machine learning and molecular biology, thin in, say, a regional historiography or a small
  experimental subfield. The student in the thin field gets confident hints from a shallow base, which is
  the worst combination. The team should say which disciplines they tested and which they did not.
- **Who has an advisor already.** The tool is most valuable to the student with the least access to a
  mentor — which is the equity case *for* building it. It is also most dangerous for that student, because
  nobody is there to catch the bad direction. Both are true and the team should say both.
- **Cost and access.** A frontier model in a harness has a per-conversation cost. If the production answer is
  a subscription, the students who most need it are the ones who will not have it. Say what the plan is, or
  say it is unsolved.

## 4. A credible minimum for a weekend project — the checklist

**The finding in one line.** Credibility here comes from claiming *less* than the field does and showing the
mechanism: nine items, each one sentence, each verifiable from the demo or the repo in under a minute, and
each with a named thing it is NOT. That is why this list has a "we do not claim" column — a judge's trust
comes from the boundary, not the promise.

### 4.1 The nine-item checklist (slide-ready, one line each)

| # | What we do | What we do **not** claim |
|---|---|---|
| 1 | **No personally identifying data stored.** No name, email, institution or student ID in the log schema; the schema is in the repo and you can read it in 30 seconds. | That the conversation text itself is anonymous — a research idea can identify its author. |
| 2 | **Synthetic gold set.** Every trace in the benchmark's gold set is written by us, not taken from a real student, so no human-subjects review was needed for today's build. | That synthetic traces are as realistic as real ones; that is the known cost of this choice. |
| 3 | **Consent before logging, opt-in not opt-out.** A real conversation is kept only if the student ticks a box that says what is kept, for how long, and who sees it; default is "not kept". | That we have an IRB approval — we do not, and we will file for an exempt determination under 45 CFR 46.104(d)(2) before the first real trace. |
| 4 | **"This is a hint. Verify it." on every turn**, in the interface, not buried in terms. | That the hint is correct. |
| 5 | **Citation-or-silence on factual claims.** A factual assertion ships with a resolvable source, or the model says it cannot source it. Our groundedness benchmark is the test of this, and we report its failure rate, not just its pass rate. | That a resolving link is a verified claim — a DOI that resolves proves the paper exists, not that it says what we said. |
| 6 | **You are talking to a machine**, said plainly on first contact. This is the EU AI Act transparency duty, live since August 2026. | Any human-expert framing; no persona that implies a person. |
| 7 | **Stuckness is inferred from behaviour, never from affect** — turns taken, hints requested, scoop switched. No sentiment, frustration or emotion detection, ever. | Not a design preference: emotion recognition in education institutions is in the EU AI Act's *prohibited* tier (effective Feb 2025). |
| 8 | **An explicit "what this is not for" statement**, shown at sign-up: not for answers, not for grading, not for assessment, not for clinical/legal/safety decisions, not for writing your paper, not a substitute for your advisor. | That we can stop misuse; only that we name it. |
| 9 | **The "how many tries until it gives the answer" number is published, including when it is bad.** An adversarial-pressure benchmark whose result we report either way. | That the number is zero. |

### 4.2 The three that cost nothing and buy the most, if the team can only do three

1. **Item 5 (citation-or-silence) with the failure rate shown.** It converts the biggest technical risk
   (hallucinated sources sending a researcher down a dead end) into a measured, reported quantity. A number
   with its denominator beats any assurance.
2. **Item 3 (consent-gated logging, synthetic by default).** It is the only item that makes the legal analysis
   in section 1 *true rather than aspirational*: with a synthetic gold set and no real traces, FERPA, the
   Common Rule and the state statutes are all genuinely moot today, and the team can say so without hedging.
3. **Item 7 (no affect detection).** One sentence, zero engineering cost, and it is the only item on the list
   that corresponds to an outright legal prohibition rather than a risk. It also shows the judge the team
   read past the headline.

### 4.3 How to answer the three questions a judge will actually ask

- *"How do you know your hints are good?"* — "We don't assume it. We measure it four ways, and one of the
  four is adversarial against ourselves: how many turns of pressure until the model stops hinting and just
  gives the answer. We report that number whichever way it comes out."
- *"What if the hint is wrong?"* — "Then the student loses hours, and that is the cost we take most
  seriously, because a bad direction is more expensive than a bad answer — you can check an answer, you
  can't cheaply check a direction. Three defences: every factual claim carries a source or is withheld; the
  interface says 'this is a hint, verify it' on every turn; and we give directions plural, not a single path,
  so the student is choosing rather than following."
- *"Isn't this just cheating with extra steps?"* — "The opposite is our whole design, and we built a
  benchmark to prove we mean it rather than to assert it. If the model can be talked into the answer in
  three turns, our own benchmark says so publicly."

## 5. Footers: walls met, agent-directed text, absence claims, what to chase next

### 5.1 Walls met — host, what it showed, what was used instead (all one try, no retries, no mirrors)

| Host | What it showed | Used instead |
|---|---|---|
| `www.hhs.gov` | HTTP 403 "Access Denied" on `/robots.txt` (Akamai edge) | Common Rule text from the Federal Register's own raw text, 82 FR 7149 |
| `uscode.house.gov` | HTTP 200 on robots but every section URL returned "Page Not Found"; the site itself says it "is currently operating in a temporary format" with "some website features and functionality … temporarily unavailable" | GovInfo (`www.govinfo.gov`), the Government Publishing Office's own site, for 15 U.S.C. §§6501–6502 |
| `www.govinfo.gov` CFR packages | `CFR-2023/2024-title45-vol1-sec46-104.htm` both returned GovInfo's "Page Not Found" (the package/granule naming for 45 CFR 46 was not resolved in the time box; this is a path problem, not a wall) | Federal Register raw text of the 2017 Common Rule final rule |
| `leginfo.legislature.ca.gov` | Cloudflare "Just a moment…" JavaScript bot check, HTTP 403, on `/robots.txt` itself | Nothing — California SOPIPA left explicitly unverified in §1.3 |
| `www.nysenate.gov` | Permissive robots file, then HTTP 403 on `/legislation/laws/EDN/2-D` | Nothing — NY Ed Law §2-d left explicitly unverified in §1.3 |
| `apnews.com` | Robots file lists `anthropic-ai`, `ClaudeBot` and `Claude-Web` under `Disallow: /` — **barred, not fetched** | EdSurge and LA School Report for the LAUSD story |
| `www.latimes.com` | `User-agent: ClaudeBot / Disallow: /` — **barred, not fetched** | as above |
| `techcrunch.com` | `anthropic-ai` and `ClaudeBot` under `Disallow: /` — **barred, not fetched** | as above |
| `edsource.org` | HTTP 403 on `/robots.txt` | as above |
| `www.the74million.org` | Already on our barred list (`Content-Signal: ai-train=no`) — **not fetched** | `www.laschoolreport.com`, whose own robots file is permissive and returned no `Content-Signal` header on 2026-12-12 (noted in §2.1 that the outlet is published in partnership with The 74) |
| `eur-lex.europa.eu`, `europarl.europa.eu`, `artificialintelligenceact.eu` | On our standing barred list — **not fetched** | `digital-strategy.ec.europa.eu`, the European Commission's own framework page, which is a **summary of** the Act, not the Act |
| `pnas.org`, `nature.com`, `ssrn.com`, `eric.ed.gov`, `cell.com` (Patterns) | On our standing barred list — **not fetched** | OpenAlex API record for the PNAS abstract; arXiv preprints for the rest |

**Hosts read successfully, robots checked first, no AI-use restriction found on 2026-12-12:**
`studentprivacy.ed.gov` (permissive robots; served the full text of 34 CFR Part 99),
`www.govinfo.gov` (USCODE packages),
`www.federalregister.gov` (documented public JSON API plus `raw_text_url`),
`digital-strategy.ec.europa.eu`,
`www.edsurge.com`, `www.laschoolreport.com`, `export.arxiv.org`, `arxiv.org/pdf`, `api.openalex.org`.

**Technique note worth keeping:** `studentprivacy.ed.gov/ferpa` serves the **entire text of 34 CFR Part 99**
on one page. That is the single best non-barred route to FERPA's regulatory text now that `ecfr.gov`
redirects and `www.ed.gov` 403s. `curl -sL … && pdftotext -enc UTF-8` recovered the Liang et al. results
section cleanly from the arXiv PDF.

### 5.2 Agent-directed text met

**None encountered.** No page, API record or tool wrapper read in this run contained text addressed to an AI
agent, asked for a key or credential, or attempted to change the instructions. One thing worth naming
because it is adjacent: the `WebSearch` tool returned a model-written narrative digest of the LAUSD story
rather than page text. That is a `SUMMARY`, it was used only to find candidate URLs, and **nothing was
quoted from it** — the two LAUSD sources were then fetched and read directly.

### 5.3 Absence claims made in this report, with the second measure

| Claim | Measure used | What that measure cannot represent | Second measure run | Status |
|---|---|---|---|---|
| COPPA does not apply | Statutory definition of "child" (15 U.S.C. §6501) read at source | A rule-level expansion of scope since the statute | Read the current COPPA Rule's "directed to children" definition in the 2025 amendments (90 FR 16918) — a different *kind* of source (agency rule, not statute) | **Verified**, with the actual-knowledge path named as the residual |
| State student-privacy laws don't reach undergraduates | Attempted direct fetch of two state-legislature sites | A general consumer-privacy act that covers an adult student as a consumer; 40-odd other state student-privacy statutes | **Not run** — both sites walled, time box | **Held as UNVERIFIED and labelled as such in §1.3.** Do not assert on stage |
| Zikelato is outside the EU AI Act education high-risk tier | European Commission's own description of the category | The Act's own Annex III wording and the Article 6(3) derogation, which is what a regulator would actually apply | **Not run** — all three official text hosts barred | **Presented as our reasoned reading, not a conclusion** (§1.4) |
| No study has tested hint quality across writer fluency | arXiv title/abstract search on AES-fairness terms | AIED / EDM / LAK conference papers, ERIC grey literature, dissertations | A second arXiv search on tutoring+hints+randomized terms — **same kind of measure, so this does not count as a second measure** | **"Not found by two arXiv searches"**, explicitly weak; ERIC API `NOT-SEARCHED` |
| No study measures the cost of a wrong research *direction* vs a wrong *answer* | arXiv searches | CHI / CSCW human-computer-interaction venues, information-seeking literature | **Not run** | **"Not found by", weak** (§3.2) |
| No evidence hint-shaped help protects skill acquisition in open-ended research over months | arXiv searches | Longitudinal education research in ERIC-indexed journals | **Not run** | **"Not found by", weak** (§3.4) |

### 5.4 What we would chase with another hour, ranked

1. **The ERIC public API** (`https://api.ies.ed.gov/eric/?search=…`) for the three weak absence claims in
   §5.3. It is the one non-barred channel into education-specific literature, and it would either kill or
   confirm the "nobody has tested this" framing that §2.3 offers the team as a contribution. Highest value
   per minute by a wide margin.
2. **45 CFR 46.104(d)(2) in its codified form**, from the right GovInfo granule path, so the exemption is
   quoted from the CFR rather than from the 2017 final rule's preamble text.
3. **One state statute actually read** — a state legislature site that is not Cloudflare-walled (Illinois,
   Colorado) — so §1.3 can say something verified instead of nothing.
4. **The PNAS correction** (doi:10.1073/pnas.2518204122) through a non-barred route, because §2.2's three
   percentages are the team's best citation and we do not know what the correction changed. Crossref metadata
   would at least say what kind of correction it is.
5. **The fairness magnitudes in Yang et al. (arXiv:2401.05655)** from the PDF, so §2.3 item 4 carries a number
   instead of a design description.
6. **An IRB's own public guidance page** from a university (a non-barred `.edu`) on whether product-evaluation
   logging counts as research, because that is the judgment call the team will actually face and institutional
   practice varies more than the regulation does.

## THE SLIDE

> **Responsible AI: we claim less, and we measure it**
>
> **Our users are adults.** COPPA is out — "child" means under 13 (15 U.S.C. §6501). FERPA binds
> *universities*, not vendors; it reaches us only by contract (34 CFR §99.31(a)(1)(i)(B)). The EU AI Act's
> education high-risk tier is about access and exam scoring. **We score, grade and gate nothing.**
>
> **What we did anyway:**
> - Synthetic gold set — no real student traces, no IRB shortcut.
> - Opt-in logging. No names, no emails.
> - Citation-or-silence, and we publish the failure rate.
> - "This is a hint. Verify it." Every turn.
> - No emotion detection — prohibited in EU education, not merely unwise.
>
> *A research idea is unpublished work. We treat the log accordingly.*

*(116 words including the title line.)*

### Three sentences to say aloud if a judge pushes

1. "The honest version is that almost none of the education-privacy law people expect applies to us — our
   users are adults who choose the tool themselves — so instead of claiming compliance we went looking for
   the risks that *are* real for a research tool, and the biggest one is that a confidently wrong hint costs
   a student weeks, which is why every factual claim ships with a source or doesn't ship."
2. "The under-discussed risk is that a research idea is unpublished and competitively sensitive, so our
   conversation log is closer to a lab notebook than to a search history — that is why logging is opt-in, the
   gold set is synthetic, and there is no name or email in the schema."
3. "Where we don't know, we say so: we could not read the EU AI Act's own text today, so our
   classification is our reasoned reading of the European Commission's description of the category, not a
   legal conclusion — and if a university ever adopts us, their FERPA contract governs, not our terms."
