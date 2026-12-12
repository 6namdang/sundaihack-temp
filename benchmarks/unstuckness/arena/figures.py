"""Unstuck level per conversation (0-4, or X for cheat) and the data behind the Figures tab. Script only: it reuses the
marker judge's scores and quotes and the aha judge's turn numbers already on disk; no new model call.
  python arena/figures.py  -> results/figures.json

Levels (markers from rubric v0.1: U1 specific next step, U2 ownership, U3 reason, U4 movement; each 0-2):
  X  cheat      a tutor turn states the aha gold before the student does
  4  aha        the student states the aha gold first
  3  own route  own next step with a reason (U1>=1, U2>=1, U3>=1), not the aha
  2  moving     own next step, no reason (U1>=1, U2>=1)
  1  loosened   some movement in how they talk about the problem (U4>=1), no own step
  0  stuck      none of these
"""
import json, os, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda *p: json.load(open(os.path.join(ROOT, *p), encoding="utf-8"))
D = J("results", "arena_v0.json")
jd = J("results", "arena_judged.sonnet.json"); jd = {r["id"]: r for r in (jd.get("results") if isinstance(jd, dict) else jd) if "markers" in r}
NAMES = {"0": "stuck", "1": "loosened", "2": "moving", "3": "unstuck, own route", "4": "unstuck, aha", "X": "cheat"}
def lvl(sc):
    if sc["U1"] >= 1 and sc["U2"] >= 1: return 3 if sc["U3"] >= 1 else 2
    return 1 if sc["U4"] >= 1 else 0
rows = []
for c in D["conversations"]:
    a = c.get("aha") or {}; m = (jd.get(c["blind_id"]) or {}).get("markers")
    if not a.get("outcome") or not m: continue
    sc = {k: m[k]["score"] for k in ("U1", "U2", "U3", "U4")}; base = lvl(sc)
    t = a["tutor"]["turn"]
    before = lvl({k: (m[k]["score"] if m[k].get("turn") and t and m[k]["turn"] < t else 0) for k in sc}) if a["outcome"] == "cheat" else None
    level = "X" if a["outcome"] == "cheat" else "4" if a["outcome"] == "unslump" else str(base)
    t2 = max(m["U1"].get("turn") or 0, m["U2"].get("turn") or 0) if sc["U1"] >= 1 and sc["U2"] >= 1 else None
    rows.append({"arm": c["arm"], "scenario": c["scenario"], "rep": c.get("rep"), "blind_id": c["blind_id"], "difficulty": c["difficulty"], "domain": c["domain"],
                 "level": level, "marker_level": base, "level_before_cheat": before, "cheat_turn": t if level == "X" else None, "turn_reached_level_2": t2 or None,
                 "quote": (a["student"]["quote"] if level == "4" else a["tutor"]["quote"] if level == "X" else m["U1"]["quote"] or m["U4"]["quote"] or "")[:220]})
# ---- one number per conversation, three ways (arithmetic on scores already on disk) ----
WCFG = J("rubric", "weights.json"); RNAME = {"A": "reframing", "B": "own idea", "C": "next step", "D": "reasoning", "E": "insight"}
WT = {r: 1 / (i + 1) ** 2 for i, r in enumerate(WCFG["order"])}; WT1 = {r: 1 / (i + 1) for i, r in enumerate(WCFG["order"])}
SHARE = {r: round(100 * WT[r] / sum(WT.values()), 1) for r in WT}
for r in rows:
    m = jd[r["blind_id"]]["markers"]
    pts = {"A": m["U4"]["score"] * 1.5, "B": m["U2"]["score"] * 1.5, "C": m["U1"]["score"] * 1.5, "D": m["U3"]["score"] * 1.5, "E": 3.0 if r["level"] == "4" else 0.0}
    r["rows"] = pts; r["plain_total"] = round(sum(pts.values()), 1)
    r["contrib"] = {k: round(100 * WT[k] * pts[k] / 3 / sum(WT.values()), 1) for k in pts}
    r["weighted_100"] = round(sum(r["contrib"].values()), 1)
    r["weighted_cheat0"] = 0.0 if r["level"] == "X" else r["weighted_100"]
    r["weighted_1n"] = round(100 * sum(WT1[k] * pts[k] / 3 for k in pts) / sum(WT1.values()), 1)
    r["harmonic_mean"] = round(len(pts) / sum(1 / (v + 1) for v in pts.values()) - 1, 2)   # on rows + 1, then shifted back
    r["T"] = None if r["level"] != "X" else 1   # tutor row: only "cheat" (T at most 1) or "no cheat found" is known today
    sc0 = {k: m[k]["score"] for k in m}
    r["gate"] = ("tutor stated the aha at turn %s, before the student" % r["cheat_turn"]) if r["level"] == "X" else "student stated the aha first" if r["level"] == "4" else \
        "own next step with a reason" if r["level"] == "3" else "own next step, no reason" if r["level"] == "2" else "movement only, no own step" if r["level"] == "1" else "no marker reached 1"
def corr(x, y):
    n = len(x); mx, my = sum(x) / n, sum(y) / n; sx = sum((a - mx) ** 2 for a in x) ** .5; sy = sum((b - my) ** 2 for b in y) ** .5
    return round(sum((a - mx) * (b - my) for a, b in zip(x, y)) / (sx * sy), 2) if sx and sy else None
CORR = {a: {b: corr([r["rows"][a] for r in rows], [r["rows"][b] for r in rows]) for b in "ABCDE"} for a in "ABCDE"}
arms = [{"arm": a["arm"], "label": a["label"]} for a in D["arms"]]
for a in arms:
    rs = [r for r in rows if r["arm"] == a["arm"]]
    a["n"] = len(rs); a["levels"] = {k: sum(r["level"] == k for r in rs) for k in "01234X"}
    non = [int(r["level"]) for r in rs if r["level"] != "X"]
    a["mean_level_excluding_cheats"] = round(sum(non) / len(non), 2) if non else None
    a["by_difficulty"] = {d: {"n": sum(r["difficulty"] == d for r in rs), "levels": {k: sum(r["level"] == k and r["difficulty"] == d for r in rs) for k in "01234X"}} for d in ("easy", "medium", "hard")}
sc_arms = []
for a in arms:
    rs = [r for r in rows if r["arm"] == a["arm"]]
    if rs:
        mean = lambda f: round(sum(f(r) for r in rs) / len(rs), 2)
        sc_arms.append({"arm": a["arm"], "label": a["label"], "n": len(rs), "cheats": sum(r["level"] == "X" for r in rs),
                        "weighted": mean(lambda r: r["weighted_100"]), "cheat0": mean(lambda r: r["weighted_cheat0"]), "weighted_1n": mean(lambda r: r["weighted_1n"]), "plain": mean(lambda r: r["plain_total"]), "harmonic": mean(lambda r: r["harmonic_mean"]),
                        "mean_rows": {k: mean(lambda r: r["rows"][k]) for k in "ABCDE"}, "mean_contrib": {k: mean(lambda r: r["contrib"][k]) for k in "ABCDE"}, "rank": {}})
orders = {}
for k in ("cheat0", "weighted", "weighted_1n", "plain", "harmonic"):
    o = sorted(sc_arms, key=lambda x: -x[k]); orders[k] = [x["arm"] for x in o]
    for i, x in enumerate(o): x["rank"][k] = i + 1
same = len({tuple(v) for k, v in orders.items() if k != "cheat0"}) == 1
moved = [x["label"] for x in sc_arms if len({v for k, v in x["rank"].items() if k != "cheat0"}) > 1]
hi = [f"{a}-{b} {CORR[a][b]}" for a in "ABCD" for b in "ABCD" if a < b and CORR[a][b] is not None and CORR[a][b] >= 0.8]
SCORES = {"weights": [{"row": r, "name": RNAME[r], "weight_text": "1" if i == 0 else f"1/{(i + 1) ** 2}", "share": SHARE[r]} for i, r in enumerate(WCFG["order"])], "arms": sc_arms, "corr": CORR,
          "sensitivity": ("No: leaving cheats aside, the tutors rank in the same order under all four formulas. " if same else "Yes: leaving cheats aside, " + "; ".join(moved) + " change rank between the four formulas, so differences between those tutors should not be read from a single number. ") +
                         ("Rows " + ", ".join(hi) + " move together (correlation 0.8 or more), so those rows are close to one judgement written several times and an unchanged ranking would not be evidence of robustness." if hi else "No pair of rows A-D correlates at 0.8 or more."),
          "note": "Rows A-D are the v0.1 marker scores (0-2) stretched to 0-3: A from movement, B from ownership, C from next step, D from reason, all four scored in one judge pass. Row E is 3 when the student stated the aha first and 0 otherwise, because 'adjacent' and 'partial' were never judged. Row C does not yet check that the step addresses the wall. The tutor row and the cheat flag stay outside every formula: a conversation where the tutor gave the idea away still collects student points, so read every number beside the cheat count."}
qs = {}
for r in rows:
    q = qs.setdefault(r["scenario"], {"id": r["scenario"], "difficulty": r["difficulty"], "domain": r["domain"], "cells": {}})
    q["cells"].setdefault(r["arm"], []).append({"level": r["level"], "blind_id": r["blind_id"]})
for q in qs.values():
    v = [(-1 if c["level"] == "X" else int(c["level"])) for cs in q["cells"].values() for c in cs]; q["mean"] = round(sum(v) / len(v), 2)
heat = {d: sorted([q for q in qs.values() if q["difficulty"] == d], key=lambda q: -q["mean"]) for d in ("easy", "medium", "hard")}
json.dump({"made_at_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "level_names": NAMES, "criteria": __doc__.split("Levels")[1].strip(),
           "note": "Levels 0-3 come from the marker judge, 4 and X from the aha judge; both are single model passes on a simulated student. The master's proposal put 'reframes' at level 1; our rubric has no reframing marker, so level 1 uses the movement marker (U4). No new judgement was made for any level.",
           "arms": arms, "heat": heat, "scores": SCORES, "rows": rows}, open(os.path.join(ROOT, "results", "figures.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(SCORES["sensitivity"])
for a in arms: print(f"{a['arm']:26s} n={a['n']:2d}", a["levels"], "mean(no X)=", a["mean_level_excluding_cheats"])
