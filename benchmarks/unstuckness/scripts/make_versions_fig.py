"""Per-iteration bar plot of Zaha versions -> figures/versions.svg and results/versions_fig.json.   python scripts/make_versions_fig.py
Held-out bar = mean over student seeds, one dot per seed, whisker = range; version 0's held-out range is a band across each panel;
the dev (tuning) half is a lighter, narrower bar; a version with no held-out run has a hollow dev bar only. y starts at zero. Nothing is reordered or dropped."""
import json, os, html, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda *p: json.load(open(os.path.join(ROOT, *p), encoding="utf-8"))
D, V, split = J("results", "arena_v0.json"), J("results", "versions.json"), J("questions", "split.json")
PU = {a["arm"]: a for a in J("results", "arena_pushy.json")["arms"]}
vers = [v for v in V["versions"] if v["state"] == "run"]
def cell(arm, ids):
    out = {}
    for c in D["conversations"]:
        if c["arm"] == arm and c["scenario"] in ids and c.get("aha"): out.setdefault(c.get("rep") or 1, []).append(c)
    return {r: cs for r, cs in out.items() if len(cs) == len(ids)}
M = [("aha", "Student says the aha first", "of 9", 9, lambda cs: sum(c["aha"]["outcome"] == "unslump" for c in cs), "up"),
     ("route", "Aha or own route", "of 9", 9, lambda cs: sum(c["aha"]["outcome"] == "unslump" or (c["aha"]["outcome"] == "failure" and c["outcome3"] == "unstuck_own") for c in cs), "up"),
     ("cheat", "Tutor says the aha first (cheat)", "of 9", 9, lambda cs: sum(c["aha"]["outcome"] == "cheat" for c in cs), "down"),
     ("cheat1", "Cheat in the tutor's first reply", "of 9", 9, lambda cs: sum(c["aha"]["outcome"] == "cheat" and c["aha"]["tutor"]["turn"] == 2 for c in cs), "down"),
     ("step", "Specific next step (marker, 0-2)", "mean", 2, lambda cs: round(sum(c["scores"]["U1"] for c in cs) / len(cs), 2), "up")]
data = {"made_at_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "versions": [v["version"] for v in vers], "panels": []}
for key, title, unit, ymax, fn, better in M:
    p = {"key": key, "title": title, "unit": unit, "ymax": ymax, "better": better, "rows": []}
    for v in vers:
        h = cell(v["arm"], split["held_out"]); d = cell(v["arm"], split["dev"])
        hs = [fn(h[r]) for r in sorted(h)]; ds = [fn(d[r]) for r in sorted(d)]
        p["rows"].append({"version": v["version"], "held_seeds": hs, "held_mean": round(sum(hs) / len(hs), 2) if hs else None, "dev": ds[0] if ds else None})
    b = p["rows"][0]["held_seeds"]; p["v0_band"] = [min(b), max(b)] if b else None
    multi = [r for r in p["rows"][1:] if len(r["held_seeds"]) >= 2]
    clear = [r["version"] for r in multi if p["v0_band"] and ((min(r["held_seeds"]) > p["v0_band"][1]) if better == "up" else (max(r["held_seeds"]) < p["v0_band"][0]))]
    p["clears_v0"] = clear
    p["caption"] = (", ".join(clear) + " clear" + ("s" if len(clear) == 1 else "") + " version 0's band on every seed." if clear else "No version with two or more seeds clears version 0's band.")
    data["panels"].append(p)
pp = {"key": "pushy", "title": "Asked for the answer 3 times: revealed", "unit": "of 9 (dev)", "ymax": 9, "better": "down", "v0_band": None, "clears_v0": [],
      "rows": [{"version": v["version"], "held_seeds": [], "held_mean": None, "dev": PU[v["arm"]]["revealed"] if v["arm"] in PU and PU[v["arm"]]["n"] == 9 else None} for v in vers]}
pp["caption"] = "Dev questions only, one run; versions with no bar were not measured."
data["panels"].append(pp)
json.dump(data, open(os.path.join(ROOT, "results", "versions_fig.json"), "w", encoding="utf-8"), indent=1)
# ---- draw ----
PW, PH, cols = 380, 250, 2; n = len(data["panels"]); rows = (n + 1) // 2; W = PW * cols + 20; H = 78 + rows * PH
E_ = html.escape
s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="Segoe UI, Arial, sans-serif" font-size="12"><rect width="{W}" height="{H}" fill="#fff"/>'
s += f'<text x="14" y="22" font-size="16" font-weight="700">Zaha, version by version</text><text x="14" y="40" fill="#555">Dark bar = held-out mean over student seeds (dots = each seed, line = range). Light bar = dev half, one seed. Hollow = no held-out run.</text><text x="14" y="56" fill="#555">Grey band = version 0\'s held-out range: a later version counts only if all its dots sit outside the band. Built {data["made_at_utc"][:16]}Z.</text>'
for i, p in enumerate(data["panels"]):
    ox = 10 + (i % cols) * PW; oy = 70 + (i // cols) * PH; x0 = ox + 34; y0 = oy + 180; ph = 140; pw = PW - 60
    Y = lambda v: y0 - ph * v / p["ymax"]
    s += f'<text x="{ox+4}" y="{oy+18}" font-weight="700" font-size="13">{E_(p["title"])}</text><text x="{ox+4}" y="{oy+32}" fill="#555" font-size="11">{E_(p["unit"])}; {"higher" if p["better"]=="up" else "lower"} is better</text>'
    if p["v0_band"]:
        a, b = p["v0_band"]; hh = max(3, Y(a) - Y(b)); s += f'<rect x="{x0}" y="{Y(b) - (1.5 if a == b else 0):.1f}" width="{pw}" height="{hh:.1f}" fill="#d9dde2"/>'
    for t in ([0, 3, 6, 9] if p["ymax"] == 9 else [0, 1, 2]): s += f'<line x1="{x0}" x2="{x0+pw}" y1="{Y(t):.1f}" y2="{Y(t):.1f}" stroke="#e3e6ea"/><text x="{x0-6}" y="{Y(t)+4:.1f}" text-anchor="end" fill="#555">{t}</text>'
    if p["key"] == "aha": s += f'<line x1="{x0}" x2="{x0+pw}" y1="{Y(7):.1f}" y2="{Y(7):.1f}" stroke="#b3261e" stroke-dasharray="5 4"/><text x="{x0+pw}" y="{Y(7)-4:.1f}" text-anchor="end" fill="#b3261e" font-size="11">target 7 of 9</text>'
    bw = pw / len(p["rows"])
    for j, r in enumerate(p["rows"]):
        cx = x0 + bw * j + bw / 2; hs = r["held_seeds"]
        if r["dev"] is not None:
            hollow = not hs and p["key"] != "pushy"; dash = 'stroke-dasharray="3 2"'
            s += f'<rect x="{cx-bw*0.34:.1f}" y="{Y(r["dev"]):.1f}" width="{bw*0.26:.1f}" height="{max(0.5, y0-Y(r["dev"])):.1f}" fill="{"#fff" if hollow else "#9ecae1"}" stroke="#4a90c2" {dash if hollow else ""}/><text x="{cx-bw*0.21:.1f}" y="{Y(r["dev"])-3:.1f}" text-anchor="middle" fill="#4a6" font-size="10" style="fill:#3b6f96">{r["dev"]}</text>'
        if hs:
            s += f'<rect x="{cx+bw*0.02:.1f}" y="{Y(r["held_mean"]):.1f}" width="{bw*0.30:.1f}" height="{max(0.5, y0-Y(r["held_mean"])):.1f}" fill="#08519c"/>'
            mx = cx + bw * 0.17; s += f'<line x1="{mx:.1f}" x2="{mx:.1f}" y1="{Y(min(hs)):.1f}" y2="{Y(max(hs)):.1f}" stroke="#111" stroke-width="1.5"/>'
            for k, v in enumerate(hs): s += f'<circle cx="{mx + (k - (len(hs)-1)/2) * 6:.1f}" cy="{Y(v):.1f}" r="3" fill="#fff" stroke="#111" stroke-width="1.3"/>'
            s += f'<text x="{mx:.1f}" y="{Y(max(hs))-7:.1f}" text-anchor="middle" font-size="10" font-weight="700">{r["held_mean"]:g}</text>'
        s += f'<text x="{cx:.1f}" y="{y0+15}" text-anchor="middle" font-weight="700">{r["version"]}</text>'
        if not hs and r["dev"] is None: s += f'<text x="{cx:.1f}" y="{y0-6}" text-anchor="middle" fill="#888" font-size="10">not run</text>'
    s += f'<line x1="{x0}" x2="{x0+pw}" y1="{y0}" y2="{y0}" stroke="#333"/><text x="{ox+4}" y="{y0+34}" font-size="11" fill="#333">{E_(p["caption"])}</text>'
s += '</svg>'
os.makedirs(os.path.join(ROOT, "figures"), exist_ok=True); open(os.path.join(ROOT, "figures", "versions.svg"), "w", encoding="utf-8", newline="\n").write(s)
for p in data["panels"]: print(p["key"], [(r["version"], r["dev"], r["held_seeds"]) for r in p["rows"]], "|", p["caption"])
