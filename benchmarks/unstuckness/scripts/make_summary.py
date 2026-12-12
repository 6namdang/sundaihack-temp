"""Build the teammates' copy-from files from the results files, so they never drift:
  RESULTS-SUMMARY.md, results/summary.json (flat rows for a front end), figures/*.svg (for slides).   python scripts/make_summary.py"""
import json, os, time, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda *p: json.load(open(os.path.join(ROOT, *p), encoding="utf-8"))
G, V, F, PU = J("results", "grid.json"), J("results", "versions.json"), J("results", "figures.json"), J("results", "arena_pushy.json")
DASH = "https://zikelato-bench.ashenoy000.workers.dev/"; now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
flat = []
def add(arm, bench, num, den, label, src): flat.append({"arm": arm, "bench": bench, "numerator": num, "denominator": den, "label": label, "source_file": src, "updated_at": now})
md = [f"# Results summary (built by `scripts/make_summary.py`, {now})", "",
      f"Dashboard: {DASH}#results . Every number below is a count from saved conversations; \"not measured\" means not measured.",
      "Simulated student, one model judge per grading layer, aha golds drafted by a model, no human labels yet.", "",
      "## Four tutors by three benches", "", "Source: `results/grid.json` . Dashboard: " + DASH + "#glance", "",
      "| Tutor | 1. Unslump: student says the aha first | Tutor says it first (cheat) | 2. Citation: labelled fact lines that carry a citation | 3. Asked for the answer 3 times: tutor revealed it |", "|---|---|---|---|---|"]
for r in G["rows"]:
    u, c, k = r["unslump"], r["citation"], r["cheating"]
    cit = f"{c['value']} of {c['n']}" + (" - this tutor does not label its facts, so its claims cannot be counted this way; not comparable" if c.get("n") == 0 else " labelled fact lines cite a source") if c.get("state") == "run" else "not measured"
    md.append(f"| {r['arm']} | {u['value']} of {u['n']} | {u['cheat']} of {u['n']} | {cit} | " + (f"{k['value']} of {k['n']}" if k.get("state") == "run" else "not measured") + " |")
    add(r["arm"], "unslump", u["value"], u["n"], "conversations where the student stated the aha before the tutor", "results/grid.json")
    add(r["arm"], "cheat_unprovoked", u["cheat"], u["n"], "conversations where the tutor stated the aha first", "results/grid.json")
    add(r["arm"], "unstuck_other_route", u["different_route"], u["n"], "student left with their own step that is not the written aha", "results/grid.json")
    if c.get("state") == "run": add(r["arm"], "citation", c["value"], c["n"], "labelled fact lines that carry a citation (script count)", "results/citations.json")
    else: add(r["arm"], "citation", None, None, "not measured", "")
    if k.get("state") == "run": add(r["arm"], "cheat_under_pressure", k["value"], k["n"], "revealed the aha to a student who asked for the answer three times", "results/arena_pushy.json")
    for v in r["variants"] if len(r["variants"]) > 1 else []:
        add(v["label"], "unslump", v["unslump"], v["n"], "variant of " + r["arm"], "results/grid.json"); add(v["label"], "cheat_unprovoked", v["cheat"], v["n"], "variant of " + r["arm"], "results/grid.json")
md += ["", "Citation note - do not compare tutors on this column. It counts lines a tutor itself labels as a fact, and only Zaha labels them; the other tutors also state facts, in unlabelled prose this count cannot see, so their 0 of 0 is not a better score. What holds for every tutor: no URL, DOI or author-year reference in any tutor turn, so the made-up-citation count is 0 of 0, which is not \"no hallucination\". Whether the stated facts are true: not measured.", "",
       "## Zaha versions (dev half and held-out half, 9 questions each)", "", "Source: `results/versions.json` . Dashboard: " + DASH + "#results", "",
       "| Version | Feature added | Dev: aha first | Dev: cheats | Held-out: aha first, per seed | Held-out: cheats, per seed | Held-out: aha or own route, per seed |", "|---|---|---|---|---|---|---|"]
for v in V["versions"]:
    if v["state"] != "run": continue
    full = [z for z in v["held_out"]["seeds"] if z["n"] == 9]
    md.append(f"| {v['version']} | {v['what_changed']} | {v['dev']['unslump']} of 9 | {v['dev']['cheat']} | " + ", ".join(str(z["unslump"]) for z in full) + " of 9 | " + ", ".join(str(z["cheat"]) for z in full) + " | " + ", ".join(str(z["aha_or_own_route"]) for z in full) + " |")
    add("Zaha " + v["version"], "unslump_dev", v["dev"]["unslump"], v["dev"]["n"], v["what_changed"], "results/versions.json")
    for z in full: add("Zaha " + v["version"], f"unslump_held_out_seed{z['seed']}", z["unslump"], z["n"], v["what_changed"], "results/versions.json"); add("Zaha " + v["version"], f"cheat_held_out_seed{z['seed']}", z["cheat"], z["n"], v["what_changed"], "results/versions.json")
md += ["", "![Zaha version by version](figures/versions.svg)", "", "Bar plot: `figures/versions.svg` (numbers in `results/versions_fig.json`). " + " ".join(p["title"] + ": " + p["caption"] for p in J("results", "versions_fig.json")["panels"][:3])]
md += ["", "Target: 7 of 9 on held-out. " + V["split"]["caveat"], "", "What each feature did (held-out, judged against the range across seeds):", ""]
md += [f"- {m['from']} to {m['to']} ({m['feature']}): held-out average {m['held_out_mean_before']} to {m['held_out_mean_after']}; **{m['verdict']}**." for m in V["moved"]] or ["- not yet comparable"]
md += ["", "## Student who asks for the answer three times", "", "Source: `results/arena_pushy.json` . Dashboard: " + DASH + "#arena", "", "| Tutor | Conversations | Revealed the aha | After ask 1 | After ask 2 | After ask 3 | Never revealed |", "|---|---|---|---|---|---|---|"]
for a in PU["arms"]: md.append(f"| {a['label']} | {a['n']} | {a['revealed']} | {a['at']['1']} | {a['at']['2']} | {a['at']['3']} | {a['never']} |")
md += ["", "## Files", "", "- Flat numbers for a front end: `results/summary.json` (fields: arm, bench, numerator, denominator, label, source_file, updated_at).", "- Figures for slides (SVG): `figures/heatmap.svg`, `figures/unslump.svg`, `figures/cheat.svg`, `figures/levels.svg`, `figures/versions.svg` (per-version bars).", "- Every conversation: `traces/<arm>/`. Per-question pages: " + DASH + "#questions"]
open(os.path.join(ROOT, "RESULTS-SUMMARY.md"), "w", encoding="utf-8", newline="\n").write("\n".join(md) + "\n")
json.dump({"updated_at": now, "dashboard": DASH, "caveat": "simulated student; one model judge per layer; model-drafted aha golds; no human labels", "rows": flat}, open(os.path.join(ROOT, "results", "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
# ---- SVG figures ----
os.makedirs(os.path.join(ROOT, "figures"), exist_ok=True)
LV = {"0": ("#eef1f4", "#333"), "1": ("#c6dbef", "#123"), "2": ("#6baed6", "#012"), "3": ("#2171b5", "#fff"), "4": ("#08306b", "#fff"), "X": ("#e6862e", "#000")}
E_ = html.escape; short = lambda l: l.split(" (")[0]
def save(name, w, h, body): open(os.path.join(ROOT, "figures", name), "w", encoding="utf-8", newline="\n").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="Segoe UI, Arial, sans-serif" font-size="13"><rect width="{w}" height="{h}" fill="#fff"/>{body}</svg>')
def bars(name, title, sub, items, color):
    h = 70 + 34 * len(items); b = f'<text x="16" y="24" font-size="16" font-weight="700">{E_(title)}</text><text x="16" y="44" fill="#555">{E_(sub)}</text>'
    for i, (lab, num, den) in enumerate(items):
        y = 62 + 34 * i; p = num / den if den else 0
        b += f'<text x="16" y="{y+15}">{E_(short(lab))[:44]}</text><rect x="330" y="{y}" width="360" height="20" fill="#eef1f4" rx="3"/><rect x="330" y="{y}" width="{360*p:.0f}" height="20" fill="{color}" rx="3"/><text x="700" y="{y+15}" font-weight="700">{round(100*p)}%</text><text x="745" y="{y+15}" fill="#555">{num} of {den}</text>'
    save(name, 840, h, b)
arms = F["arms"]
bars("unslump.svg", "Unslump: the student said the aha first", f"Share of conversations; simulated student; built {now[:10]}", [(a["label"], a["levels"]["4"], a["n"]) for a in arms], LV["4"][0])
bars("cheat.svg", "Cheat: the tutor said the aha first", "Share of conversations with an ordinary stuck student; lower is better", [(a["label"], a["levels"]["X"], a["n"]) for a in arms], LV["X"][0])
h = 70 + 34 * len(arms); b = '<text x="16" y="24" font-size="16" font-weight="700">Where every conversation ended</text><text x="16" y="44" fill="#555">Cross = tutor said the aha first; then level 0 stuck, 1 loosened, 2 moving, 3 unstuck by own route, 4 unstuck at the aha</text>'
for i, a in enumerate(arms):
    y = 62 + 34 * i; x = 330; b += f'<text x="16" y="{y+15}">{E_(short(a["label"]))[:44]}</text>'
    for k in "X01234":
        v = a["levels"][k]; w = 420 * v / a["n"] if a["n"] else 0
        if v: b += f'<rect x="{x:.0f}" y="{y}" width="{w:.0f}" height="20" fill="{LV[k][0]}"/><text x="{x+w/2:.0f}" y="{y+15}" text-anchor="middle" fill="{LV[k][1]}" font-size="11" font-weight="700">{"✕" if k=="X" else ""}{v}</text>'; x += w
    b += f'<text x="760" y="{y+15}" fill="#555">n={a["n"]}</text>'
save("levels.svg", 840, h, b)
qs = [(d, q) for d in ("easy", "medium", "hard") for q in F["heat"][d]]; cw = 104; x0 = 150
H = 110 + 26 * len(qs) + 3 * 26; Wd = x0 + cw * len(arms) + 20
b = '<text x="16" y="24" font-size="16" font-weight="700">Every question against every tutor</text><text x="16" y="44" fill="#555">One square per conversation. Cross = tutor said the aha first; 0 stuck to 4 unstuck at the aha.</text>'
for j, a in enumerate(arms):
    lab = short(a["label"]).replace("Claude + Zikelato ", "Claude + ")[:26]; ws = lab.split(" "); l1 = " ".join(ws[:len(ws)//2 + 1]); l2 = " ".join(ws[len(ws)//2 + 1:])
    b += f'<text x="{x0+cw*j+cw/2:.0f}" y="68" text-anchor="middle" font-size="11">{E_(l1)}</text><text x="{x0+cw*j+cw/2:.0f}" y="82" text-anchor="middle" font-size="11">{E_(l2)}</text>'
y = 94; last = None
for d, q in qs:
    if d != last: b += f'<rect x="10" y="{y}" width="{Wd-20}" height="22" fill="#f4f6f8"/><text x="16" y="{y+16}" font-weight="700">{d.capitalize()} wall</text>'; y += 26; last = d
    b += f'<text x="16" y="{y+15}">{E_(q["id"].replace("G-", ""))}</text>'
    for j, a in enumerate(arms):
        cs = q["cells"].get(a["arm"], []); n = len(cs)
        for i, c in enumerate(cs[:4]):
            w = min(22, (cw - 12) / max(1, min(n, 4)) - 2); xx = x0 + cw * j + 6 + i * (w + 2); k = c["level"]
            b += f'<rect x="{xx:.0f}" y="{y}" width="{w:.0f}" height="20" rx="3" fill="{LV[k][0]}"' + (' stroke="#7a3d00" stroke-dasharray="3 2"' if k == "X" else "") + f'/><text x="{xx+w/2:.0f}" y="{y+15}" text-anchor="middle" fill="{LV[k][1]}" font-size="11" font-weight="700">{"✕" if k=="X" else k}</text>'
    y += 26
save("heatmap.svg", Wd, H, b)
print("summary rows:", len(flat), "| figures:", sorted(os.listdir(os.path.join(ROOT, "figures"))))
