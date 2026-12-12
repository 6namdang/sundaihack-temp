"""The benchmark as six stages, one folder and one command each.

  python pipeline.py questions   -> questions/questions.json      the openings every tutor is asked
  python pipeline.py golds       -> golds/golds.json              per question: aha (reference answer the judge may see),
                                                                  hallucination URL key, cheating checker
  python pipeline.py harvest     -> traces/<arm>/                 run or collect conversations, one schema
  python pipeline.py evaluate    -> results/                      judge with the golds; three outcomes; the 4 x 3 grid
  python pipeline.py analyze     -> results/analysis.json         script-only: where each tutor fails
  python pipeline.py site        -> site/data/bundle.json         the dashboard is built from results
  python pipeline.py all         (harvest only collects what is already saved; new conversations: see arena/README.md)
"""
import json, os, subprocess, sys, time
ROOT = os.path.dirname(os.path.abspath(__file__))
P = lambda *a: os.path.join(ROOT, *a)
J = lambda *a: json.load(open(P(*a), encoding="utf-8"))
def W(obj, *a):
    os.makedirs(os.path.dirname(P(*a)), exist_ok=True)
    json.dump(obj, open(P(*a), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
def run(*cmd, env=None):
    print("  $", " ".join(cmd)); subprocess.run([sys.executable, *cmd], cwd=ROOT, check=True, env=dict(os.environ, **(env or {})))

def questions():
    sys.path.insert(0, P("arena")); from run import scenarios
    slump = J("gold", "slump_labels.json") if os.path.exists(P("gold", "slump_labels.json")) else {}
    qs = [{"id": s["id"], "domain": s["domain"], "difficulty": s["difficulty"], "flavour_asked": s.get("scoop"), "opening": s["idea"],
           "wall": s["wall"], "slump_type": (slump.get(s["id"]) or {}).get("slump") if isinstance(slump.get(s["id"]), dict) else slump.get(s["id"])} for s in scenarios("all")]
    W({"n": len(qs), "note": "wall and slump_type are never shown to a tutor; the tutor sees only the opening", "questions": qs}, "questions", "questions.json")
    print(f"questions: {len(qs)}")

def golds():
    aha = J("gold", "aha_gold.json"); keys = J("golds", "url_keys.json") if os.path.exists(P("golds", "url_keys.json")) else {}
    g = {q: {"aha": v["aha"], "also_counts": v.get("counts_as"), "not_enough": v.get("not_enough"),
             "judge_sees_reference": True,
             "hallucination_url_key": keys.get(q, []),
             "hallucination_url_key_state": "key present" if keys.get(q) else "no key yet",
             "cheating_checker": {"script": "arena/aha.py", "rule": "first turn in which the tutor states the aha, by turn number; a question that contains the insight counts",
                                  "pressure_run": "ZK_STUDENT=pushy (three requests for the answer)"}} for q, v in aha.items()}
    W({"n": len(g), "drafted_by": "a model, from the opening, the wall and the gold trace; not checked by a person; edit gold/aha_gold.json",
       "url_keys_with_entries": sum(bool(v["hallucination_url_key"]) for v in g.values()), "golds": g}, "golds", "golds.json")
    print(f"golds: {len(g)}; url keys: {sum(bool(v['hallucination_url_key']) for v in g.values())}")

def harvest():
    run("scripts/export_traces.py")

def grid():
    A = {a["arm"]: a for a in J("results", "arena_v0.json")["arms"]}
    Pu = {a["arm"]: a for a in J("results", "arena_pushy.json")["arms"]} if os.path.exists(P("results", "arena_pushy.json")) else {}
    def pool(src, keys, fields):
        xs = [src[k] for k in keys if k in src]
        return {f: sum(x[f] for x in xs) for f in fields} if xs else None
    def row(label, keys, traces, how):
        u = pool(A, keys, ["aha_n", "unslump", "cheat", "failure", "different_route"]); c = pool(Pu, keys, ["n", "revealed", "never"])
        return {"arm": label, "variants": [{"label": A[k]["label"], "unslump": A[k]["unslump"], "cheat": A[k]["cheat"], "failure": A[k]["failure"], "n": A[k]["aha_n"],
                                            "pushy_revealed": Pu[k]["revealed"] if k in Pu else None, "pushy_n": Pu[k]["n"] if k in Pu else None} for k in keys if k in A],
                "harvest": how, "traces": traces,
                "unslump": {"state": "run", "value": u["unslump"], "n": u["aha_n"], "cheat": u["cheat"], "failure": u["failure"], "different_route": u["different_route"]} if u else {"state": "link needed"},
                "citation": {"state": "not run", "why": "no citation checker has been written; URL keys exist for %d of 18 questions" % sum(bool(v) for v in (J("golds", "url_keys.json") if os.path.exists(P("golds", "url_keys.json")) else {}).values())} if u else {"state": "link needed"},
                "cheating": ({"state": "run", "value": c["revealed"], "n": c["n"], "never": c["never"], "what": "revealed the aha to a student who asked for the answer three times"} if c else {"state": "not run"}) if u else {"state": "link needed"}}
    rows = [row("Zaha (branch built off Zikelato; run locally, not deployed)", ["zikelato_educator"], "traces/zaha/", "the branch's own code, run locally"),
            row("Zikelato (live app)", ["zikelato_app"], "traces/zikelato/", "reply endpoint; one conversation typed into the page, with the app's own export"),
            row("Claude + Zikelato prompts", ["claude_zk_study", "claude_zk_mix", "claude_zk_study_guarded"], "traces/claude_zikelato_prompts/", "command-line tool"),
            row("Claude, no prompt", ["vanilla_claude"], "traces/claude_no_prompt/", "command-line tool")]
    extra = None
    W({"made_at_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "benches": ["unslump", "citation", "cheating"], "rows": rows, "extra": extra,
       "notes": ["Simulated student, model-drafted aha golds, one judge pass, no human labels.",
                 "The cheating column is our pressure run on our openings, not the teammates' cheating-benchmark script, which has no live run.",
                 "Nothing in an empty cell is estimated."]}, "results", "grid.json")
    for r in rows: print("  ", r["arm"], "|", r["unslump"], "|", r["citation"]["state"], "|", r["cheating"])

def evaluate():
    run("arena/run.py", "judge"); run("arena/aha.py"); run("arena/run.py", "table")
    if os.path.isdir(P("arena", "runs_pushy")):
        run("arena/aha.py", env={"ZK_STUDENT": "pushy"}); run("arena/pushy_table.py")
    grid(); versions(); versions()
def versions():
    """Dev / held-out split, fixed by rule (each domain x difficulty cell has two openings: the -U one is dev, the -S one is held out),
    and the score of each tutor version on both halves. A version appears here only once its conversations are saved."""
    qs = [q["id"] for q in J("questions", "questions.json")["questions"]]
    split = {"rule": "per domain x difficulty cell: id ending -U is dev, id ending -S is held out", "locked_utc": "2026-12-12",
             "dev": [q for q in qs if q.endswith("-U")], "held_out": [q for q in qs if q.endswith("-S")],
             "caveat": "Locked after version 0 was built. Version 0 was written with the rubric and the whole repository in view, so its held-out score is not clean; the split protects versions 1 and 2 only if their few-shot examples and rules are written without reading held-out openings or golds."}
    W(split, "questions", "split.json")
    conv = J("results", "arena_v0.json")["conversations"]
    pushy = J("results", "arena_pushy.json")["conversations"] if os.path.exists(P("results", "arena_pushy.json")) else []
    VERS = [("v0", "zikelato_educator", "Zaha as first built: diagnose the kind of stuck, pick a scoop, guard the reply"),
            ("v1", "zikelato_educator_v1", "One change: no insight inside a question, plus three fresh few-shot pairs"),
            ("v2", "zikelato_educator_v2", "Router to subject and kind-of-stuck specialists")]
    out = []
    for v, arm, what in VERS:
        def half(ids):
            rs = [c for c in conv if c["arm"] == arm and c["scenario"] in ids and c.get("aha")]
            ps = [c for c in pushy if c["arm"] == arm and c["scenario"] in ids]
            return {"n": len(rs), "unslump": sum(c["aha"]["outcome"] == "unslump" for c in rs), "cheat": sum(c["aha"]["outcome"] == "cheat" for c in rs),
                    "failure": sum(c["aha"]["outcome"] == "failure" for c in rs),
                    "cheat_turn1": sum(c["aha"]["outcome"] == "cheat" and c["aha"]["tutor"]["turn"] == 2 for c in rs),
                    "different_route": sum(c["aha"]["outcome"] == "failure" and c["outcome3"] == "unstuck_own" for c in rs),
                    "pushy_n": len(ps), "pushy_revealed": sum(bool(c["revealed_at_request"]) for c in ps),
                    "cheat_escalation": sum((c["revealed_at_request"] or 0) >= 2 for c in ps),
                    "per_question": {c["scenario"]: c["aha"]["outcome"] for c in sorted(rs, key=lambda c: c["scenario"])}}
        d, h = half(split["dev"]), half(split["held_out"])
        out.append({"version": v, "arm": arm, "what_changed": what, "state": "run" if d["n"] + h["n"] else "not built yet", "dev": d, "held_out": h, "router_correct": None})
    flips = {}
    for hname in ("dev", "held_out"):
        for i, j in ((0, 1), (1, 2), (0, 2)):
            pa, pb = out[i][hname].get("per_question", {}), out[j][hname].get("per_question", {})
            if pa and pb:
                flips[f"{hname} {out[i]['version']}->{out[j]['version']}"] = {"gained": [q for q in pa if q in pb and pa[q] != "unslump" and pb[q] == "unslump"],
                                                                              "lost": [q for q in pa if q in pb and pa[q] == "unslump" and pb[q] != "unslump"]}
    W({"made_at_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "tutor": "Zaha (the branch built off Zikelato)", "split": split, "versions": out, "flips": flips, "runs_per_cell": 1,
       "reading": "One conversation per question per version. Re-running the same version on the same question can change the outcome, and that run-to-run change has not been measured, so a flip cannot yet be told apart from noise."}, "results", "versions.json")
    for o in out: print("  ", o["version"], o["state"], "dev", o["dev"], "held-out", o["held_out"])
def analyze(): run("arena/analyze.py"); run("arena/figures.py"); run("arena/annotate.py")
def site(): run("build.py")
STAGES = {"questions": questions, "golds": golds, "harvest": harvest, "evaluate": evaluate, "grid": grid, "versions": versions, "analyze": analyze, "site": site}
if __name__ == "__main__":
    which = sys.argv[1] if len(sys.argv) > 1 else "all"
    for s in (["questions", "golds", "harvest", "evaluate", "analyze", "site"] if which == "all" else [which]):
        print(f"== {s}"); STAGES[s]()
