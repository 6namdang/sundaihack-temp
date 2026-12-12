# Hand-over from the research session: what to push, and what must not be

Written 2026-12-12 for the combined-branch push. **18 files, staged under `for-repo/benchmark/`,
already swept.** Copy them into the branch; do not sweep `research/` wholesale, because three classes
of file in there must not go. Reasons below are not style preferences — two of them are rulings.

## Push these (staged, swept, verified)
| Path in this folder | What it is |
|---|---|
| `benchmark/site-data/*.json` (8 files) | The dashboard's card and slide data: 28 cards, 28 slides. Closure crawler PASS — 92 sources all carrying a read-method tag, 77 numbers all carrying a comparison arm, 0 dead links, 0 dead ends, 0 unreachable, 0 cards with no inbound link |
| `benchmark/DECK-README.md` | How to give the talk in 5, 15 or 20 minutes; the live-demo plan; 17 likely questions each mapped to a slide; four audience cuts |
| `benchmark/research/slump-playbook-v1.json` | 25 slump types, 6 edge cases, a `src` line on every entry (15 sourced to a paper read, 9 openly UNSOURCED, 1 theory-inspired) and a `_contract` key |
| `benchmark/research/TRACK2-critical-educator.md` | The Track 2 audit: our own eight-item feature list graded against the literature, every source with its read-method tag, and the three-arm experiment with its power calculation |
| `benchmark/research/*.md` (7 literature units) | Unstuckness measurement, hints and help types, prior art, responsible AI, public benchmarks, the EVAL adoptables, the pitch-and-criteria map |

**What the sweep removed from these copies, and from the live dashboard files too:** our team lead's
first name (16 occurrences across 5 files, now a role phrase) and absolute local paths. The first-name
sweep is new — an earlier pass had checked for the surname only, and the given name was sitting on a
link-reachable page.

## Do NOT push these three classes

**1. Anything built from the host that is on hold.** `research/org-open-accelerator.md` (49 mentions)
and `research/collaborators-and-adoption.md` (23 mentions) rest on a host whose terms on automated
reading are unresolved and which is **held pending a ruling from our team lead**. The hold says: out of
the deployed dashboard, out of any deck, out of any email. **A push to a shared repository is
distribution, so it is inside the hold, not outside it.** `research/org-sundai-and-hgse.md` has 4
mentions — scrub those four lines or leave the file out. The held card and its full reasoning stay in
`site-data/_held-pending-ruling/`, which must not be copied at all.

**2. Raw fetched copies of other people's pages and papers.** `research/fetched-org/` (54 files),
`fetched-ai2/` (31), `pdf_hints/` (34), `fulltext/` (15), `pdf/` (4), `openalex/` (41). These are other
people's content, some from publishers, mirrored to disk so our own reads could be checked. Our
*analyses* of them are ours to share; the *copies* are not ours to redistribute. **"All raw model
traces" means the conversations our own system produced — not our cache of other people's websites.**
A literal reading of "everything pushed and combined" would sweep these in, which is why this line is
here.

**3. Anything with a credential in it.** `.env` is gitignored; keep it that way, and grep the staged
diff for `sk-ant` and for any 40-plus-character token before pushing. No key has ever been written to a
file in this hand-over, and none should be.

## One thing to check that a grep will not catch
Pages written for other audiences sometimes carry text addressed to a language model. One organiser's
past judge-briefing page carried a block beginning "Role: You are a Lead Architect and Judge…"
instructing a model to score submissions. It was reported and never acted on, and it is **not** present
in any file staged here. If any fetched page copy is ever pushed, that class of text travels with it
and becomes a live instruction sitting in the repository — a second reason class 2 stays out.
