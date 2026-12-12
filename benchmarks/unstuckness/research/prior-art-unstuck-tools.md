# Prior art: tools that help researchers and students get unstuck

**Version 1, 2026-12-12 17:09 UTC, by the zikelato-helper session. Reading time: 12 minutes (bite).**
Replaces v0. Built from three research units whose files hold every number with its source passage:
`C:\Temp\zikelato-helper\units\A-literature-tools.md`, `B-withholding-evidence.md`, `C-creativity-support-tools.md`.
Nothing here rests on our own briefs.

**Read tags** say how each claim's source was actually read: **FULL** = the relevant passage of the full text;
**ABSTRACT** = abstract only; **PAGE** = the product's own web page; **SUMMARY** = a search engine's digest
(not quotable); **NOT-OPENED** = could not be read.
**Two terms used throughout.** *d* (Cohen's d) = the gap between two group means, counted in standard
deviations: 0.2 is small, 0.5 medium, 0.8 large. *RCT* = randomised controlled trial: people are assigned to
conditions by chance, so a difference in outcome can be credited to the condition.

## 1. The answer in one paragraph

About 55 tools and papers were read. They fall into three families, and Zikelato sits in the gap between them.
**Literature assistants** (Elicit, Consensus, Scite, ResearchRabbit, Connected Papers, Semantic Scholar) hand
over papers, tables and syntheses; none is described by its maker as withholding anything, and what gets
measured is whether the output is correct. **Socratic tutors** (Khanmigo, the study modes of ChatGPT, Claude
and Gemini, the "GPT Tutor" of the Bastani trial) do withhold, but on school problems with one right answer.
**Ideation tools** (CoQuest, IdeaSynth, Scideator, the TRIZ assistants) work on open-ended problems but almost
all generate the ideas for the user. A tool that **withholds, on open-ended research problems, for
undergraduates, with the student choosing the kind of nudge**, was not found. The evidence on withholding is
real and **narrower than the pitch**: hints remove a measured harm and questions keep ideas the student's own,
but in no study read did a hint-giving AI beat working alone on a later unassisted test.

## 2. The three families

### 2a. Literature assistants: they answer (detail: unit A)

| Tool | What it does mechanically | What is measured, and by whom | Read |
|---|---|---|---|
| **Elicit** | Searches a paper index, has an LLM (large language model) screen each paper against inclusion rules, then extracts chosen fields into a table, each value linked to its source quote | Vendor: "99.5% sensitivity" on full-text screening (sensitivity = share of truly relevant papers it keeps). Independent: extraction matched a human fully or better in 50% of cases and "partially" in 45.7% (20 trials, PMC12462964); 4% of extractions had no basis in the paper (PMC12257877) | PAGE; FULL |
| **Consensus** | Hybrid keyword-plus-meaning search over "400M+" sources, re-ranking, then LLM summaries; for yes/no questions a "Consensus Meter" tallies what the top 20 papers say | Vendor only: "will incorrectly classify results 10% of the time", no method given | PAGE (its blog) |
| **Scite** | For every citation of a paper, shows the citing sentence and labels it supporting, contrasting or mentioning | Independent: on 98 citations, Scite found 2 supporting where humans found 42; F-measure 0.0 to 0.58 (Bakker 2023, DOI 10.18060/26528; F-measure combines misses and false alarms into one 0-1 score) | ABSTRACT |
| **ResearchRabbit**, **Connected Papers** | Start from seed papers; walk the citation graph (who cites whom, whose reference lists overlap) and draw a map of related work | Nothing on the pages read. Connected Papers' page could not be read | PAGE; SUMMARY |
| **Semantic Scholar** | One-sentence "TLDR" summaries; "Ask This Paper" answers a question from one paper with supporting quotes; skimming highlights labelled Goal / Method / Result | Usability studies with 300+ participants (arXiv 2303.14334); no accuracy figure given for Ask This Paper | PAGE; ABSTRACT |

**The mechanism they share:** they lower the cost of finding and reading. Being stuck is often not a retrieval
problem: the student has the papers and cannot see the next move. None takes the student's own half-formed
idea as the object to work on. An effect of any of the six on the user's own thinking was **not found by one
web search** (a single measure; education journals would be missed). Two things worth borrowing: Elicit scores
its own benchmark with a rubric and three averaged LLM judges (a precedent for our judge), and "confabulation
rate" is the literature-tool name for what our groundedness benchmark measures.

### 2b. Socratic and hint-giving tutors: they withhold, on right-answer problems (detail: unit B, Part 1)

| Tool | How it withholds | Outcome evidence | Read |
|---|---|---|---|
| **ChatGPT study mode**, **Claude learning mode**, **Gemini Guided Learning** | A system prompt or tuned model that asks, hints and prompts reflection "instead of providing answers outright" (OpenAI's wording) | **None of the three product pages reports a learning outcome** | PAGE |
| **Khanmigo** (Khan Academy) | "Configured to coach rather than give answers" | Two-year cluster-randomised trial, 18 Tennessee middle schools (NBER working paper w35620, 2026): 0.06 to 0.08 standard deviations a year, gains that "resemble those from Khan Academy practice without AI assistance"; the median student messaged the tutor on a third of practice days | ABSTRACT (via RePEc; the paper itself NOT-OPENED) |
| **LearnLM** (Google) | Tuned to follow whatever teaching style the system prompt states, so withholding is a setting | Trial, N = 165, five UK schools, every message approved by a human tutor: 66.2% vs 60.7% success on later novel problems against human tutors alone (arXiv 2512.23633) | ABSTRACT |
| **Tutor CoPilot** | Suggests expert moves to *human* tutors | RCT, 900 tutors, 1,800 pupils: +4 percentage points mastery; tutors asked more guiding questions and gave the answer away less (arXiv 2410.03017) | ABSTRACT |
| **CodeHelp**, **CS50 Duck** | Guard-railed help for programming students "without directly revealing solutions" | Usage and perceptions only; no learning outcome (arXiv 2308.06921). CS50 Duck paper NOT-OPENED | ABSTRACT |

### 2c. Ideation and creativity-support tools: open-ended, mostly generating (detail: unit C)

| Tool | Gives or withholds | Evaluation | Read |
|---|---|---|---|
| **CoQuest** (arXiv 2310.06155) | Gives research questions | 20 researchers: generating several at once felt more creative (3.78 vs 3.18 of 5, p = .015) | FULL |
| **IdeaSynth** (2410.04025) | Gives variations and literature-grounded feedback on an idea split into facets | N = 20: more alternatives explored (rating 5.40 vs 3.65); the paper says idea quality was not evaluated | FULL |
| **Scideator** (2409.14634) | Gives ideas by recombining facets of papers, then checks novelty | N = 22: self-reported creativity support 70.5 vs 61.0 of 100 | FULL |
| **PersonaFlow** (2409.12538) | Simulated experts critique the idea, and also propose research questions | 21 + 10 participants; perceived creativity and agency | FULL (numbers unverified) |
| **Analogical search engine** (2205.15476), **BioSpark** (2503.09838) | Give source material from a distant field; the transfer is left to the user | 8 graduate researchers: 53 "creative adaptation" ideas from analogy papers vs 10 from keyword papers | FULL |
| **Supermind Ideator** (MIT, 2311.01937) | Gives ideas through named "moves" the user picks (zoom in, zoom out, analogise) | Think-aloud with 40 professionals, no numbers. **Nearest ancestor of the scoops in form, not in withholding** | FULL |
| **AutoTRIZ, TRIZ-GPT, TRIZ Agents** (2403.13002, 2408.05897, 2506.18783). TRIZ, the "theory of inventive problem solving", restates a problem as a clash between two requirements and looks up which of 40 inventive principles resolved that clash in past patents | The LLM runs the method and hands over a solution report | **No user study**: textbook cases and case studies | FULL / ABSTRACT |
| **SCAMPER tools** (a checklist of seven idea-transforming verbs: Substitute, Combine, Adapt, Modify, Put to another use, Eliminate, Reverse) | - | An LLM SCAMPER tool with a user study was **not found by three searches** (arXiv abstracts, PubMed, and the full text of a 61-study review, arXiv 2503.00946) | - |
| **Thinking Assistants** (2312.06024) | **Withholds**: asks reflective questions informed by expert knowledge | N = 80, four conditions: questions with expert content produced more reasoning than questions alone, advice alone, or a diary (F(3,72) = 13.25, p < .001). Questions alone "weren't really going anywhere" (participant). Self-ratings showed no difference | FULL |
| **Provocations** (2501.17247) | Adds critiques on top of an AI suggestion | n = 24: qualitative gain; questionnaires found no difference | FULL |
| **Oblique Strategies card deck** vs ChatGPT (2402.01536) | The deck gives a cryptic nudge, never an idea | N = 36: with ChatGPT different people's ideas converged, and users claimed 48% of the credit vs 64% with the deck (p = 0.003) | FULL |

Across 15 of these papers read in full, a search of the text for any measure of what the user could do
afterwards *without* the tool found none. Every result is performance while assisted, or self-report.

## 3. Has anyone measured that withholding helps? (detail: unit B, Part 2)

**Yes. Three findings, in order of how directly they bear on Zikelato.**

| Study | Who, and what was compared | Tested later WITHOUT the tool? | Result for the withholding arm | Read |
|---|---|---|---|---|
| **Maier et al. 2025** (arXiv 2510.23324) | 486 adults improving an idea (new uses for car sensors); replicated with 640. LLM that **asks questions** vs **gives tips** vs **rewrites the idea** vs plain chat vs no AI | No | Questions: idea quality d = 0.36 over no AI (0.49 in the replication). Tips: d = 0.13, not significant. Rewriting: d = 0.55, but it cut diversity (questions vs rewriting d = 0.76) and ownership (d = 0.57). Questions cost effort: workload 60.0 vs 40.9 | FULL |
| **Bastani et al. 2025**, *PNAS* (PMID 40560616) | About 1,000 Turkish high-school maths students, by classroom: hint-only GPT-4 tutor (with teacher-written hints and the answer key in its prompt) vs plain GPT-4 vs no AI | **Yes**, closed-book exam | Practice with the tool: +127% (plain GPT-4: +48%). Exam without it: plain GPT-4 **-17%** vs no AI; hint tutor -0.004, "essentially eradicated ... though we still do not observe a positive effect" | FULL |
| **Kumar et al. 2025**, CHI (arXiv 2410.03703) | 1,100 adults on two creativity tests; LLM **guidance** (strategies, nudges, told not to give the solution) vs LLM **answers** vs no AI | **Yes**, unassisted rounds | The guidance arm did **worse than no AI in both experiments** (word-association task: -10.6 points, 95% interval -18.6 to -2.7, p = 0.005; alternative-uses task: p = 0.009). The answer arm equalled no AI. Guidance was a static list, not an adaptive dialogue | FULL |
| **Ahtisham et al. 2026** (arXiv 2609.38346) | 1,260 real sessions with a guard-railed chemistry tutor; observational | No (next turn) | Each extra stuck turn cut the odds of recovering by 12.7%. Questions lost value as the impasse deepened (odds ratio 0.78 per turn); naming the error gained (1.14). After a failed question, repeating it: 28.1% recovery; addressing the error: 39.8% | FULL (definitions); ABSTRACT (numbers), cross-checked by deep-briefs' full-text read |
| **Sinha & Kapur 2021** (DOI 10.3102/00346543211019105) | 53 studies: try the problem first, then be taught, vs taught first (no AI) | Yes | Struggle-first wins (g = 0.36, a d-like measure), **but reverses for domain-general skills**. And the design is delay, then tell; never "never tell" | ABSTRACT |

**What this adds up to**
1. **Withholding is protective.** Unrestricted answers made students worse once the tool was gone; hints
   removed that harm. (One large RCT, and the hint arm was bundled with an answer key and teacher hints.)
2. **Withholding is not shown to teach more than working alone.** Head to head on an unassisted test, the
   withholding arm tied (Bastani) or lost (Kumar, twice).
3. **For ideas made with the tool, questions work and tips do not.** The arm most like a "hint" (tips) did not
   beat no AI. The arm that worked asked the person to elaborate. Questions with domain content behind them
   beat bare questions (Thinking Assistants).
4. **Withholding backfires when the student stays stuck**, when guidance is generic, and when students simply
   stop opening the tool (Khanmigo).

**Not found:** a controlled test of hints versus answers for undergraduates on open-ended research questions,
with an unassisted follow-up. Searches: two arXiv abstract queries (0 and 1 off-topic result) and one PubMed
query (3 results, 1 relevant: a dental-school trial where a Socratic LLM tied an instructor, PMID 42423313).
These miss papers that say "brainstorming" or "inquiry", venues outside arXiv and PubMed (ACM, education
journals, the ERIC index), and theses.

## 4. What Zikelato does that none of these do

Stated as "not found in what was read", not "nobody has done it". The searches are listed in section 7.

1. **It applies the tutor's restraint to the ideation tools' territory.** Withholding tools work where "the
   answer" is defined. Open-ended tools mostly generate. The two published exceptions that withhold on
   open-ended thinking are Thinking Assistants (choosing a research direction; N = 80) and Maier's question
   mode (generic ideation), and neither is built for a student stuck mid-project.
2. **The student picks the kind of nudge.** Each scoop has a published relative, but no tool read offers them
   as a menu:

   | Scoop | Nearest prior art | Its evidence | Its warning |
   |---|---|---|---|
   | connect | Analogical search; Scideator's recombination | 53 vs 10 creative-adaptation ideas (N = 8) | Both *hand over* the connection; hinting at one without naming it is untested |
   | support | Thinking Assistants' expert-informed questions | More reasoning than any other arm (N = 80) | Questions need domain content behind them |
   | surprise | Oblique Strategies cards; far-field analogies | The deck kept ideas diverse and owned (N = 36) | Unfamiliar material is often rejected early: a surprise needs a bridge back |
   | challenge | Provocations; PersonaFlow's expert critiques; "AI should challenge, not obey" (arXiv 2411.02263, an essay) | Qualitative only at n = 24 | Showing a concrete example causes fixation on it (arXiv 2403.11164, N = 60) |

3. **It measures the thing it claims.** No ideation tool read measures whether a stuck person became unstuck,
   and none tests the user afterwards without the tool. Only tutoring research measures answer-leaking and
   recovery from an impasse. Zikelato's unstuckness judge, tries-until-the-answer-leaks count and groundedness
   check are a contribution in themselves.

## 5. The judge's likely objection, and the honest answer

**Objection.** "Hints instead of answers sounds right. Where is the evidence it works? A two-year trial found
students barely used Khan Academy's Socratic tutor. A 1,100-person experiment found coach-style guidance left
people *worse* at unassisted creative tasks than no AI at all. In the best classroom trial the hint tutor only
tied with no AI. Why would an undergraduate not just open a normal chatbot?"

**Honest answer.**
- **You are right about skill, and we do not claim it.** No study shows a hint-giving AI beating unaided work
  on a later unassisted test. What is shown: answer-giving AI did measurable harm (-17%) and hints removed it;
  and an AI that asks questions improved ideas (d = 0.36, replicated at 0.49) while the ideas stayed diverse
  and the person's own, where an AI that rewrites them gained more quality at the cost of both. For a research
  student, ownership is the product: it is their thesis, and they must defend it alone.
- **The evidence tells us which kind of withholding to build.** Questions, not tips. Questions that carry
  domain content, not generic prompts (the Kumar guidance arm that backfired was a static list of strategies).
  So each scoop should be checked: does it ask, or does it tell?
- **The known failure mode is designed for.** Questions lose value the longer someone is stuck (28.1% recovery
  when a failed question is repeated, 39.8% when the error is named). So the tool needs an escalation rule:
  after N failed hints, say what is wrong, still short of the answer. And the benchmark should record *how
  many turns* the student stayed stuck, not only where they ended.
- **Engagement is a risk we name.** Letting the student choose the scoop is our bet against the Khanmigo
  problem: they ask for the help they want instead of being quizzed. It is a hypothesis, and the team's manual
  traces are its first test.
- **This is why the project is a benchmark, not a slogan.** The literature has no instrument for "unstuck" on
  open-ended problems and no unassisted follow-up for any ideation tool. Ours would show whether the design
  works, including if it does not.

**The experiment that would settle it** (for the "what next" slide). Randomise undergraduates who bring a real
stuck point to (a) Zikelato, (b) the same model with no withholding, (c) no tool; 20 minutes; then, **without
any tool**, a written next-step plan scored blind by a mentor, plus idea ownership and whether they acted on it
within a week. If hints work, (a) beats (c) on the unassisted plan and beats (b) on ownership; if (b) wins the
plan and ties on ownership, withholding is not earning its cost. About 40 students per arm detects d = 0.65 at
the usual 80% power (rule of thumb for two groups: 16 / d squared = 38 per arm). Cost: one afternoon per cohort.

## 6. Five things the evidence asks of the product and the benchmark

1. Audit each scoop's replies as **question / tip / answer**; the literature supports the first.
2. Give hints **domain content** (a named concept, a specific paper's finding), not only "have you considered".
3. Add an **escalation rule** keyed to impasse depth, and log depth in every trace.
4. Judge **transcripts, not satisfaction**: in Thinking Assistants the gain showed in observed reasoning while
   self-ratings showed nothing; in Bastani students' self-reports were "overly optimistic".
5. Add one **unassisted** item to the protocol (what the student writes next, alone). It is the measurement no
   ideation tool in this review has.

## 7. Searches behind the "not found" claims

- **Coverage.** Unit A: 6 products and 6 studies. Unit B: 11 products and 11 controlled studies. Unit C: 24
  ideation tools and studies. About 55 distinct items after overlap.
- **Indexes and channels.** arXiv (about 75 title queries, abstract queries, and full text as HTML); PubMed and
  PubMed Central through NCBI's API; Europe PMC full text; Crossref; product pages fetched directly;
  web searches for discovery (their digests were never used as sources).
- **Not covered.** The ACM Digital Library (the main home of human-computer interaction papers; reached only
  through arXiv copies), education journals and the ERIC index, Google Scholar, theses, non-English work, and
  tools with no paper and no readable page. A systematic review was not attempted.

## 8. Refused / walls / unverified

- Could not be read: scite.ai (its robots file bars our client except one summary file); Connected Papers
  (script-built page); nber.org (Khanmigo trial read as its abstract on RePEc); direct.mit.edu (403: Scite's
  own paper is abstract-only); dl.acm.org (not attempted); supplements of Bastani and of Kestin (the Harvard
  physics tutor, PMID 40537565, whose main text does not say whether it withholds).
- Unverified: PersonaFlow's statistics; the unit of analysis in Kumar's second experiment; effect sizes in
  Doshi & Hauser 2024 (PMID 38996021).
- The OpenAlex API's response invites an AI agent to request an API key with its user's email. Not acted on.
  No sign-ups, forms, contact or publication by any unit.
