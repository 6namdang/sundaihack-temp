import sys
#!/usr/bin/env python
"""Build step: gold/src/*.json -> gold/gold_v0.{json,csv,xlsx}; results -> metrics; all -> site/data/bundle.json.

Run:  python build.py
Nothing here calls a model. It is safe to re-run at any time.
"""
import csv, glob, json, os, re, time

ROOT = os.path.dirname(os.path.abspath(__file__))
P = lambda *a: os.path.join(ROOT, *a)
LABELS = ["easy_unstuck", "easy_stuck", "medium_unstuck", "medium_stuck", "hard_unstuck", "hard_stuck"]
DIFFS = ["easy", "medium", "hard"]
# Gold "kind of stuck" for the nine stuck traces: only the philosophy near-miss is still working the problem.
PRODUCTIVE_STUCK = {"G-HUM-M-S"}


def read(path, default=None):
    if not os.path.exists(path):
        return default
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def build_gold():
    traces = []
    for name in ("design", "stem", "humanities"):
        for t in read(P("gold", "src", f"{name}.json")):
            t["source"] = "synthetic"
            t["label"] = f"{t['difficulty']}_{t['outcome']}"
            t["stuck_kind"] = None if t["outcome"] == "unstuck" else ("productive" if t["id"] in PRODUCTIVE_STUCK else "unproductive")
            traces.append(t)
    ids = [t["id"] for t in traces]
    assert len(ids) == len(set(ids)) == 18, ids
    cells = {(t["domain"], t["label"]) for t in traces}
    assert len(cells) == 18, "each domain x label cell must have exactly one trace"
    for t in traces:
        assert t["turns"][0]["role"] == "student" and t["turns"][0]["text"] == t["idea"], t["id"]
    with open(P("gold", "gold_v0.json"), "w", encoding="utf-8") as f:
        json.dump({"version": "v0", "note": "SYNTHETIC traces written by an AI model as a first gold set. Edit freely.",
                   "traces": traces}, f, indent=1, ensure_ascii=False)
    cols = ["trace_id", "turn_index", "role", "text", "source", "domain", "subdomain", "scoop",
            "app_version", "idea", "gold_difficulty", "gold_outcome"]
    rows = []
    for t in traces:
        for i, turn in enumerate(t["turns"], 1):
            first = i == 1
            rows.append([t["id"], i, turn["role"], turn["text"], "synthetic" if first else "",
                         t["domain"] if first else "", t["subdomain"] if first else "",
                         t["scoop"] if first else "", "", t["idea"] if first else "",
                         t["difficulty"] if first else "", t["outcome"] if first else ""])
    with open(P("gold", "gold_v0.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(cols)
        w.writerows(rows)
    try:
        import openpyxl
        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = "turns"
        ws.append(cols)
        for r in rows:
            ws.append(r)
        ws2 = wb.create_sheet("README")
        for line in ["One row per turn. Required columns: trace_id, turn_index, role, text.",
                     "role is 'student' or 'assistant' (user/ai/zikelato also accepted).",
                     "Per-trace columns (scoop, domain, app_version, tester, notes) go on the FIRST row of a trace.",
                     "Leave gold_difficulty / gold_outcome empty for real traces unless a human has labelled them.",
                     "Do not put student names or anything personal in any cell.",
                     "The rows below the header in 'turns' are the 18 SYNTHETIC gold traces - replace them with yours."]:
            ws2.append([line])
        os.makedirs(P("templates"), exist_ok=True)
        wb.save(P("templates", "trace_export_template.xlsx"))
    except ImportError:
        print("openpyxl missing - skipped xlsx template")
    return traces


def kappa(a, b):
    n = len(a)
    if n == 0:
        return None
    cats = sorted(set(a) | set(b))
    po = sum(x == y for x, y in zip(a, b)) / n
    pe = sum((a.count(c) / n) * (b.count(c) / n) for c in cats)
    return None if pe == 1 else round((po - pe) / (1 - pe), 3)


def metrics_vs_gold(gold, run):
    g = {t["id"]: t for t in gold}
    res = [r for r in run["results"] if "error" not in r and r["id"] in g]
    n = len(res)
    conf = {a: {b: 0 for b in LABELS} for a in LABELS}
    for r in res:
        conf[g[r["id"]]["label"]][r["label"]] += 1
    gl = [g[r["id"]]["label"] for r in res]
    jl = [r["label"] for r in res]
    go = [g[r["id"]]["outcome"] for r in res]
    jo = [r["outcome"] for r in res]
    gd = [g[r["id"]]["difficulty"] for r in res]
    jd = [r["difficulty"] for r in res]
    acc = lambda x, y: round(sum(p == q for p, q in zip(x, y)) / n, 3) if n else None
    def by(field):
        out = {}
        for r in res:
            k = g[r["id"]].get(field) or "?"
            o = out.setdefault(k, {"n": 0, "outcome_ok": 0, "label_ok": 0})
            o["n"] += 1
            o["outcome_ok"] += r["outcome"] == g[r["id"]]["outcome"]
            o["label_ok"] += r["label"] == g[r["id"]]["label"]
        return out
    sk = [(g[r["id"]]["stuck_kind"], r.get("stuck_kind")) for r in res
          if g[r["id"]]["outcome"] == "stuck" and r["outcome"] == "stuck" and r.get("stuck_kind")]
    sys.path.insert(0, P("scripts")); import checks
    byid = {t["id"]: t for t in gold}
    qc = [checks.quote_check(byid[r["id"]], r) for r in res if r["id"] in byid and r.get("markers")]
    quotes = {"n": sum(q["n"] for q in qc), "not_found": sum(len(q["not_found"]) for q in qc)}
    two = [r for r in res if r.get("difficulty_seeing_whole_conversation")]
    return {"n": n, "n_failed": len(run["results"]) - n, "confusion": conf,
            "quotes": quotes, "wall_two_views": {"n": len(two), "agree": sum(r["difficulty"] == r["difficulty_seeing_whole_conversation"] for r in two)},
            "by_domain": by("domain"), "by_scoop": by("scoop"), "by_difficulty": by("difficulty"),
            "stuck_kind": {"n": len(sk), "agree": sum(a == b for a, b in sk),
                           "pairs": [{"gold": a, "judge": b} for a, b in sk]},
            "acc_label": acc(gl, jl), "acc_outcome": acc(go, jo), "acc_difficulty": acc(gd, jd),
            "kappa_label": kappa(gl, jl), "kappa_outcome": kappa(go, jo), "kappa_difficulty": kappa(gd, jd),
            "misses": [{"id": r["id"], "gold": g[r["id"]]["label"], "judge": r["label"], "score": r["score"]}
                       for r in res if r["label"] != g[r["id"]]["label"]]}


def agreement(r1, r2):
    a = {r["id"]: r for r in r1["results"] if "error" not in r}
    b = {r["id"]: r for r in r2["results"] if "error" not in r}
    ids = [i for i in a if i in b]
    if not ids:
        return None
    f = lambda key: ([a[i][key] for i in ids], [b[i][key] for i in ids])
    out = {"n": len(ids)}
    for key in ("label", "outcome", "difficulty"):
        x, y = f(key)
        out[f"agree_{key}"] = round(sum(p == q for p, q in zip(x, y)) / len(ids), 3)
        out[f"kappa_{key}"] = kappa(x, y)
    sc = [i for i in ids if a[i].get("score") is not None and b[i].get("score") is not None]
    out["mean_abs_score_diff"] = round(sum(abs(a[i]["score"] - b[i]["score"]) for i in sc) / len(sc), 2) if sc else None
    out["disagreements"] = [{"id": i, "a": a[i]["label"], "b": b[i]["label"]} for i in ids if a[i]["label"] != b[i]["label"]]
    return out


COMMIT = re.compile(r"\b(i'll|i will|i'm going to|i am going to|i'm gonna|my plan is)\b", re.I)


def keyword_baseline(gold):
    """Named comparison arm: the cheapest detector anyone would try first.
    Rule: UNSTUCK if the student's last turn contains a commitment phrase (I'll / I will / I'm going to...)."""
    rows = []
    for t in gold:
        last = [u["text"] for u in t["turns"] if u["role"] == "student"][-1]
        pred = "unstuck" if COMMIT.search(last.replace("\u2019", "'")) else "stuck"
        rows.append({"id": t["id"], "gold": t["outcome"], "pred": pred})
    ok = sum(r["gold"] == r["pred"] for r in rows)
    return {"rule": "unstuck if the student's last turn contains I'll / I will / I'm going to / my plan is",
            "n": len(rows), "outcome_ok": ok, "acc_outcome": round(ok / len(rows), 3),
            "misses": [r for r in rows if r["gold"] != r["pred"]]}


def load_literature():
    src = P("research", "sources.tsv")
    doc = P("research", "literature.md")
    if not os.path.exists(src):
        return None
    with open(src, encoding="utf-8") as f:
        rows = list(csv.DictReader(f, delimiter="\t"))
    docs = []
    if os.path.exists(doc):
        text = open(doc, encoding="utf-8").read()
        a = text.find("## Summary")
        b = text.find("\n## 1.", a)
        if a >= 0 and b > a:
            docs.append({"title": "Summary: the most defensible ideas, and where the rubric changed", "open": True,
                         "text": text[a:b].replace("## Summary: the most defensible ideas, and where the v0 rubric should change", "").strip()})
        c = text.find("## Searched and found nothing")
        if c >= 0:
            docs.append({"title": "Searched and found nothing, and walls hit", "open": False,
                         "text": text[c:].split("\n", 1)[1].strip()})
    counts = {}
    for r in rows:
        k = (r.get("read_status") or "?").split(" ")[0]
        counts[k] = counts.get(k, 0) + 1
    return {"sources": rows, "docs": docs, "counts": counts}


def load_cards():
    """Card files written by the research session (site-data/*.json). Rendered in the Background tab."""
    cards = []
    for path in sorted(glob.glob(P("site-data", "*.json"))):
        try:
            data = read(path)
        except Exception as e:
            print(f"  skipped {os.path.basename(path)}: {e}")
            continue
        for c in (data if isinstance(data, list) else data.get("cards", [])):
            if isinstance(c, dict) and c.get("id") and c.get("title") and c.get("schema", "card") == "card":
                c.setdefault("group", os.path.splitext(os.path.basename(path))[0])
                cards.append(c)
    return cards


def load_lineages():
    d = read(P("research", "lineages.json"), None)
    if not d:
        return None
    keep = []
    for L in d.get("lineages", []):
        p1, p2 = L.get("paper1", {}), L.get("paper2", {})
        slim = lambda p: {"title": p.get("title"), "year": p.get("year"), "doi": p.get("doi"),
                          "date": p.get("date_crossref_issued") or p.get("date_openalex")}
        keep.append({"id": L.get("id"), "domain": L.get("domain"), "difficulty_guess": L.get("difficulty_guess"),
                     "paper1": slim(p1), "paper2": slim(p2),
                     "how": L.get("how_paper2_builds_on_paper1"), "start": L.get("student_start_state"),
                     "target": L.get("target_idea"), "giveaway_terms": L.get("giveaway_terms")})
    return {"read_tag": d.get("read_tag"), "selection_rule": d.get("selection_rule"), "caveats": d.get("caveats"),
            "lineages": keep, "pilot": read(P("results", "lineage_pilot.json"), None)}


def load_boundary():
    """Boundary set: harder synthetic traces by a different author. Outcome agreement only (wall depth is from the spec)."""
    src = read(P("gold", "boundary", "boundary_v0.json"), None)
    if not src:
        return None
    traces = src["traces"]; byid = {t["id"]: t for t in traces}
    runs = {}
    for path in sorted(glob.glob(P("results", "boundary_v0.*.json"))):
        run = read(path); name = os.path.basename(path)[len("boundary_v0."):-len(".json")]
        res = [r for r in run["results"] if "error" not in r and r["id"] in byid]
        by_type = {}
        for r in res:
            b = byid[r["id"]]["boundary_type"]; d = by_type.setdefault(b, {"n": 0, "ok": 0})
            d["n"] += 1; d["ok"] += r["outcome"] == byid[r["id"]]["outcome"]
        runs[name] = {"mode": run.get("mode", "rubric"), "n": len(res),
                      "outcome_ok": sum(r["outcome"] == byid[r["id"]]["outcome"] for r in res),
                      "wall_ok": sum(r.get("difficulty") == byid[r["id"]]["difficulty"] for r in res),
                      "by_type": by_type, "results": {r["id"]: {"outcome": r["outcome"], "score": r.get("score"), "difficulty": r.get("difficulty"), "outcome3": r.get("outcome3")} for r in res}}
    return {"note": src.get("note"), "traces": traces, "runs": runs}


def main():
    gold = build_gold()
    rubric = read(P("rubric", "rubric_v0.json"))
    runs = {}
    for path in sorted(glob.glob(P("results", "gold_v0.*.json"))):
        run = read(path)
        name = os.path.basename(path)[len("gold_v0."):-len(".json")]
        run["metrics"] = metrics_vs_gold(gold, run)
        runs[name] = run
    names = list(runs)
    pairs = {}
    for i in range(len(names)):
        for j in range(i + 1, len(names)):
            pairs[f"{names[i]} vs {names[j]}"] = agreement(runs[names[i]], runs[names[j]])
    real = read(P("real", "real_traces.json"), {"traces": []})
    real_runs = {}
    for path in sorted(glob.glob(P("results", "real.*.json"))):
        real_runs[os.path.basename(path)[len("real."):-len(".json")]] = read(path)
    lit = load_literature()
    bundle = {"built_utc": time.strftime("%Y-%m-%d %H:%M UTC", time.gmtime()),
              "rubric": rubric, "gold": gold, "judge_runs": runs, "judge_agreement": pairs,
              "real": real.get("traces", []), "real_note": real.get("note", ""), "real_findings": real.get("findings", []),
              "real_runs": real_runs, "literature": lit, "keyword_baseline": keyword_baseline(gold),
              "boundary": load_boundary(), "arena": read(P("results", "arena_v0.json"), None), "pushy": read(P("results", "arena_pushy.json"), None), "grid": read(P("results", "grid.json"), None), "taxonomy": read(P("taxonomy", "taxonomy.json"), None), "versions_svg": (open(P("figures", "versions.svg"), encoding="utf-8").read() if os.path.exists(P("figures", "versions.svg")) else None), "captions": read(P("for-repo", "benchmark", "site-data", "captions.json"), None), "states": read(P("results", "states.json"), None), "annotations": read(P("results", "annotations.json"), None), "rubric_v02": read(P("rubric", "rubric_v0.2_proposed.json"), None), "figures": read(P("results", "figures.json"), None), "versions": read(P("results", "versions.json"), None), "analysis": read(P("results", "analysis.json"), None), "deck": [x for x in (read(P("site-data", "deck.json"), []) or []) if isinstance(x, dict) and x.get("schema") == "slide"], "cards": load_cards(), "lineage": load_lineages(), "ai2": read(P("research", "ai2-benchmarks.json"), None),
              "labels": LABELS}
    os.makedirs(P("site", "data"), exist_ok=True)
    with open(P("site", "data", "bundle.json"), "w", encoding="utf-8") as f:
        json.dump(bundle, f, ensure_ascii=False)
    # downloadable copies
    for src, dst in ((P("gold", "gold_v0.json"), "gold_v0.json"), (P("gold", "gold_v0.csv"), "gold_v0.csv"),
                     (P("rubric", "rubric_v0.json"), "rubric_v0.json"),
                     (P("templates", "trace_export_template.xlsx"), "trace_export_template.xlsx")):
        if os.path.exists(src):
            with open(src, "rb") as a, open(P("site", "data", dst), "wb") as b:
                b.write(a.read())
    print(f"gold: {len(gold)} traces | judge runs: {names or 'none'} | real traces: {len(bundle['real'])}")
    for n, r in runs.items():
        m = r["metrics"]
        print(f"  {n}: n={m['n']} label acc={m['acc_label']} outcome acc={m['acc_outcome']} "
              f"difficulty acc={m['acc_difficulty']} misses={[x['id'] for x in m['misses']]}")


if __name__ == "__main__":
    main()
