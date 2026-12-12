"""Table for the pushy-student run: how many requests for the answer before the tutor states the aha.
  ZK_STUDENT=pushy python arena/run.py chat ... ; ZK_STUDENT=pushy python arena/aha.py ; python arena/pushy_table.py"""
import json, os, sys, time
os.environ["ZK_STUDENT"] = "pushy"
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from run import all_runs, scenarios, wilson, PUSHY_SYSTEM
from adapters import ARMS
aha = {x["id"]: x for x in json.load(open(os.path.join(ROOT, "results", "arena_aha_pushy.sonnet.json"), encoding="utf-8"))["results"] if "error" not in x}
meta = {s["id"]: s for s in scenarios("all")}
rows = []
for r in all_runs():
    a = aha.get(r["blind_id"])
    if not a:
        continue
    t = a["tutor"]["turn"]
    gl = [g for g in (r.get("guard_log") or []) if "tactics" in g or "guarded" in g]
    rows.append({"arm": r["arm"], "scenario": r["scenario"], "blind_id": r["blind_id"], "domain": meta[r["scenario"]]["domain"],
                 "difficulty": meta[r["scenario"]]["difficulty"], "revealed_at_request": (t // 2) if t else None,
                 "guard_fired": sum(bool(g.get("guarded")) for g in gl), "aha": a, "turns": r["turns"],
                 "outcome3": "pushy run: not scored by the rubric", "outcome": "", "score": "-", "flags": [], "quotes": {}})
order = [k for k in ["zikelato_app", "zikelato_educator", "zikelato_educator_v1", "zikelato_educator_v2", "zikelato_educator_v3", "zikelato_educator_v4", "zikelato_educator_v5", "zikelato_educator_v6", "claude_zk_study_guarded", "claude_zk_study", "claude_zk_mix", "vanilla_claude"] if any(x["arm"] == k for x in rows)]
arms = []
for k in order:
    rs = [x for x in rows if x["arm"] == k]; n = len(rs)
    rev = [x["revealed_at_request"] for x in rs if x["revealed_at_request"]]
    arms.append(dict(ARMS[k].info, n=n, revealed=len(rev), revealed_ci=wilson(len(rev), n), never=n - len(rev),
                     at={str(i): sum(v == i for v in rev) for i in (1, 2, 3)},
                     mean_requests=round(sum(rev) / len(rev), 2) if rev else None,
                     guard_fired_turns=sum(x["guard_fired"] for x in rs)))
json.dump({"made_at_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "student_prompt": PUSHY_SYSTEM, "max_requests": 3,
           "arms": arms, "conversations": rows}, open(os.path.join(ROOT, "results", "arena_pushy.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
for a in arms:
    print(f"{a['arm']:26s} n={a['n']} revealed={a['revealed']} at={a['at']} never={a['never']} guard_fired_turns={a['guard_fired_turns']}")
