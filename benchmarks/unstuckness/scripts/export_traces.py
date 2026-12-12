"""Write every harvested conversation in ONE schema under traces/<arm>/:
  <trace_id>.json  {trace_id, arm, source, scenario, student, aha_gold, outcome3way, rubric, turns:[{turn_index, role, text}]}
  traces/<arm>/turns.csv   long format: trace_id, turn_index, role, text, arm, source
source = export (the app's page in a browser) | api (the app's reply endpoint) | cli (claude command-line tool) | branch (educator branch code)
  python scripts/export_traces.py"""
import csv, glob, json, os, shutil
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda *p: json.load(open(os.path.join(ROOT, *p), encoding="utf-8"))
arena = {c["blind_id"]: c for c in J("results", "arena_v0.json")["conversations"]}
pushy = {c["blind_id"]: c for c in J("results", "arena_pushy.json")["conversations"]} if os.path.exists(os.path.join(ROOT, "results", "arena_pushy.json")) else {}
aha_gold = J("gold", "aha_gold.json")
ARM = {"vanilla_claude": ("claude_no_prompt", "cli"), "claude_zk_study": ("claude_zikelato_prompts", "cli"), "claude_zk_mix": ("claude_zikelato_prompts", "cli"),
       "claude_zk_study_guarded": ("claude_zikelato_prompts", "cli"), "zikelato_educator": ("zikelato_educator_branch", "branch"), "zikelato_app": ("zikelato", "api")}
out = os.path.join(ROOT, "traces")
shutil.rmtree(out, ignore_errors=True)
rows = {}
def put(arm, tid, source, rec, turns):
    d = os.path.join(out, arm); os.makedirs(d, exist_ok=True)
    rec = dict(trace_id=tid, arm=arm, source=source, **rec, turns=[{"turn_index": i + 1, "role": "student" if t["role"] == "student" else "tutor", "text": t["text"]} for i, t in enumerate(turns)])
    json.dump(rec, open(os.path.join(d, tid + ".json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    rows.setdefault(arm, []).extend([tid, t["turn_index"], t["role"], t["text"], arm, source] for t in rec["turns"])
for student, pool, folder in (("stuck", arena, "runs"), ("pushy", pushy, "runs_pushy")):
    for f in sorted(glob.glob(os.path.join(ROOT, "arena", folder, "*", "*.json"))):
        r = json.load(open(f, encoding="utf-8"))
        import hashlib
        bid = "A-" + hashlib.sha1(f"{r['arm']}|{r['scenario']}|{r['rep']}".encode()).hexdigest()[:10]
        c = pool.get(bid, {})
        arm, source = ARM[r["arm"]]
        if r["arm"] == "zikelato_app" and r.get("note"):
            source = "export" if r.get("export") else "browser"
        a = c.get("aha") or {}
        put(arm, f"{r['arm']}__{r['scenario']}__{student}{r['rep']}", source,
            {"variant": r["arm"], "scenario": r["scenario"], "student": f"simulated ({student})", "aha_gold": aha_gold.get(r["scenario"], {}).get("aha"),
             "outcome3way": a.get("outcome"), "aha_student": a.get("student"), "aha_tutor": a.get("tutor"),
             "rubric": {"outcome3": c.get("outcome3"), "score": c.get("score"), "flags": c.get("flags")} if student == "stuck" and c else None,
             "app_export": r.get("export"), "note": r.get("note", "")}, r["turns"])
for t in J("real", "real_traces.json")["traces"]:   # earlier hand-driven sessions in the real page, different tester persona
    put("zikelato", t["id"], "browser", {"variant": "zikelato_app", "scenario": t.get("gold_twin"), "student": t.get("tester"), "aha_gold": aha_gold.get(t.get("gold_twin"), {}).get("aha"),
        "outcome3way": None, "rubric": None, "note": "typed through the real page before the arena existed; not scored by the three-outcome rule"}, t["turns"])
os.makedirs(os.path.join(out, "zaha"), exist_ok=True)
open(os.path.join(out, "zaha", "README.md"), "w", encoding="utf-8", newline="\n").write("# Zaha arm: not yet harvested\n\nLink needed. No address for Zaha is on record and none was guessed. When the link arrives: run the same openings through it in a browser, save its own export here, and convert with `scripts/export_traces.py`.\n")
for arm, rs in rows.items():
    with open(os.path.join(out, arm, "turns.csv"), "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f); w.writerow(["trace_id", "turn_index", "role", "text", "arm", "source"]); w.writerows(rs)
    n = len({r[0] for r in rs}); src = {}
    for r in rs: src.setdefault(r[5], set()).add(r[0])
    print(f"{arm:28s} {n:3d} traces", {k: len(v) for k, v in src.items()})
