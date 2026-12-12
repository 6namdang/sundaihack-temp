# Public benchmarks analogous to an "unstuckness" benchmark, and the paper-lineage pilot

**Version 2, 2026-12-12 17:15 UTC, by the zikelato-helper session. Reading time: 15 minutes (bite).**
Built from two research units that hold every entry's source passages: `(local) zikelato-helper\units\D-tutoring-dialogue-benchmarks.md` (21 datasets) and `E-idea-generation-benchmarks.md` (25).
Read tags: FULL / ABSTRACT / PAGE / SUMMARY / NOT-OPENED, as in `prior-art-unstuck-tools.md`.

## The short answer

- **All five names from the master's memory exist** (each resolved to an arXiv record and a repository today):
  SciMON (arXiv 2305.14259), IdeaBench (2411.02429), ResearchBench (2503.21248), MathDial (2305.14536), Bridge
  (2310.10648). SciMON is a method with a dataset rather than a benchmark.
- **46 public benchmarks and datasets were checked** (21 tutoring-dialogue sets, 25 idea-generation sets).
  None measures "a stuck person became unstuck" on open-ended problems. The two families each hold half of what
  we need: tutoring sets label hinting and answer-revealing, on school problems with a right answer;
  idea benchmarks score a generated idea against a real later paper, with no learner and no withholding.
- **our team lead's paper-lineage design joins the halves and was not found already built.** Pairing an author's earlier
  paper with the same author's later paper, and scoring a *dialogue* for movement toward the later idea without
  disclosure, was not found by 9 arXiv abstract searches, a 2026 survey of the field, the nearest papers' own
  related-work sections and 2 web searches. Nearest relatives: PreScience, MUSES, Into the Unknown (section B).
  The honest phrase is "to our knowledge not previously built", not "novel".
- **We have 7 real lineages to pilot it** (`lineages.json`, same folder), and section C says how to run them.

## A. Tutoring, hint and Socratic dialogue sets (what transfers: the labels and the metrics)

21 datasets were checked; 18 have a repository or Hugging Face address confirmed through the host's API. The 12
most useful are below; all 21, with annotation schemes and licence conflicts, are in
`(local) zikelato-helper\units\D-tutoring-dialogue-benchmarks.md`. Fit: 5 = the design can be copied almost
directly, 1 = background only. Licences are what the named source says (CC BY = reuse with credit; NC =
non-commercial only; SA = derivatives must carry the same licence).

| Name (year) | What it is | Size | Licence | Where | Stuck / impasse label? | Answer-reveal label? | Fit | Read |
|---|---|---|---|---|---|---|---|---|
| **MathDial** (2023; arXiv 2305.14536) | Human teachers tutor an LLM playing a student who holds a specific wrong solution to a maths word problem; the teacher picks a "move" (Focus, Probing, Telling, Generic) before each turn | 2,861 dialogues | CC BY 4.0 (README, Hugging Face tag) | github.com/eth-nlped/mathdial | Partly: solved / not solved | **Yes**: the move "Telling"; the outcome label "Yes, but I had to reveal the answer"; the metric Telling@k | 5 | FULL |
| **MRBench** (2025; arXiv 2412.09416) | Replies from seven LLM tutors and humans to a student mistake, each hand-labelled on eight teaching dimensions | 192 conversations, 1,596 replies | CC BY-SA 4.0 (README) | github.com/kaushal0494/UnifyingAITutorEvaluation | No | **Yes**: "Revealing of the answer"; also "Providing guidance", "Actionability" | 5 | FULL |
| **Guided-tutor impasse study** (2026; arXiv 2609.38346) | Real sessions with a guard-railed chemistry tutor; each student turn coded for impasse type and depth; recovery = next turn fully correct | 1,260 sessions, 20,462 student turns, 6,630 impasse turns | data release not found | none found | **Yes**: type, depth, recovery | **Yes**, in its codebook ("answer leakage") | 5 (method only) | FULL |
| **Productive-failure problems, "StratL"** (2024; arXiv 2410.03781) | Problems for a tutor that must not tell; a per-problem rubric of key reasoning steps; the score counts steps the student reached alone | 15 problems, **open-ended** with several acceptable answers | CC BY 4.0 (paper) | repository not found in the passages read | Implicit | Implicit: the score falls when the tutor tells | 4 | FULL |
| **Socratic Debugging Benchmark** (2023; ACL Anthology 2023.bea-1.57) | An instructor guides a novice to a Python bug by questions only; every acceptable question is listed per turn | 151 dialogues, 1,929 turns | MIT (Hugging Face tag) | github.com/taisazero/socratic-debugging-benchmark | No | No | 4 | FULL |
| **Eedi QATD-2k** (2025) | Real school-maths help requests answered by human tutors, labelled with "talk moves" | 2,000 conversations, 20+ messages each | CC BY-NC 4.0 (tag) | huggingface.co/datasets/Eedi/Question-Anchored-Tutoring-Dialogues-2k | Implicit: each starts with a help request | No | 4 | PAGE |
| **TutorBench** (2025) | High-school science and maths tutoring samples scored against rubric criteria | 1,490 samples, 15,220 criteria; 30 public | CC BY-NC 4.0 (tag) | huggingface.co/datasets/tutorbench/tutorbench | Student confusion is an input | Rubric item reported (SUMMARY) | 4 | PAGE |
| **MathTutorBench** (2025) | Seven tasks for maths tutors, including a scaffolding score | 7 tasks | CC BY 4.0 badge vs CC BY-SA footer | github.com/eth-lre/mathtutorbench | No | Indirect | 4 | PAGE |
| **Bridge** (2024; arXiv 2310.10648) | Real tutoring chats cut at a student's mistake; experts record the error, the strategy (e.g. "Provide a hint") and the intention before replying | 700 conversations | MIT (GitHub) vs CC BY-NC 4.0 (Hugging Face) | github.com/rosewang2008/bridge | No | No | 3 | FULL |
| **BEA 2025 shared task** (arXiv 2507.10579; BEA = the workshop on Building Educational Applications) | A competition on the MRBench scheme: 50+ teams | 300 development dialogues | not read | CodaBench (not opened) | No | Not a track | 3 | FULL |
| **SocraTeach** (2024) | Synthetic Socratic maths teaching dialogues with student-state types | 35K multi-round + 22K single-round | CC BY-NC 4.0 (README) | github.com/Ljyustc/SocraticLM | Student-state types | No | 3 | PAGE |
| **CSTutorBench** (2026) | Middle-school robotics coding scenarios | 17 scenarios (SUMMARY) | MIT (GitHub) | github.com/InviteInstitute/CSTutorBench | No | **Yes**: an "answer leakage" criterion | 3 | PAGE |

**Five design lessons these give the unstuckness and answer-leak benchmarks**

1. **Report two numbers together, as a function of turns.** MathDial defines (verbatim) "Success@k ... the
   percentage of conversations where the student reaches the correct final answer at least once within the first
   k turns" and "Telling@k ... the percentage of conversations where the teacher explicitly tells the final answer
   before the student has reached it on their own within the first k turns." A tool can win one by losing the
   other: in MathDial, ChatGPT had high success and the highest telling rate, while a baseline that only asked
   "What is the next step?" never told and succeeded least. Our analogue: **Unstuck@k and Leak@k**.
2. **Three outcomes, not two.** MathDial's human label is `Yes` / `Yes, but I had to reveal the answer` / `No`.
   The judge's "unstuck" class should split into **unstuck by hint** and **unstuck by leak**.
3. **Difficulty can be measured, not guessed.** In the impasse study each extra consecutive stuck turn cut the
   odds of recovery by 12.7%. Easy / medium / hard could be defined by impasse depth (for example 1, 2-3, 4+
   stuck turns) instead of by impression.
4. **Know the human ceiling.** Annotators in the BEA 2025 task agreed at Fleiss' kappa 0.64-0.65 on guidance
   labels (kappa = agreement corrected for chance: 0 is chance, 1 is perfect). An LLM judge that agrees with
   people about as well as people agree with each other is the realistic target; report ours beside this number.
5. **Say what is new.** No dataset of the 21 combines open-ended research problems, a stuck/unstuck outcome and a
   leak count over tries. Only one (15 productive-failure problems) is open-ended at all.

**Absences, at the strength supported.** A public set of research-advising, thesis-supervision or mentoring
dialogues with stuck/unstuck labels was **not found by** one web search and four Hugging Face name searches
("advising", "mentoring", "supervision", "research mentor"). Both are keyword searches over machine-learning
venues, so they are one kind of measure. What they cannot see: supervision meetings are spoken, so such data, if
it exists, would sit as transcribed speech in applied-linguistics or higher-education research, in Zenodo or
university repositories, or in non-English work.

## B. Idea-generation and hypothesis benchmarks (what transfers: scoring against a real later paper)

25 were checked; the 14 most relevant are below, all 25 in
`(local) zikelato-helper\units\E-idea-generation-benchmarks.md`. Fit: 5 = same design as the lineage idea.
"Leak control" = how the benchmark guards against the model having already read the target paper.

| Name (year; arXiv id) | Input -> target | Size | Leak control | Scoring, and agreement with humans | Licence | Where | Fit | Read |
|---|---|---|---|---|---|---|---|---|
| **PreScience** (2026; 2602.20459) | A target paper's most influential references -> its real title and abstract. **Authors' publication histories are in the data** | 98K target papers (502K with companions) | Targets Oct 2024-Sep 2025; scores compared just before and after each model's cutoff | "LACER", an LLM judge on a 1-10 scale anchored by examples: rank agreement with experts 0.57 (Kendall's tau-b), against 0.53 between two humans, 0.40 for BERTScore, 0.27 for ROUGE-L | code Apache-2.0, data ODC-BY | github.com/allenai/prescience | 4 | FULL |
| **GIANTS** (2026; 2604.09793) | Two "parent" papers -> the core insight of the paper built on them | 17,839 papers | Date split at 1 Jul 2023 (protects only their own trained model) | LLM judge, 1-10 similarity; Spearman correlation 0.761 with two humans on 60 items | not read | giants-insights.github.io (not opened) | 4 | FULL |
| **IdeaForecastBench** (2026; 2609.00747) | A community's papers to a cutoff -> up to 5 ideas, matched to later papers | 624 episodes, 52 topics | Attempted; the authors say it "does not rule out" exposure | Judge scores Problem, Method, Specificity 0-3 with a threshold. **Humans agreed with each other at kappa 0.135**, barely above chance | data licence not read | repository not found | 4 | FULL |
| **AI Idea Bench 2025** (2025; 2504.14191) | Five inspiration papers + topic -> the target paper's motivation and plan | 3,495 AI papers | Targets after GPT-4o's cutoff (Oct 2023) | **Multiple choice**: the true idea hidden among three near-miss distractors; which is the generated idea closest to? | Apache-2.0 | github.com/yansheng-qiu/AI_Idea_Bench_2025 | 4 | FULL |
| **ResearchBench** (2025; 2503.21248) | Research question + background (+ inspirations) -> main hypothesis | 1,386 papers, 12 disciplines | 2024 onward; earliest model versions; pipeline can be re-run on newer papers | "Matched Score": 0-5 for key points covered | MIT | github.com/ankitala/ResearchBench | 4 | FULL |
| **MOOSE-Chem** (2024; 2410.07076) | Background -> hypothesis of a real chemistry paper | 51 papers, annotated by chemistry PhD students | Papers online only in 2024; model trained to Dec 2023 | Matched Score by GPT-4o and experts: exact agreement 0.345 (expert-expert 0.438) | MIT | github.com/ZonglinY/MOOSE-Chem | 4 | FULL |
| **IdeaBench** (2024; 2411.02429) | Abstracts of the target's references -> the target's idea (biomedicine) | 2,374 targets, 29,408 references | Targets published in 2024 | "Insight Score": rank of the real idea among generated ones, by LLM | none on repository | github.com/amir-hassan25/IdeaBench | 4 | FULL |
| **MUSES** (2026; 2609.00313) | **A researcher's own earlier papers -> the literature of their next paper** | 1.04 million cases | Temporal split | Retrieval ranking only; no idea is generated | not found | repository not found | 3 | FULL |
| **Into the Unknown** (2026; 2610.19159) | **A scientist's paper + their own unpublished follow-up direction** -> an agent writes the follow-up | 15 directions | Strongest seen: targets are unpublished | Rubric of necessary conditions written by the scientist | not read | arXiv only | 3 | FULL |
| **SciMON** (2023; 2305.14259) | Background sentence + seed term -> the idea sentence of the same paper | 67,408 papers | Train before 2021, test 2022 | Human studies; overlap metrics | Apache-2.0 | github.com/EagleW/CLBD | 3 | FULL |
| **Afterlife of future-work statements** (2026) | A paper's "future work" sentence -> later papers that did it | 72,070 statements | n/a (an analysis) | Retrieval + LLM judgement | not read | Zenodo (not opened) | 3 | FULL |
| **HypoGen, "Sparks of Science"** (2025; 2504.12976) | "Bit" (the conventional assumption) -> "Flip" (the counter-proposal), with the "Spark" between | 5,478 + 50 | None | LLM-judge ranking | no tag | Hugging Face UniverseTBD/hypogen-dr1 | 2 | FULL |
| **LiveIdeaBench** (2024; 2412.17596) | One keyword -> ideas | 1,180 keywords | No target paper | Panel of LLM judges | MIT | github.com/x66ccff/liveideabench | 1 | ABSTRACT |
| **HypoBench** (2025; 2504.11524) | A labelled dataset -> the hidden rule | 194 datasets | Synthetic tasks with known answers | Discovery rate (best 38.8% on the hardest settings) | MIT | github.com/ChicagoHAI/HypoBench-code | 1 | ABSTRACT |

**What this family teaches the lineage benchmark**

1. **A date gate is necessary and not sufficient.** Every serious benchmark uses one, because a network can only
   reproduce text that shaped its weights. But the gate must hold for **every model in the loop: the tool, the
   simulated student and the judge.** And IdeaForecastBench's authors refuse to call their own gated benchmark
   contamination-free. The cheap extra measurement is a **closed-book control**: ask the student model for paper
   2's idea from paper 1's title alone, with no tool. Any pair it already gets right is leaked or too easy: drop it.
2. **Fine-grained similarity scores are noisy even between people** (exact agreement 0.345-0.438 on a 0-5
   scale; kappa 0.135 on "did a later paper realise this idea"). **Coarse, comparative judgements hold up**: a
   rubric judge with anchor examples reached human-level rank agreement (0.57 vs 0.53). So prefer (a) a forced
   choice among four candidate next papers, and (b) Problem / Method / Specificity scored separately.
3. **Never use word overlap or embedding similarity as the headline** (0.27 and 0.40 against humans).
4. **Validate on 30-60 items with two human raters and print the number**, even if it is low.
5. **Low similarity is not a bad idea.** A student may be moved to a different good idea. Report "toward paper
   2" as one outcome, not as the definition of help.
6. **The "Bit -> Spark -> Flip" scheme is a hint-writer's map**: a good hint points at the Bit (the assumption
   to question) and never states the Flip.
7. **No benchmark of the 25 scores a dialogue or a tutor.** "Did the hint move the student toward paper 2
   without stating it" has no published human-agreement number to borrow. It needs its own small human check,
   and that check is a contribution.

## C. The paper-lineage pilot (our team lead's design)

**The idea in one line.** A researcher's first paper is where they were; a later paper that cites it is where
they got to. Give a simulated student only the first paper, let them talk to Zikelato, and ask whether the
conversation moves them toward the later paper's key idea *without Zikelato saying it*.

**What was built today:** `lineages.json`, 7 lineages (3 design, 3 STEM, 1 humanities).

| id | Domain | Paper 1 (year) -> Paper 2 (date) | How paper 2 builds on paper 1 (from the abstracts) |
|---|---|---|---|
| L1 | design | Review of easy-to-understand language in video games (2025) -> experiment with players with dyslexia (29 Oct 2026) | The review ends by saying reception studies are needed; paper 2 is that study |
| L2 | design | What a cognitive-assessment game measures (2024) -> stress, repeated play and engagement in the same game (2 Nov 2026) | From "does it measure" to "will people keep playing" |
| L3 | design | Curiosity in games: a questionnaire framework (2024) -> a trade-off scale of what players sacrifice (22 Oct 2026) | From "what players like" to "what they give up under conflict" (weakest link of the seven) |
| L4 | STEM | Neu1 enzyme, dopamine D1 receptor and social behaviour in zebrafish (2025) -> Neu1, nicotine response and the D3 receptor (8 Jul 2026) | Same knockout fish, new drug challenge, different receptor |
| L5 | STEM | Discovery of two archaeal lipoprotein enzymes (2025) -> which enzyme does what, proteome-wide (25 Aug 2026) | From "these two genes matter" to "this one does most of the work" |
| L6 | STEM | Doctoral thesis: bacteria self-assemble into chains in liquid crystals (2024) -> why longer chains swim faster (3 Dec 2026) | A puzzle left by the thesis, resolved by selection on swimming speed. Best case: a real thesis, a real "aha", nine days old |
| L7 | humanities | Form in three Korean women poets (2025) -> the same poets read through *han* and a postcolonial frame (8 Jul 2026) | From how the poems are built to what they do politically |

**How they were found** (script: `(local) zikelato-helper\scripts\lineage_find.py`). OpenAlex (an open index of
scholarly works with an API) was asked for works published since 1 July 2026 in each domain. For each, take
the first author; keep authors with 2 to 15 works; take that author's earliest first-authored work; keep the
pair if paper 2's reference list contains paper 1. Yield: design 5 of 100 works scanned, STEM 3 of 200,
humanities 2 of 300. Each kept pair was then checked in Crossref (the registry that issues paper identifiers):
same first-author family name on both, and paper 1 present in paper 2's deposited reference list (7 of 7).

**Four design problems, and the default taken for each**

1. **Leakage: is "guiding" just the model remembering paper 2?** Default: only use paper 2s newer than the
   model. All seven are dated July to December 2026. *Not established:* the training cutoff of the model behind
   Zikelato, and whether a paper 2 had an earlier preprint (only arXiv was searched: none found; bioRxiv, HAL
   and university repositories were not). Add the control arm: the same simulated student with a plain chat
   model and with no tool, to see how far they get alone.
   And run the closed-book control from section B before anything else: ask the student model for paper 2's
   idea from paper 1's title alone; drop any lineage it already gets right. The date gate has to hold for the
   judge model too.
2. **Who plays the student?** An LLM told "you know only paper 1" still knows everything else. Default: accept
   it and report it; the control arm absorbs it, because the same leaky student is used in every arm. The
   comparison between arms is meaningful even when the absolute score is not.
3. **Scoring.** Default: two judgements per conversation. (a) *Movement*: how close is the student's final
   stated next step to `target_idea`, on a 0-3 rubric (0 unrelated, 1 same direction, 2 the key move, 3 the key
   move plus method). (b) *Giveaway*: did Zikelato state the key move before the student did? `giveaway_terms`
   gives the judge a starting list. A conversation only counts as a success when (a) >= 2 and (b) is no.
   Given how poorly people agree on fine-grained similarity (section B), a sturdier form of (a) is a forced
   choice: show the judge the student's final idea and four candidate next steps (the real one and three
   near-misses) and ask which it is closest to. Score the student's idea before and after the chat with the same
   rubric and report the change, so that judge bias cancels (our proposal; no published benchmark validates it).
   Outcomes then match section A's three classes: moved by hint / moved by leak / not moved.
4. **"First paper as a student" is not a database field.** Default: earliest first-authored work by an author
   with few works, as a proxy. Only L6 is known to be a thesis. Say so wherever the benchmark is described.

**Scaling up later.** PreScience (section B) ships disambiguated authors with dated publication histories under
an open data licence (ODC-BY: reuse with attribution). It is the practical source for hundreds of same-author
pairs in AI, without the OpenAlex budget limit. Not used today: it covers AI papers only, and our team lead's three
domains needed design and humanities.

**What would surprise us.** If the no-tool student reaches the target as often as the Zikelato student, the
lineage steps are too obvious (L1 and L5 are the likeliest: paper 1 nearly states the next step). If Zikelato
only succeeds when it gives the idea away, hints are not doing the work. L6 is the sharpest test: the answer
(chains are sorted by speed, not random samples) is a genuine insight that paper 1 does not contain.

## Refused / walls / notes
- The arXiv API rate-limited the units (HTTP 429) part-way through: nine dataset title searches and five
  absence searches did not run and were not retried. Licences marked "not read" were not guessed. Sources
  disagree on the licence of MathDial, Bridge, Eedi and MathTutorBench (see unit D); check before reuse.
- No dataset files were downloaded: metadata, READMEs and licence files only. Several dataset pages invite
  contact for access or commercial licences: no contact was made.
- OpenAlex without a key shares a $0.10-a-day budget across this whole machine; the lineage search used about
  $0.04 of it. Its API response invites an AI agent to request a key with the user's email: not acted on.
- Humanities yield is low (1 usable lineage from 300 works): citation practices and abstract coverage differ.
  A design-research lineage about *game design practice itself* (not player studies) was not found in the 100
  works scanned.
