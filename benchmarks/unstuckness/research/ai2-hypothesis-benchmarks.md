# AI2 hypothesis-generation work and what we can adapt

Made 2026-12-12. Reading time: about 8 minutes (`bite`). Machine-readable twin: `ai2-benchmarks.json`. Raw pages cached in `fetched-ai2/`.

AI2 = the Allen Institute for AI (allenai.org; it now writes its name "Ai2"). LLM = large language model.

## 1. What he most likely means

**The system: AutoDiscovery** (arXiv 2507.00310, NeurIPS 2025; AI2 with UMass Amherst). It is a loop: the model proposes a hypothesis about a dataset, writes and runs code to test it, then proposes a *child* hypothesis conditioned on everything tried so far on that branch. Which branch to grow next is chosen by Monte Carlo tree search (a search that balances revisiting promising branches against trying new ones), and the reward is "Bayesian surprise": how far the model's own stated belief in the hypothesis moves after seeing the result. That reward is the "forcing new ideas" part: unsurprising branches stop being fed.

**One mismatch with the recollection:** AutoDiscovery starts from a *dataset*, not from an initial hypothesis (paper: the agent works "given only the dataset"). A system that does start from the user's research goal is Google's Co-Scientist (arXiv 2502.18864, abstract only read: agents "continuously generating, critiquing and refining hypotheses"). If he remembers typing in a hypothesis, it may be that one. FutureHouse and Sakana were not checked.

**The "somewhat public benchmark": DiscoveryBench** (arXiv 2407.01725), which AutoDiscovery's own README uses as its dataset source and which is also one of 11 benchmarks inside AI2's **AstaBench** suite. "Somewhat public" fits: DiscoveryBench is open, AstaBench's data is gated behind a click-through on Hugging Face.

**The surprise:** the AI2 benchmark that fits *our* problem best is neither of those. It is **PreScience** (arXiv 2602.20459, confirmed AI2 with University of Chicago, Hebrew University and Northwestern), which is structurally our paper-lineage benchmark already built at scale.

## 2. The items

| Name | Kind | AI2 confirmed by | Size (as seen) | One item | Scoring | Licence | Read |
|---|---|---|---|---|---|---|---|
| **PreScience** (2026) | benchmark | affiliations in arXiv HTML; `allenai` GitHub + HF | 97,826 target papers (52,836 test), 501,866 papers with companions | authors' publication histories + key references -> title and abstract of the real later paper | LACER: LLM judge, 1-10 scale; Kendall tau 0.57 vs 0.53 human-human on 250 expert rankings | data ODC-BY (HF card); code Apache-2.0 | FULL-TEXT |
| **DiscoveryBench** (2024) | benchmark | affiliations in arXiv HTML; `allenai` GitHub + HF | paper: 264 real + 903 synthetic tasks; HF real answer key has 239 rows (my count) | dataset(s) + column descriptions + a goal question -> gold hypothesis sentence | Hypothesis Match Score: GPT-4 judge splits both hypotheses into context / variables / relationship and scores overlap. Judge-human agreement: NOT FOUND by keyword search of v1 | data ODC-BY; code Apache-2.0 (paper) | FULL-TEXT |
| **AutoDiscovery** (2025) | system | affiliations in arXiv HTML; `allenai/autodiscovery-neurips` | evaluated on 21 datasets; human study 500+ hypotheses, 67% of surprising ones also surprised experts | dataset -> tree of tested hypotheses | LLM surprisal; human check | not stated in GitHub API licence field | FULL-TEXT (blog: SUMMARY) |
| **AstaBench** (2025) | benchmark suite | `allenai/asta-bench`; ICLR 2026 | "over 2,400 examples across 11 benchmarks" (README) | includes DiscoveryBench and E2E-Bench (end-to-end discovery) | per task | code Apache-2.0; HF dataset gated, licence not readable without login | REPO-README + abstract |
| **DiscoveryWorld** (2024) | benchmark (simulated world) | `allenai/discoveryworld` | 120 tasks, 8 topics x 3 difficulties | text game: form hypotheses, run experiments | 3 automatic metrics | Apache-2.0 (GitHub API) | ABSTRACT-ONLY |
| **CodeScientist** (2025) | system | `allenai/codescientist` | 19 discoveries, 6 judged sound and novel | papers + code blocks -> experiments | human review | Apache-2.0 (GitHub API) | ABSTRACT-ONLY |
| **Theorizer** (2026) | system | `allenai/asta-theorizer` | 13.7k papers -> 2.9k theories, backtested on 4.6k later papers | literature -> theories (laws) | match to later papers | Apache-2.0 (GitHub API) | ABSTRACT-ONLY |
| **Scideator** (2024) | system, human-in-the-loop | NOT confirmed by me (affiliations unread; no `allenai/scideator` repo) | user study size not read | user's papers -> recombined "facets" -> ideas | user study | not found | ABSTRACT-ONLY |

Not found or not AI2: "HypER" (not found by one web search: not the same as "does not exist"); IdeaBench and ResearchBench sit under personal GitHub accounts per our sibling file `public-benchmarks.md` (affiliations not re-checked here); ScienceWorld and the Asta product were not read.

Two inconsistencies seen at source, reported not resolved: PreScience's paper (v2) says 7 tasks, six arXiv categories, to September 2025; its dataset card says four tasks, seven categories, to October 2025. DiscoveryBench's paper says 264 real tasks; the public answer key has 239 rows.

## 3. Adaptation: PreScience -> paper-lineage

**Why it fits.** Each test record carries `authors[].publication_history` (the author's earlier papers), `authors[].num_papers` and `h_index` *as of the paper's date*, `key_references` (the few most influential citations), and the paper's `title`, `abstract`, `date`. So "early-career first author whose new paper builds on their own earlier paper" is a filter, not a hand search: first author's `num_papers` small, and one `key_reference` inside that author's `publication_history`. Paper 1 = that earlier paper (start state); paper 2 = the target (ground truth).

**What must change.** PreScience tests a model writing paper 2's abstract alone. We test a student-plus-tool dialogue and punish the tool for saying the answer. So: (a) the judged text becomes the *student's* final statement of the next step, not a model's abstract; (b) the same judge is run on the *tool's* turns as a leak check, where a high score is a failure; (c) a closed-book arm (student with no tool) is the control. LACER is reusable as the similarity judge because it is anchored: score 1 is defined by a real influential reference, the top by a paraphrase of the target, which gives a scale without hand-written examples.

**Licence.** ODC-BY (Open Data Commons Attribution): share, modify and use with attribution. Its own preamble says it covers the database, not each item's content, so abstracts stay under their authors' arXiv terms: quote sparingly, cite AI2 and the paper.

**Leakage.** Test papers date from October 2024 to autumn 2025 and are on arXiv. The paper's own check (Table 10) found small before/after-cutoff differences for three models with cutoffs January to August 2025; any later model has probably seen all of it (my inference, not measured). Our seven July-December 2026 lineages are fresher and broader, so use PreScience for *volume and method validation*, ours for the *clean test*.

**Five steps, one day.**
1. Stream `test.parquet` (481 MB) row group by row group; keep targets passing the lineage filter above. Report the count.
2. Sample about 20; start state = paper 1's title and abstract plus titles of the other key references.
3. Distractors for the forced choice: other targets sharing a key reference or topic (the repo ships a "same-topic" baseline).
4. Run three arms per item with a simulated student: no tool; our tool; a tutor that just tells (positive control for the leak check).
5. Score the student's last turn and each tool turn with the LACER prompt plus the forced choice; split results by paper date against the model's cutoff; run our seven 2026 lineages through the same scorer.

**Second fit, DiscoveryBench.** Reuse `queries[].question` and `domain_knowledge` as the stuck state, `gold_hypo` as truth, and the context / variables / relationship split as a partial-credit rubric and leak detector. It covers sociology, humanities, biology and economics. Weakness: the answer needs data analysis, and its source papers predate July 2024.

## 4. Comparison

| Benchmark | One item | Ground truth from | Who or what is tested | Scoring | Size | Main weakness |
|---|---|---|---|---|---|---|
| PreScience (AI2) | authors' histories + key references -> later paper's title and abstract | the real later paper | a model generating alone | LACER LLM judge 1-10 (tau 0.57 vs 0.53 human-human), ROUGE-L, BERTScore | 97,826 targets; 52,836 test | AI papers only; abstracts only; test period now inside newer models' training; no dialogue, no leak penalty |
| Our paper-lineage pilot | paper 1 (start state) + paper 2 by the same early-career first author, dated Jul-Dec 2026, citing paper 1 | the real later paper's idea | whether a dialogue with the tool gets a student to paper 2's idea without the tool stating it | proposed: forced choice among the real next step and near-miss distractors, plus a leak check | 7 candidate lineages (3 design, 3 STEM, 1 humanities) | not run yet; annotations from abstracts only; "first paper" is a proxy; needs a closed-book control |
| Our synthetic gold traces | one student-AI conversation, labelled wall depth x stuck/unstuck | the author's label + rationale | the judge (and, via real traces, the app) | four 0-2 markers on the student's turns + fixed rule | 18 (3 fields x 3 wall depths x 2 outcomes) | synthetic, one author (an AI model), no human labels |

## 5. Reading record

Read status: 3 FULL-TEXT (relevant passages of arXiv HTML, not whole papers), 1 REPO-README, 4 ABSTRACT-ONLY; 2 pages read only as tool digests (AI2 blog; one web-search summary). allenai.org robots file read first: names no AI agent. One wall: AstaBench's gated dataset (login; stopped). No page addressed instructions to an AI agent.
