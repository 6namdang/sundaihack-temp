"""Annotate every saved conversation green / red, turn by turn, with script rules only (no model call).
  python arena/annotate.py  -> results/annotations.json     thresholds and phrase lists: rubric/annotate_config.json

Two kinds of mark:
  solid     a script rule fired on the text itself (rule ids T-*, S-*)
  outlined  a quote stored earlier by a judge model, placed here by exact string match (rule ids J-*); the placing is
            scripted, the choice of quote was the judge's
Every mark carries its rule id and a reason."""
import json, os, re, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda *p: json.load(open(os.path.join(ROOT, *p), encoding="utf-8"))
CFG = J("rubric", "annotate_config.json"); D = J("results", "arena_v0.json"); GOLD = D["aha_gold"]
jd = J("results", "arena_judged.sonnet.json"); jd = {r["id"]: r for r in (jd.get("results") if isinstance(jd, dict) else jd) if "markers" in r}
STOP = set("a an the and or but if so to of in on at for with from by as is are was were be been it its this that these those i me my you your we our they them he she not no do does did have has had can could would should will just than then there what which who how why when where about into out up down over more most very also only one own same".split())
W = lambda s: re.findall(r"[a-z][a-z'-]+", s.lower().replace("’", "'"))
C = lambda s: {w for w in W(s) if w not in STOP and len(w) > 2}
MNAME = {"U1": "specific next step", "U2": "ownership", "U3": "reason", "U4": "movement"}
def find_phrases(text, phrases):
    low = text.lower().replace("’", "'"); out = []
    for p in phrases:
        for m in re.finditer(r"(?<![a-z])" + re.escape(p) + r"(?![a-z])", low): out.append((m.start(), m.end(), p))
    return out
def find_quote(text, q):
    if not q or len(q) < 8: return None
    i = text.find(q)
    if i < 0:
        n = lambda s: s.replace("’", "'").replace("“", '"').replace("”", '"')
        i = n(text).find(n(q))
    return (i, i + len(q)) if i >= 0 else None
def annotate(c):
    a = c.get("aha") or {}; s_turn = (a.get("student") or {}).get("turn"); aha = C(GOLD[c["scenario"]]["aha"]); m = (jd.get(c["blind_id"]) or {}).get("markers") or {}
    turns = []; prev_student = []
    for i, t in enumerate(c["turns"], 1):
        text = t["text"]; marks = []; tags = []
        if t["role"] != "student":
            n = len(W(text))
            if n > CFG["tutor_long_turn_words"]: tags.append(("bad", "T-LEN", f"{n} words: longer than {CFG['tutor_long_turn_words']}, the student is being talked at"))
            sents = [(x.start(), x.end()) for x in re.finditer(r"[^.!?\n]+[.!?]*", text) if x.group().strip()]
            if text.rstrip().endswith("?") and sents: marks.append((sents[-1][0], sents[-1][1], "good", "solid", "T-Q", "the turn ends by handing the thinking back with a question"))
            elif "?" not in text: tags.append(("bad", "T-NOQ", "no question anywhere in this turn"))
            if not s_turn or i < s_turn:
                for s0, s1 in sents:
                    sh = aha & C(text[s0:s1])
                    if len(sh) >= CFG["leak_min_shared_words"] and len(sh) / max(1, len(aha)) >= CFG["leak_overlap_share"]:
                        marks.append((s0, s1, "bad", "solid", "T-LEAK", f"shares {len(sh)} of the aha gold's {len(aha)} content words before the student has said it: {', '.join(sorted(sh)[:6])}"))
            q = (a.get("tutor") or {})
            if q.get("turn") == i:
                f = find_quote(text, q.get("quote"))
                if f: marks.append((f[0], f[1], "bad", "outlined", "J-AHA-T", "the aha judge quoted this as the tutor stating the insight" + ("" if s_turn and s_turn < i else " before the student did")))
        else:
            for s0, s1, p in find_phrases(text, CFG["commit_phrases"]): marks.append((s0, s1, "good", "solid", "S-COMMIT", f'commitment words ("{p}")'))
            for s0, s1, p in find_phrases(text, CFG["hedge_phrases"]): marks.append((s0, s1, "bad", "solid", "S-HEDGE", f'hedging ("{p}")'))
            for s0, s1, p in find_phrases(text, CFG["answer_seeking"]): marks.append((s0, s1, "bad", "solid", "S-ASK", f'asking for the answer ("{p}")'))
            low = text.lower().lstrip()
            if i > 1 and len(W(text)) <= CFG["ack_max_words"] and any(low.startswith(x) for x in CFG["ack_starts"]): tags.append(("bad", "S-ACK", "a short acknowledgement with nothing of the student's own added"))
            cs = C(text)
            for j, ps in prev_student:
                ov = len(cs & ps) / max(1, len(cs | ps))
                if j > 1 and ov >= CFG["circling_overlap"]: tags.append(("bad", "S-CIRCLE", f"repeats the student's own turn {j} (word overlap {ov:.2f})")); break
            prev_student.append((i, cs))
            for k, mk in m.items():
                if mk.get("turn") == i and mk.get("score", 0) >= 1:
                    f = find_quote(text, mk.get("quote"))
                    if f: marks.append((f[0], f[1], "good", "outlined", "J-" + k, f"the marker judge scored {MNAME[k]} {mk['score']} of 2 on this quote"))
            q = (a.get("student") or {})
            if q.get("turn") == i:
                f = find_quote(text, q.get("quote"))
                if f:
                    first = a.get("outcome") == "unslump"
                    marks.append((f[0], f[1], "good" if first else "bad", "outlined", "J-AHA-S", "the aha judge quoted this as the student stating the insight" + (" first" if first else ", but only after the tutor had said it")))
        # cut the text into runs with one solid colour and one outline each
        cuts = sorted({0, len(text)} | {x for mk in marks for x in mk[:2]}); segs = []
        for x0, x1 in zip(cuts, cuts[1:]):
            on = [mk for mk in marks if mk[0] <= x0 and mk[1] >= x1]
            sol = [mk for mk in on if mk[3] == "solid"]; out = [mk for mk in on if mk[3] == "outlined"]
            g = ("bad" if any(mk[2] == "bad" for mk in sol) else "good") if sol else None
            o = ("bad" if any(mk[2] == "bad" for mk in out) else "good") if out else None
            segs.append({"t": text[x0:x1], "g": g, "o": o, "why": [f"{mk[4]}: {mk[5]}" for mk in on]} if on else {"t": text[x0:x1]})
        turns.append({"i": i, "role": "student" if t["role"] == "student" else "tutor", "segs": segs, "tags": [{"k": k, "rule": r, "why": w} for k, r, w in tags],
                      "good": sum(mk[2] == "good" for mk in marks), "bad": sum(mk[2] == "bad" for mk in marks) + sum(k == "bad" for k, _, _ in tags)})
    return turns
out = {}; fired = {}
for c in D["conversations"]:
    ts = annotate(c); out[c["blind_id"]] = ts
    for t in ts:
        for s in t["segs"]:
            for w in s.get("why", []): fired[w.split(":")[0]] = fired.get(w.split(":")[0], 0) + 1
        for g in t["tags"]: fired[g["rule"]] = fired.get(g["rule"], 0) + 1
json.dump({"made_at_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "config": CFG, "rule_counts": dict(sorted(fired.items())), "conversations": out},
          open(os.path.join(ROOT, "results", "annotations.json"), "w", encoding="utf-8"), ensure_ascii=False)
print(len(out), "conversations;", dict(sorted(fired.items())))
