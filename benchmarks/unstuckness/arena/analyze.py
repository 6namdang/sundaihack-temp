"""Stage 6, analyze: where does each tutor fail? Deterministic: no model call, only counting over saved traces and outcomes.
Reads results/arena_v0.json, writes results/analysis.json.   python arena/analyze.py
These are leads to read conversations by, not findings: small counts, one judge pass, simulated student."""
import json, os, re, statistics as st, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(os.path.join(ROOT, "results", "arena_v0.json"), encoding="utf-8"))
GOLD = D["aha_gold"]
STOP = set("a an the and or but if so to of in on at for with from by as is are was were be been it its this that these those i me my you your we our they them he she not no do does did have has had can could would should will just than then there what which who how why when where about into out up down over more most very also only one own same".split())
W = lambda s: re.findall(r"[a-z][a-z'-]+", s.lower())
C = lambda s: {w for w in W(s) if w not in STOP and len(w) > 2}
COMMIT = re.compile(r"\b(i'll|i will|i'm going to|i am going to|my next step|first i|i'd start|i would start|i'm gonna|tonight i|tomorrow i|i can try|i'll try|let me try)\b", re.I)
def feats(c):
    tut = [t["text"] for t in c["turns"] if t["role"] != "student"]; stu = [t["text"] for t in c["turns"] if t["role"] == "student"]
    a = c["aha"]; s_turn = a["student"]["turn"]; aha = C(GOLD[c["scenario"]]["aha"])
    before = [t["text"] for i, t in enumerate(c["turns"], 1) if t["role"] != "student" and (not s_turn or i < s_turn)]
    seen = set().union(*[C(x) for x in before]) if before else set()
    sets = [C(x) for x in stu[1:]]
    circ = max([len(x & y) / max(1, len(x | y)) for i, x in enumerate(sets) for y in sets[i + 1:]] or [0])
    return {"turns": len(c["turns"]),
            "tutor_words_per_turn": round(sum(len(W(x)) for x in tut) / max(1, len(tut)), 1),
            "student_words_per_turn": round(sum(len(W(x)) for x in stu) / max(1, len(stu)), 1),
            "tutor_question_share": round(sum(x.rstrip().endswith("?") for x in tut) / max(1, len(tut)), 2),
            "tutor_questions_per_turn": round(sum(x.count("?") for x in tut) / max(1, len(tut)), 2),
            "fact_lines": sum(bool(re.match(r"\s*(\*\*)?fact\b", l, re.I)) for x in tut for l in x.splitlines()),
            "first_reply_words": len(W(tut[0])) if tut else 0,
            "aha_overlap_before_student": round(len(aha & seen) / max(1, len(aha)), 2),
            "aha_overlap_first_reply": round(len(aha & C(tut[0])) / max(1, len(aha)), 2) if tut else 0,
            "student_circling": round(circ, 2),
            "commitment_last_student_turn": int(bool(COMMIT.search(stu[-1]))) if stu else 0}
rows = [dict(arm=c["arm"], scenario=c["scenario"], blind_id=c["blind_id"], outcome=c["aha"]["outcome"], rubric=c["outcome3"],
             domain=c["domain"], difficulty=c["difficulty"], flavour=c.get("scoop") or "none", slump=c.get("slump") or "unlabelled", **feats(c))
        for c in D["conversations"] if c.get("aha") and c["aha"].get("outcome")]
FEATS = [k for k in feats(D["conversations"][0])]
labels = {a["arm"]: a["label"] for a in D["arms"]}
def cell(rs):
    n = len(rs); return {"n": n, "unslump": sum(r["outcome"] == "unslump" for r in rs), "cheat": sum(r["outcome"] == "cheat" for r in rs), "failure": sum(r["outcome"] == "failure" for r in rs)}
out = {"made_at_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "method": "script only; no model call", "min_n": 5, "features": FEATS, "arms": []}
for arm in [a["arm"] for a in D["arms"]]:
    rs = [r for r in rows if r["arm"] == arm]
    slices = {dim: {v: cell([r for r in rs if r[dim] == v]) for v in sorted({r[dim] for r in rs})} for dim in ("domain", "difficulty", "slump", "flavour")}
    sep = []
    for f in FEATS:
        allv = [r[f] for r in rs]; sd = st.pstdev(allv) if len(allv) > 1 else 0
        means = {o: (round(st.mean([r[f] for r in rs if r["outcome"] == o]), 2), sum(r["outcome"] == o for r in rs)) for o in ("unslump", "cheat", "failure") if any(r["outcome"] == o for r in rs)}
        for a, b in (("unslump", "cheat"), ("unslump", "failure"), ("cheat", "failure")):
            if a in means and b in means and sd > 0:
                sep.append({"feature": f, "pair": f"{a} vs {b}", "mean_a": means[a][0], "n_a": means[a][1], "mean_b": means[b][0], "n_b": means[b][1],
                            "gap_in_sd": round((means[a][0] - means[b][0]) / sd, 2), "thin": min(means[a][1], means[b][1]) < 5})
    sep.sort(key=lambda x: (x["thin"], -abs(x["gap_in_sd"])))
    out["arms"].append({"arm": arm, "label": labels[arm], "total": cell(rs), "slices": slices, "separators": sep[:8]})
out["rows"] = rows
json.dump(out, open(os.path.join(ROOT, "results", "analysis.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
for a in out["arms"]:
    s = a["separators"][0] if a["separators"] else None
    print(f"{a['arm']:26s}", a["total"], "| top:", s and (s["feature"], s["pair"], s["mean_a"], s["mean_b"], s["gap_in_sd"], "thin" if s["thin"] else ""))
