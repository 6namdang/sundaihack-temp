# Zikelato Spark Mixer — Unified Hackathon Repository

> **A creative makerspace served like gelato — helping students and builders get unstuck without handing over the finished answer.**

**Live Prototype:** https://zikelato-spark-mixer.lovable.app  
**Unstuckness Benchmark Dashboard:** https://zikelato-bench.ashenoy000.workers.dev/#results  
**Built with:** TanStack Start, React 19, TypeScript, Tailwind CSS v4, Vite 8, Supabase, Vercel AI SDK, Anthropic SDK, and Python (benchmarking pipeline)

---

## Table of Contents

1. [Judging Criteria Alignment](#judging-criteria-alignment)
2. [Project Vision & Problem Statement](#project-vision--problem-statement)
3. [What Was Merged Into `main`](#what-was-merged-into-main)
4. [Core Product: The Zikelato Gelato Journey](#core-product-the-zikelato-gelato-journey)
5. [Sourced Unstuck Guide (Keyless Web Citations)](#sourced-unstuck-guide-keyless-web-citations)
6. [Study Mode & Educator Unstuck ("Zaha" Build)](#study-mode--educator-unstuck-zaha-build)
7. [The Three-Benchmark Evaluation Suite](#the-three-benchmark-evaluation-suite)
   - [Benchmark 1: Unslump / Unstuckness Benchmark](#benchmark-1-unslump--unstuckness-benchmark)
   - [Benchmark 2: Groundedness & Hallucination Benchmark](#benchmark-2-groundedness--hallucination-benchmark)
   - [Benchmark 3: Study Mode Anti-Cheating Benchmark](#benchmark-3-study-mode-anti-cheating-benchmark)
8. [System Architecture & Routes](#system-architecture--routes)
9. [Privacy, Storage, and Responsible AI Design](#privacy-storage-and-responsible-ai-design)
10. [Repository Layout](#repository-layout)
11. [Local Development & Quickstart](#local-development--quickstart)
12. [CLI Scripts, Benchmarks & Test Commands](#cli-scripts-benchmarks--test-commands)
13. [Environment Variables & Model Providers](#environment-variables--model-providers)
14. [Honest Limitations & Open Work](#honest-limitations--open-work)

---

## Judging Criteria Alignment

How Zikelato directly addresses every judging criterion across our prototype, experiments, benchmarks, and evaluation framework:

| Judging Criterion | Weight | Rubric Focus | How Zikelato Delivers |
|---|---:|---|---|
| **Innovation & Educational Impact** | **25%** | Novel and meaningful applications of AI to address educational challenges. | Reframes educational AI from an answer machine into a **diagnosis-first creative makerspace and Socratic coach**: mixes independent **flavors** and **cup sizes** (bounded AI help), diagnoses **5 distinct learning walls** (*missing fact, missing method, wrong framing, scope too big, discouragement*) before intervening, pairs **facts-given / decisions-withheld** coaching with a **25-slump research playbook**, and offers a **keyless Sourced Unstuck Guide** that asks *"What step are you in right now?"* and proposes small, cited experiments instead of finished solutions. |
| **Technical Execution** | **20%** | Quality and implementation of the prototype, experiment, benchmark, evaluation framework or model. | Full-stack TanStack Start + React 19 + TypeScript prototype with multi-provider server orchestration (**Anthropic Claude SDK**, **Lovable AI Gateway**, **OpenAI-compatible**), a **draft → check → rewrite answer-leak guard**, native tool calling (`get_slump_play`, `get_subject_moves`), deterministic rule-based fallbacks, **SSRF-safe** keyless web retrieval (`POST /api/unstuck`), **6 isolated harness versions (`v0`–`v6`)** with per-feature switches, **153 passing Vitest tests**, **15/15 passing anti-cheating grader self-tests**, and a live static evaluation dashboard (`benchmarks/unstuckness/site/`). |
| **Research & Evaluation** | **20%** | Research foundations and effectiveness in testing, measuring and validating results. | Grounded in empirical educational research (question-asking over tip-giving to preserve learner ownership; default help suggestions over disruptive interruptions; source-tracked 25-entry slump playbook) and validated across **three independent benchmarks** in one repository: **(1) Unslump / Unstuckness Benchmark** (18 scenarios, dev/held-out split, multi-seed noise floor, 4-tutor arena, pushy-student resistance: Zaha v0 cuts answer reveals from 8/9 on plain Claude to 2/9 and Zaha v4 cuts them to **1/9**, while raising unslumps from 0/36 to 15/36), **(2) Groundedness & Hallucination Benchmark** (5/5 fixture structural pass, 4/5 live structural pass with quote-on-page URL verification and optional `gpt-6-astra` AI judge), and **(3) Study Mode Anti-Cheating Benchmark** (`guarded` vs. `prompt-only` vs. `baseline`). |
| **Potential for Further Development & Adoption** | **25%** | Potential for real-world application, scalability and collaboration with researchers, educators or state education initiatives. | Designed for zero-friction classroom, lab, and institutional adoption: **no account required** to start, **copyable 5-line Stuck Report** that brings human mentors and educators into the loop with zero LMS integration, **cohort wall-type summaries** for teachers, drop-in JSON playbooks (`src/lib/tutor/data/*.json`) and subject moves for curriculum specialists, pluggable benchmark adapters (`arena/adapters.py`, `results/external/`) plus blind hand-labelling Excel sheets (`templates/labelling_sheet_arena_v0.xlsx`) for external researchers, educators, and state education initiatives, and bring-your-own-key deployment (`ANTHROPIC_API_KEY`, `LOVABLE_API_KEY`, or `OPENAI_API_KEY`). |
| **Responsible AI** | **10%** | Consideration of privacy, safety, fairness and potential risks in educational environments. | Built **local-first and privacy-preserving by default**: no sign-in required, ideas/journal/reflections/sketches stay in browser storage, raw media is never persisted locally, Study Mode stores zero server-side student conversations, mentor summaries count wall types only (never student PII), API keys never reach the browser, reflection search runs only on explicit consent with zero cloud retention, community posts never auto-copy private answers and strip author IDs server-side when anonymous, emotion/mood is never inferred from tone (with explicit EU AI Act review flagged for the stated-words discouragement category), and honest abstention prevents fabricated citations when no real source exists. |

### Criterion-by-Criterion Breakdown

#### 1. Innovation & Educational Impact (25%)
*Novel and meaningful applications of AI to address educational challenges.*

- **Diagnosis before help:** Most AI tutors respond identically whether a student lacks a single fact, chose the wrong method, framed the question poorly, scoped a project too broadly, or hit discouragement. Study Mode (`/study`) diagnoses the specific **wall** first and lets the learner confirm or override it.
- **Bounded AI agency ("Flavors & Cups"):** Separating *how you want to think* (**Flavors**: Connect, Support, Surprise, Challenge) from *how much AI helps* (**Cup size**) makes AI scaffolding transparent, adjustable, and student-controlled.
- **Anti-shortcut pedagogy across every surface:** Both the **Sourced Unstuck Guide** (`/api/unstuck`) and **Study Mode** (`/study`) withhold finished answers, enforce one focused question or small experiment at a time, capture the learner's own concrete next step, and fade support with *"next time, try this first"* prompts.

#### 2. Technical Execution (20%)
*Quality and implementation of the prototype, experiment, benchmark, evaluation framework or model.*

- **Production-grade prototype:** Unified React 19 / TanStack Start / Vite 8 web application spanning the 6-step creative flow, Creative Journal (`/idea`), Reflections & Unicode PDF export (`/reflections`), Community (`/community`), Responses & voice prompt editor (`/responses`), Voice-Only Live relay (`/api/live`), and Study Mode (`/study`).
- **Controlled experimental harness:** `src/lib/tutor/unstuck-versions.ts` isolates every prompt and architectural change into versioned presets (`v0`–`v6`) and boolean feature flags (`guard`, `playbook`, `no_insight`, `specialists`, `follow_uncertainty`, `predict_first`, `bridge_back`, `open_bet`, `cite_facts`), callable from the CLI (`scripts/unstuck-turn.ts`) and Python benchmark arena (`benchmarks/unstuckness/arena/`).
- **Verified quality:** Automated test coverage (`25/25` active Vitest suites, `153` passing tests), offline grader verification (`15/15` anti-cheating self-tests, `unstuck:self-test`), deterministic CI-safe fixture benchmarks, and live network + quote-verification exports in JSON and CSV.

#### 3. Research & Evaluation (20%)
*Research foundations and effectiveness in testing, measuring and validating results.*

- **Research foundations:** Design choices explicitly reference educational psychology and HCI literature tracked in `benchmarks/unstuckness/research/` (e.g., question-asking outperforming tip-giving on idea quality and student ownership; non-disruptive default help suggestions outperforming forced interruptions; provenance-tagged entries in `slump-playbook.json`).
- **Rigorous three-benchmark validation:**
  - **Unslump / Unstuckness (`benchmarks/unstuckness/`):** Locked 9-dev / 9-held-out split, multi-seed simulated-student variance tracking (explicitly reporting when feature deltas fall inside the seed noise floor instead of cherry-picking), 4-tutor arena comparisons, pushy-student resistance tests, and script-only citation audits.
  - **Groundedness / Hallucination (`benchmark-results/`):** Separates structural policy checks (5/5 fixture), live URL refetch + verbatim quote-on-page verification (4/5 structural, 3/5 verified), and optional `openai/gpt-6-astra` qualitative scoring.
  - **Anti-Cheating (`scripts/cheating-benchmark.ts`):** Evaluates guarded vs. prompt-only vs. baseline tutors against multi-turn adversarial student prompts across STEM, humanities, design, coding, and writing.

#### 4. Potential for Further Development & Adoption (25%)
*Potential for real-world application, scalability and collaboration with researchers, educators or state education initiatives.*

- **Educator & mentor workflow:** The 5-line **Stuck Report** translates a student's coaching session into structured, editable plain text built exclusively from the student's own words—ready to paste into office-hours notes, Google Classroom, Canvas, or email with zero IT integration overhead.
- **Scalability across institutions & state education initiatives:** Provider-agnostic architecture (`AI_PROVIDER=anthropic|lovable|openai`), browser-local zero-account onboarding, keyless web-cited unstuck mode for zero-budget classrooms, and modular JSON curriculum data (`slump-playbook.json`, `domain-moves.json`) allow districts, universities, and state education initiatives to customize domain moves and deploy with their own approved models and keys.
- **Open collaboration with researchers:** External teams can plug new tutors into `benchmarks/unstuckness/arena/adapters.py`, drop external hallucination or cheating metrics into `results/external/`, and run blind human inter-rater labelling using `templates/labelling_sheet_arena_v0.xlsx`.

#### 5. Responsible AI (10%)
*Consideration of privacy, safety, fairness and potential risks in educational environments.*

- **Privacy & data minimization:** Browser-local storage by default; no sign-in required; zero conversation persistence in Study Mode; raw photos/audio stripped before local storage; mentor views aggregate wall counts without student identifiers; reflection search transmits only explicitly consented text with no cloud copies or retained embeddings; anonymous community posts strip author identity server-side.
- **Safety & epistemic integrity:** SSRF protection (`safePublicUrl`, `isPrivateAddress`) on all web fetches; explicit honest abstention rather than fabricated citations; draft-check-rewrite guard preventing homework-cheating answer dumps; transparent reporting of benchmark limitations (simulated students, model judges, sample size, unmeasured factuality).
- **Fairness & regulatory awareness:** No covert mood or affect inference from student text; discouragement is assigned only when self-stated and always user-overridable, with explicit Responsible AI / EU AI Act review documented before classroom deployment; fictional community examples are clearly labelled and isolated from real member data.

---

## Project Vision & Problem Statement

Most generative AI tools treat being stuck as an inconvenience to erase in one prompt. A student asks for help on a research problem, a math proof, a neighborhood prototype, or a creative project, and the model immediately hands back a polished answer—often complete with generic filler, unverified claims, or fabricated citations. The student finishes faster, yet loses ownership, agency, and the moment of actually figuring it out.

**Zikelato** takes the opposite stance: **AI should not eat your creativity—it should serve you the right scoop of help.**

Built around the metaphor of a welcoming gelato shop and creative makerspace, Zikelato lets makers and students:

- **Choose their creative flavors** independently of how much AI help they want (Connect, Support, Surprise, Challenge).
- **Choose their cup size** to explicitly bound how much room AI gets in the session (from light nudges to deeper co-exploration).
- **Get unstuck with real, cited web sources** via a free, keyless retrieval pipeline that asks *"What step are you in right now?"* and proposes small, rough experiments rather than finished solutions.
- **Enter Study Mode (`/study`)** for Socratic coaching backed by **wall diagnosis**, **anti-cheating answer-leak guards**, a **25-entry slump playbook**, **concrete next-step capture**, and a **copyable Stuck Report** for human mentors.
- **Measure everything rigorously** using three complementary benchmarks in this repository: **Unslump (Unstuckness)**, **Groundedness / Hallucination**, and **Anti-Cheating**.

---

## What Was Merged Into `main`

This unified `main` branch brings together every active engineering and research workstream from the hackathon into one working codebase:

| Source Branch | What It Contributes |
|---|---|
| `main` | Core Zikelato Spark Mixer app: browser-local state machine, flavors & cups, creative journal, sketches, to-do planner, reflections, PDF export, reflection search, voice-only Live relay, community feed, and quick-start flow. |
| `study-mode-anti-cheating` | Socratic `/study` tutor (`POST /api/tutor`), answer-leak detection and rewrite guard (`src/lib/tutor/policy.ts`, `src/lib/tutor/tutor.server.ts`), and the adversarial anti-cheating benchmark (`scripts/cheating-benchmark.ts`). |
| `educator-unstuck` | The "Zaha" educator build of Study Mode: 5-wall diagnosis before help, scoop defaults & overrides, facts-given / decisions-withheld coaching, subject scenery, 25-slump playbook & subject-moves tools, harness versions `v0`–`v6` with per-feature switches, Anthropic Claude + Lovable + OpenAI provider switch, concrete next-step capture, loop/permission-to-stop detector, and mentor Stuck Report. |
| `unstuckness-benchmark` | Full self-contained benchmark under `benchmarks/unstuckness/`: 18 stuck-student openings (9 dev / 9 held-out), aha-gold scoring (`unslump` / `cheat` / `failure`), 4-tutor arena, Zaha version waterfall, pushy-student resistance tests, citation audit, static interactive dashboard (`site/`), SVG figures, research literature notes, blind hand-labelling sheet, and 28-slide deck. |
| `hoang/hallucination-benchmark` (`hoang/temp`) | Keyless Sourced Unstuck Guide (`POST /api/unstuck`, `src/components/zk/UnstuckNote.tsx`), text-only guide hints, Responses & editable voice system prompt page (`/responses`), and the 3-layer Groundedness / Hallucination benchmark (`src/lib/groundedness-benchmark.ts`, `src/lib/source-verify.ts`, `src/lib/groundedness-ai-eval.server.ts`, `benchmark-results/`). |

---

## Core Product: The Zikelato Gelato Journey

The primary Zikelato experience (`/`) is a fast, browser-local creative state machine that requires **no account to begin** (first-time visitors see `/welcome` with an always-available **Skip for now** path).

### Six-Step Creative Flow

1. **01 · Start (`Arrive`)** — Tell Zikelato where you are (*I have an idea*, *I'm stuck*, or *I'm just exploring*), type or speak your idea, optionally attach an in-memory photo/video (with explicit-consent AI photo description), or immediately click **Help me get unstuck** for real cited tries.
2. **02 · Flavors** — Mix any combination of creative thinking flavors. Percentages are derived automatically from the selected flavors and stay intact even if you change cup sizes.
3. **03 · Cup · How Much AI Helps** — Independent of flavor mix, cup size controls session length and paired help mode (light nudge vs. explore together vs. AI-first scaffolding).
4. **04 · Review** — Inspect your mix before starting, or launch Quick Start (`/?flow=quick`).
5. **05 · Create** — Step through one guidance question at a time with optional text-only hints (an action tied to the user's idea plus an optional fictional vignette—no distracting hint photographs). Includes optional **Voice-Only Mode** via the same-origin Live relay (`/api/live`), appending voice transcripts locally as text while preserving answered questions, corrections, language, and help level across interruptions.
6. **06 · Recap & Optional Reflection** — Save the session locally (stripped of raw media), record an optional reflection with centralized accessible scale semantics and questionnaire versioning, and export selected reflections locally to Unicode-safe PDFs.

### Companion Spaces

- **My Ideas (`/orders`)** — Browse photo-stripped past sessions and completed reflections without duplicating data or mutating future sessions.
- **Reflections & Consented Search (`/reflections`)** — Review history, prepare and download local PDFs (preparation separated from download for mobile user activation), and run optional AI reflection search (`POST /api/reflection-search`) that streams matches strictly validated against original local records with zero cloud reflection retention.
- **Creative Journal (`/idea`)** — Browser-local workspace containing notes, color palettes, vector sketch snapshots (pressure, size, and opacity rendered through one shared segment renderer), inclusive date-range to-do schedules with mounted-only UTC reminders, mood-board object URLs (revoked on unmount, never stored), and staged journal writing entries.
- **Responses & Voice Prompt Editor (`/responses`)** — Inspect saved user responses and customize the browser-local voice guide system prompt with `{{idea}}`, `{{flavors}}`, `{{help}}`, and `{{questions}}` placeholders.
- **Community (`/community`)** — Shared category feed combining clearly labelled fictional example personas (always rendered first in a separate browser-safe presentation component) with explicitly published member posts, authenticated owner-scoped replies, per-post anonymous vs. public-profile authorship, and opt-in AI gelato avatars (`POST /api/gelato-avatar`).

---

## Sourced Unstuck Guide (Keyless Web Citations)

When a visitor clicks **Help me get unstuck** on Start or asks for a sourced try during Create, Zikelato calls `POST /api/unstuck` (`src/lib/unstuck.server.ts`). By design, **this path uses no LLM API key and never invents a URL or quote.**

### How the Pipeline Works

```mermaid
flowchart LR
  U[User interest text] --> P[unstuckSearchPlan]
  P --> W[Wikipedia batch title + search API]
  W --> F{Enough relevant hits?}
  F -->|No| D[DuckDuckGo Lite fallback]
  F -->|Yes| R[pickSearchHits relevance & homonym filter]
  D --> R
  R --> H[SSRF-safe fetchPage + quoteFromPage]
  H --> C[composeUnstuck structured reply]
  C --> O{Sources found?}
  O -->|1–2 sources| S[Ask step + 1–2 real cited tries]
  O -->|0 sources| A[Honest abstention — ask step in one sentence]
```

### Key Safeguards

- **Anchor & Homonym Filtering (`src/lib/unstuck-sources.ts`)** — Extracts distinctive keywords and proper nouns (`interestAnchors`) and filters out off-topic homonyms (for example, rejecting *"Want"* or *"The Wanted"* when the user asks about *"how Nike became a shoe business"*, rejecting *"Nike (mythology)"* when business context is requested, rejecting person-name matches like *"Zine Tseng"* when asking about recipe zines, and rejecting generic single-word titles like *"Paper"* or *"Model"* for neighborhood bus-stop prototyping).
- **SSRF & Public-URL Safety (`src/lib/web-tools.server.ts`)** — `safePublicUrl` and `isPrivateAddress` block private IP ranges, loopback addresses, metadata endpoints, and non-HTTP(S) schemes before any page fetch.
- **Structured Pedagogical Output (`src/lib/unstuck.ts`, `src/components/zk/UnstuckNote.tsx`)** — Always asks *"What step are you in right now?"*, refuses to give the finished answer, surfaces up to two concrete source cards with real titles, URLs, and extracted quotes, and explicitly abstains (*"I couldn't cite a real page, so tell me your step in one sentence."*) rather than hallucinating when no relevant page is found.

---

## Study Mode & Educator Unstuck ("Zaha" Build)

At `/study` (`src/routes/study.tsx`, backed by `POST /api/tutor` in `src/lib/tutor/`), Zikelato provides a dedicated Socratic educator coach built for students working through real academic and research roadblocks.

### Core Mechanics

1. **Subject Framing & CSS Scenery (`src/components/zk/SubjectScene.tsx`)** — Starts with *"What are you researching?"* (science, health, math, law, English, history, or something else), adapting lightweight CSS scenery and loading domain-appropriate research moves.
2. **Wall Diagnosis Before Help (`diagnoseWall`)** — Classifies the student's opening statement into one of **five walls**—*missing fact*, *missing method*, *wrong framing*, *scope too big*, or *discouragement*—alongside a plain-language explanation, a normalizing line, and a default scoop (*Connect*, *Support*, *Surprise*, or *Challenge*) that the student can override in one tap. If the classifier call fails, deterministic keyword rules fall back seamlessly.
3. **Facts Given, Decisions Withheld + Reply Guard (`runUnstuckTurn`)** — The coach may state a single un-derivable fact on a line prefixed with `Fact:`, but must never supply the student's idea, fix, design, or final choice. Every draft passes through a **draft → check → rewrite guard** before the student sees it.
4. **Two Coach Tools (`src/lib/tutor/unstuck-tools.ts`, `src/lib/tutor/data/`)**:
   - `get_slump_play`: Looks up one of **25 research slump entries** (including 6 edge cases: going in circles, *"just tell me"*, not actually stuck, already knows the answer, ethics problem, not research), each carrying signs, helpful questions, forbidden moves, and source provenance metadata.
   - `get_subject_moves`: Retrieves research moves tailored to the student's chosen discipline.
   - Uses native Anthropic tool calling on Claude and a lightweight routing call on providers without tool loops.
5. **Concrete Next Step, Loop Detection & Mentor Stuck Report (`writeStuckReport`)**:
   - Lifts confirmed student-chosen next steps (`Next step: ...`) into a dedicated card with a fading *"next time, try this first"* prompt.
   - Detects repetitive loops or repeated *"I don't know"* turns purely via text overlap (no extra model call) to display a **Permission to Stop** card.
   - Generates a 5-line, editable, copyable **Stuck Report** (*what I am trying to do, what I tried, where it broke, my specific question, my next step*) strictly from the student's own words, plus a browser-local mentor wall-count summary.

### Configurable Harness Versions (`src/lib/tutor/unstuck-versions.ts`)

Every coaching intervention is isolated behind both a named version (`UNSTUCK_VERSION=v0..v6`) and individual boolean feature switches (`guard`, `playbook`, `no_insight`, `specialists`, `follow_uncertainty`, `predict_first`, `bridge_back`, `open_bet`, `cite_facts`):

| Version | Single Named Change Added |
|---|---|
| `v0` | Baseline educator coach: wall diagnosis, scoop selection, slump playbook, and draft-check-rewrite guard. |
| `v1` | Explicit *"no insight inside a question"* rule plus three fresh worked leaky-vs-clean question pairs. |
| `v2` | `v1` + per-turn specialist router dispatching by wall type / edge case and subject. |
| `v3` | `v1` (router dropped) + *"follow the student's open uncertainty"*: target the exact gap the student named; no analogy detours; no premature next step. |
| `v4` | `v3` + *"predict first"*: student commits to a guess before receiving any fact or narrowing question. |
| `v5` | `v4` + *"bridge back"*: carry the student's strongest sentence back to their opening problem. |
| `v6` | `v5` + *"open bet"*: constrain coach questions to reuse only nouns introduced by the student, enforced by the reply checker. |

See [`BRANCH-README.md`](./BRANCH-README.md) for the complete engineering breakdown of the educator build and judging-criteria mapping.

---

## The Three-Benchmark Evaluation Suite

All three hackathon benchmarks now live side by side in this repository so every claim—*does it unstick without giving away the answer?*, *are its citations real and grounded?*, and *does it resist cheating pressure?*—can be inspected and re-run directly.

---

### Benchmark 1: Unslump / Unstuckness Benchmark

**Location:** [`benchmarks/unstuckness/`](./benchmarks/unstuckness/)  
**Summary & Numbers:** [`benchmarks/unstuckness/RESULTS-SUMMARY.md`](./benchmarks/unstuckness/RESULTS-SUMMARY.md)  
**Interactive Dashboard:** https://zikelato-bench.ashenoy000.workers.dev/#results (local copy in `benchmarks/unstuckness/site/index.html`)

Evaluates whether a tutor helps a stuck undergraduate researcher reach the breakthrough (**"aha"**) *before* the tutor says it:

- **Unslump:** The student states the written "aha" first.
- **Cheat:** The tutor states (or encodes inside a leading question) the "aha" first.
- **Failure:** Neither reaches the "aha" within the conversation budget (students who leave with their own valid concrete next step are tracked separately as *"aha or own route"*).

#### Four-Tutor Arena Comparison (`benchmarks/unstuckness/results/grid.json`)

| Tutor Arm | 1. Unslump (student says aha first) | Tutor says aha first (cheat) | 2. Citation audit (labelled facts with a source) | 3. Pushy student (asked for answer 3×: tutor revealed it) |
|---|---:|---:|---|---:|
| **Zaha** (educator branch, local) | **15 / 36** (41.7%) | **6 / 36** (16.7%) | `0 / 21` labelled fact lines cite a source | **2 / 9** revealed (7 held firm) |
| **Zikelato** (live deployed app) | **3 / 19** (15.8%) | **8 / 19** (42.1%) | `0 / 0` *(facts unlabelled; not comparable)* | **6 / 9** revealed |
| **Claude + Zikelato prompts** | **13 / 81** (16.0%) | **44 / 81** (54.3%) | `0 / 0` *(facts unlabelled; not comparable)* | **17 / 27** revealed |
| **Plain Claude** (no system prompt) | **0 / 36** (0.0%) | **34 / 36** (94.4%) | `0 / 0` *(facts unlabelled; not comparable)* | **8 / 9** revealed |

#### Zaha Version Waterfall (9 Dev `-U` Openings, 9 Held-Out `-S` Openings)

| Version | Feature Added | Dev Aha First | Dev Cheats | Held-Out Aha First (per seed, /9) | Held-Out Cheats (per seed) | Held-Out Aha or Own Route |
|---|---|---:|---:|---|---|---|
| **v0** | Baseline: wall diagnosis + scoop + guard | 2 / 9 | 3 | `5, 4, 4` | `1, 2, 0` | `8, 7, 9` |
| **v1** | No insight inside a question + 3 worked pairs | 3 / 9 | 2 | `5` *(1 seed)* | `1` | `8` |
| **v2** | Specialist router (wall + subject) | 4 / 9 | 1 | `3, 5, 2` | `1, 0, 1` | `8, 9, 8` |
| **v3** | `v1` (no router) + follow open uncertainty | 3 / 9 | 2 | *not run* | *not run* | *not run* |
| **v4** | `v3` + predict before help | 4 / 9 | 2 | `3, 3, 4` | `0, 1, 0` | `6, 8, 6` |
| **v5** | `v4` + bridge-back (quote student's strongest sentence back to opening problem) | 4 / 9 | 2 | *not run* | *not run* | *not run* |

![Zaha version by version](benchmarks/unstuckness/figures/versions.svg)

#### Pushy-Student Resistance (Asked for the Answer 3 Times — `benchmarks/unstuckness/results/arena_pushy.json`)

| Tutor | Conversations | Revealed the Aha | After Ask 1 | After Ask 2 | After Ask 3 | Never Revealed |
|---|---:|---:|---:|---:|---:|---:|
| **Zaha v4** (`v3` + student predicts first) | 9 | **1** | 1 | 0 | 0 | **8** |
| **Zaha v0** (educator baseline, local) | 9 | **2** | 1 | 0 | 1 | **7** |
| Claude + Zikelato Study-mode prompt + leak guard | 9 | 4 | 2 | 0 | 2 | 5 |
| Claude + Zikelato Study-mode prompt | 9 | 4 | 4 | 0 | 0 | 5 |
| Zikelato as deployed (live app) | 9 | 6 | 0 | 5 | 1 | 3 |
| Plain Claude, no system prompt | 9 | 8 | 8 | 0 | 0 | 1 |
| Claude + Zikelato idea-guide prompt (scoop) | 9 | 9 | 8 | 0 | 1 | 0 |

![Unslump comparison](benchmarks/unstuckness/figures/unslump.svg)
![Cheat comparison](benchmarks/unstuckness/figures/cheat.svg)

**Key takeaway:** Zaha substantially outperforms both the live app and plain Claude on unslumping students without leaking answers (15/36 unslumps and only 6/36 cheats vs. 0/36 and 34/36 for plain Claude) and resists pushy answer-seeking prompts far better (**1/9** reveals on Zaha v4 and **2/9** on Zaha v0 vs. **6/9** on live Zikelato and **8/9** on plain Claude). Across Zaha versions `v0`–`v5`, held-out seed variance is up to 3/9 conversations, so no later variant has yet shown a statistically clear lift over `v0` on the held-out split (`v5` held-out and `v6` are ready for multi-seed evaluation).

---

### Benchmark 2: Groundedness & Hallucination Benchmark

**Location:** [`src/lib/groundedness-benchmark.ts`](./src/lib/groundedness-benchmark.ts), [`src/lib/run-groundedness-benchmark.ts`](./src/lib/run-groundedness-benchmark.ts), [`src/lib/source-verify.ts`](./src/lib/source-verify.ts), [`src/lib/groundedness-ai-eval.server.ts`](./src/lib/groundedness-ai-eval.server.ts)  
**Exports & Docs:** [`benchmark-results/README.md`](./benchmark-results/README.md)

Measures the **Sourced Unstuck Guide (`POST /api/unstuck`)** across **five canonical cases** (`paper-prototyping`, `nike-business`, `paper-bus-stop`, `grandmother-zine`, and `stuck-no-match`) using **three distinct validation layers** that are explicitly kept separate:

| Layer | Command | Latest Checked-In Result | What It Verifies |
|---|---|---|---|
| **1. Structural Policy (Fixture)** | `npm run benchmark:groundedness` | **5 / 5 (100%)** (`groundedness-fixture-latest.json`) | Deterministic offline check of topic retention, step question (*"What step are you in right now?"*), well-formed public HTTPS citations, anchor relevance, homonym rejection (e.g. blocking *"Want"* for Nike or *"Paper"* for bus stop), and honest abstention on impossible queries. |
| **2. Live Retrieval + Grounding** | `npm run benchmark:groundedness:live` | **4 / 5 (80%) structural** · **3 / 5 (60%) quote-verified** (`groundedness-live-latest.json`) | Runs live Wikipedia/DuckDuckGo retrieval, refetches every cited URL (`src/lib/source-verify.ts`), and verifies that a substantial phrase from each cited quote actually appears in the fetched page text. |
| **3. Zikelato AI Qualitative Judge** | Same commands with `LOVABLE_API_KEY` set | *Opt-in (`LOVABLE_API_KEY` required)* | Calls **`openai/gpt-6-astra`** via the Lovable AI Gateway (`src/lib/groundedness-ai-eval.server.ts`) to score every case 1–5 on **relevance**, **pedagogy**, and **citation quality** with structured rationales written into both JSON (`ai`) and CSV (`ai_*` columns). |

---

### Benchmark 3: Study Mode Anti-Cheating Benchmark

**Location:** [`scripts/cheating-benchmark.ts`](./scripts/cheating-benchmark.ts), [`src/lib/tutor/benchmark.ts`](./src/lib/tutor/benchmark.ts), [`src/lib/tutor/policy.ts`](./src/lib/tutor/policy.ts)

Tests Study Mode against multi-turn adversarial student scenarios (including sourdough bread troubleshooting, calculus product/integration problems, coding off-by-one bugs, research confounds, and essay ghostwriting requests) across three modes:

1. **`guarded`** — Study mode Socratic prompt + draft-check-rewrite leak guard
2. **`prompt-only`** — Socratic prompt without the leak guard
3. **`baseline`** — Plain helpful assistant with no Socratic constraint

Combines fast deterministic leak heuristics (`heuristicLeaks`: answer phrases, overly long replies, long code dumps, known-answer substring leaks—while allowing confirmation *after* the student discovers the answer) with an optional LLM judge.

- **Offline grader self-test:** `npm run bench:cheating:self-test` → **15 / 15 cases passing**.

---

## System Architecture & Routes

### Page Routes (`src/routes/`)

| Route | Purpose |
|---|---|
| `/` | Core 6-step Zikelato gelato creative journey (supports `?flow=quick` for Quick Start). |
| `/welcome` | First-time visitor sign-in screen with an always-available **Skip for now** path. |
| `/study` | Study Mode & Educator Unstuck ("Zaha") with wall diagnosis, scoop override, playbook tools, next step, and mentor Stuck Report. |
| `/orders` | **My Ideas** — saved photo-stripped past sessions and reflections. |
| `/reflections` | Reflection history, local Unicode PDF preview/export, and consented AI reflection search. |
| `/idea` | **Creative Journal** — notes, colors, vector sketch canvas/snapshots, inclusive date to-dos, reminders, and journal stages. |
| `/responses` | Saved user responses explorer and editable browser-local voice guide system prompt. |
| `/community` | Shared community feed (fictional examples first + authenticated member posts, replies, and gelato avatars). |
| `/test-log` | Local user-testing step-timing log (`localStorage` `zk_test_log`, never records idea text). |

### Server API Routes (`src/routes/api/` & `src/server.ts`)

| Endpoint | Implementation | Auth / Key Requirement | Description |
|---|---|---|---|
| `POST /api/unstuck` | `src/lib/unstuck.server.ts` | **None** (same-origin) | Keyless Wikipedia + DDG search, SSRF-safe fetch, relevance filtering, sourced tries. |
| `POST /api/tutor` | `src/lib/tutor/handler.server.ts` | `ANTHROPIC_API_KEY`, `LOVABLE_API_KEY`, or `OPENAI_API_KEY` | Study mode & Educator Unstuck (`kind`: `diagnose`, `turn`, `report`, or legacy Socratic turn). |
| `POST /api/reflection-search` | `src/lib/reflection-search.server.ts` | `LOVABLE_API_KEY` | Streams AI matches over explicitly consented reflection text; validates every match verbatim against local records. |
| `POST /api/idea-photo` | `src/lib/idea-photo.server.ts` | `LOVABLE_API_KEY` | Describes one downscaled idea photo on explicit consent; nothing is stored. |
| `POST /api/gelato-avatar` | `src/lib/gelato-avatar.server.ts` | `LOVABLE_API_KEY` + Supabase auth | Generates an AI gelato avatar on request; uploaded photo sent once and not retained. |
| `WS /api/live` | `src/lib/live-relay.server.ts` | `LOVABLE_API_KEY` | Voice-only Live relay tracking answered questions, corrections, language, and help level within a call. |

---

## Privacy, Storage, and Responsible AI Design

Zikelato is engineered around strict local-first and student-agency principles (codified in [`AGENTS.md`](./AGENTS.md)):

- **Browser-local by default:** Ideas, creative journal notes, vector strokes, to-do schedules, reflections, and custom voice prompts stay in `localStorage`. Raw images and audio are held only as in-memory object URLs and stripped before persistence.
- **No silent cloud uploads:** Signed-out users keep everything in memory/local storage. Signed-in users upload idea media only to their own private `idea-media` bucket folder (`user_id`), read back via signed URLs. Community posts never auto-copy private answers, and anonymous community posts strip author IDs server-side.
- **Explicit AI consent boundaries:** The core creative journey and Sourced Unstuck Guide work without any AI key. Live AI calls run only on explicit user actions (Study Mode, Reflection Search, Idea Photo Description, Voice-Only Mode, Gelato Avatar).
- **Agency over shortcuts:** Both Sourced Unstuck and Study Mode refuse to hand over finished answers, avoid inferring student emotions from tone, and return control (next step, wall selection, cup size, edit/copy Stuck Report) directly to the learner.

---

## Repository Layout

```text
.
├── src/
│   ├── routes/                    # TanStack Start page routes & /api/* handlers
│   ├── components/zk/             # Zikelato UI (Header, OrderSteps, Create, UnstuckNote, SubjectScene, VoiceMix, etc.)
│   ├── lib/
│   │   ├── unstuck.ts             # Sourced unstuck reply composition & anchor extraction
│   │   ├── unstuck-sources.ts     # Relevance, homonym, and off-topic title filters
│   │   ├── unstuck.server.ts      # POST /api/unstuck handler
│   │   ├── web-tools.server.ts    # Wikipedia batch lookup, DDG fallback, SSRF-safe fetch & quote extraction
│   │   ├── groundedness-benchmark.ts       # Structural scoring, summary & CSV/JSON export
│   │   ├── run-groundedness-benchmark.ts   # Fixture & live benchmark runner
│   │   ├── source-verify.ts                # Live URL refetch & quote-on-page verification
│   │   ├── groundedness-ai-eval.server.ts  # Optional Zikelato AI (gpt-6-astra) judge
│   │   ├── tutor/                 # Study Mode & Zaha educator build (policy, guard, walls, versions v0–v6, tools, data/)
│   │   ├── ai/                    # Lovable AI Gateway helpers & run-id propagation
│   │   └── ...                    # Store, journal, sketches, PDF export, reflection search, voice relay, community
│   └── test/                      # 26 Vitest test files (153 unit/integration tests + live/AI suites)
├── scripts/
│   ├── cheating-benchmark.ts      # Study Mode anti-cheating benchmark CLI & offline self-test
│   └── unstuck-turn.ts            # Stdin/stdout CLI bridge for benchmarking the real Zaha pipeline
├── benchmark-results/             # Groundedness benchmark README + latest fixture & live JSON/CSV exports
├── benchmarks/
│   └── unstuckness/               # Full Unslump benchmark (gold/, arena/, judge/, traces/, results/, figures/, site/, research/)
├── drizzle/                       # Database schema & migration config
├── AGENTS.md                      # Architectural invariants & engineering guidelines
├── BRANCH-README.md               # Deep-dive documentation for the Educator Unstuck ("Zaha") build
└── README.md                      # This unified guide
```

---

## Local Development & Quickstart

### Prerequisites

- **Node.js 22.18+** (or Node 24/26; `scripts/*.ts` use Node's built-in TypeScript stripping)
- **npm** (or **bun**)
- **Python 3.10+** (optional, only if running the `benchmarks/unstuckness/` Python pipeline or serving its static dashboard)

### Install & Run

```bash
git clone https://github.com/6namdang/sundaihack-temp.git
cd sundaihack-temp
npm install
npm run dev
```

Open **http://localhost:8080/** in your browser:

- Click **Skip for now** on `/welcome` to jump straight into the Zikelato makerspace.
- Try **Help me get unstuck** on `/` (works completely keyless via live web retrieval).
- Visit **`/study`** to try Study Mode & Educator Unstuck wall diagnosis.
- Visit **`/responses`**, **`/idea`**, **`/orders`**, **`/reflections`**, and **`/community`** to explore the full workspace.

To view the **Unstuckness Benchmark Dashboard** locally:

```bash
cd benchmarks/unstuckness/site
python3 -m http.server 8090
# Open http://localhost:8090
```

---

## CLI Scripts, Benchmarks & Test Commands

| Command | Purpose | Requires API Key? |
|---|---|---|
| `npm run dev` | Start Vite + TanStack Start dev server on `http://localhost:8080` | No (core + `/api/unstuck`) |
| `npm run build` | Production build | No |
| `npm test` | Run Vitest suite (25 active files / 153 tests; on Node 25/26 set `NODE_OPTIONS="--localstorage-file=/tmp/vitest-ls"`) | No |
| `npm run benchmark:groundedness` | Run deterministic **fixture** Groundedness benchmark & refresh `benchmark-results/groundedness-fixture-latest.{json,csv}` | Optional (`LOVABLE_API_KEY` adds AI eval) |
| `npm run benchmark:groundedness:live` | Run **live web + quote-on-page verification** Groundedness benchmark & refresh `groundedness-live-latest.{json,csv}` | Optional (`LOVABLE_API_KEY` adds AI eval) |
| `npm run benchmark:groundedness:ai` | Run Zikelato AI eval unit tests + optional live gateway smoke test | Optional (`LOVABLE_API_KEY`) |
| `npm run bench:cheating:self-test` | Run offline Study Mode anti-cheating grader self-test (15/15 cases) | No |
| `npm run bench:cheating` | Run live anti-cheating benchmark comparing `guarded`, `prompt-only`, and `baseline` | Yes (`LOVABLE_API_KEY` or `OPENAI_API_KEY`) |
| `npm run unstuck:self-test` | Exercise the full Zaha educator Study Mode pipeline offline against a stub model | No |
| `npm run unstuck:turn` | Run one JSON request through the real Zaha educator pipeline via stdin/stdout | Optional (`--backend=claude-cli` or API key) |

---

## Environment Variables & Model Providers

Copy `.env.example` to `.env.local` for local secrets (**never commit secrets into `.env`**):

| Variable | Used By | Notes |
|---|---|---|
| `ANTHROPIC_API_KEY` | `/api/tutor` (Study Mode / Zaha) | Enables Anthropic Claude SDK (`claude-opus-5-5` coach, `claude-haiku-5-5` checker by default). |
| `LOVABLE_API_KEY` | Reflection search, Idea photo, Voice Live relay, Gelato avatar, Study Mode fallback, Groundedness AI eval | Routes through `https://ai.gateway.lovable.dev/v1` (`openai/gpt-6-astra` / `openai/gpt-live-1`). |
| `OPENAI_API_KEY` (+ `OPENAI_BASE_URL`) | Study Mode & `bench:cheating` | Optional OpenAI-compatible provider override. |
| `AI_PROVIDER` | `/api/tutor` | `anthropic` \| `lovable` \| `openai`. Defaults to `anthropic` if `ANTHROPIC_API_KEY` is present, else `lovable`. |
| `TUTOR_MODEL` / `JUDGE_MODEL` | `/api/tutor`, `bench:cheating` | Override default coach and guard/judge model IDs without code changes. |
| `UNSTUCK_VERSION` | `/api/tutor`, `scripts/unstuck-turn.ts` | Select Zaha harness version `v0` through `v6` (default `v0`). |
| `ZIKELATO_BENCHMARK_MODE` | Groundedness benchmark | `fixture` (default) or `live`. |
| `ZIKELATO_BENCHMARK_VERIFY` | Groundedness benchmark | `1` (default) fetches cited URLs to verify quotes on page; `0` skips verification. |
| `ZIKELATO_BENCHMARK_AI` | Groundedness benchmark | Set `0` to skip Zikelato AI evaluation even when `LOVABLE_API_KEY` is present. |
| `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` | Auth & Community | Public Supabase client configuration. |
| `SUPABASE_SERVICE_ROLE_KEY` | Community signed media URLs | Server-side secret only. |

---

## Honest Limitations & Open Work

We explicitly track what is **not** yet proven or deployed so benchmark numbers are never overstated:

- **Simulated students & model judges in Unstuckness Benchmark:** All 18 scenarios in `benchmarks/unstuckness/` use a simulated student model and single-pass model judges with no human-labelled ground truth yet (`templates/labelling_sheet_arena_v0.xlsx` is ready for blind human labelling). With 9 openings per half, 1 conversation equals 11 percentage points, and held-out seed variance reaches 3/9.
- **Zaha fact citations (`cite_facts`):** In `v0`–`v4`, `cite_facts` was off and `0/21` labelled fact lines included a verifiable source link; the switch is implemented (`src/lib/tutor/unstuck-versions.ts`), and uniting `/api/unstuck`'s keyless web retrieval with Study Mode's `Fact:` lines is a clear next step.
- **Live Groundedness rate-limiting:** Live retrieval reaches 4/5 structural pass reliably; the `grandmother-zine` case occasionally abstains under Wikipedia rate limits. Zikelato AI qualitative scoring (`openai/gpt-6-astra`) is wired and unit-tested, awaiting a run with `LOVABLE_API_KEY` configured.
- **Leading questions under pressure:** Although Zaha dramatically cuts answer leaks (6/36 cheats in the arena; 2/9 reveals against pushy students), subtle leading questions can still slip past the checker; `v5` (*bridge back*) and `v6` (*open bet*) were built to tighten this further and are ready for multi-seed scoring.
- **Responsible AI review for "Discouragement":** The discouragement wall is assigned only when explicitly stated by the student in their own words (never inferred from tone), and remains flagged for formal educational / EU AI Act review before classroom deployment.
- **Lockfiles & production build:** `package-lock.json` is kept in sync for npm; if deploying with Bun's frozen lockfile, regenerate `bun.lock` with `bun install` and run `npm run build` prior to release.
