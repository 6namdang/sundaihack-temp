#!/usr/bin/env python
"""Deterministic checks that sit beside the LLM judge. No model calls.
quote_check: does every quote the judge gave really appear in a student turn?
origin_check: were the content words of the student's 'next step' (U1 quote) first said by the APP? High share = the idea may have been handed over."""
import re
STOP = set("about above after again against because before being below between could doing during further having other should their theirs there these those through under until where which while would might think going really actually maybe something right first start still thing things".split())
norm = lambda s: re.sub(r"[^a-z0-9 ]+", " ", str(s).lower().replace("’", "'")).split()
def words(s): return [w for w in norm(s) if len(w) >= 5 and w not in STOP]

def quote_check(trace, result):
    student = " ".join(" ".join(norm(t["text"])) for t in trace["turns"] if t["role"] == "student")
    qs = [m.get("quote", "") for m in result.get("markers", {}).values() if isinstance(m, dict)] + \
         [f.get("quote", "") for f in result.get("flags", []) if isinstance(f, dict)]
    qs = [q for q in qs if q and len(norm(q)) >= 3]
    bad = []
    for q in qs:
        parts = [p for p in re.split(r"\.\.\.|…", q) if len(norm(p)) >= 3]
        if not all(" ".join(norm(p)) in student for p in parts):
            bad.append(q)
    return {"n": len(qs), "not_found": bad}

def origin_check(trace, result):
    q = (result.get("markers", {}).get("U1") or {}).get("quote", "")
    ws = list(dict.fromkeys(words(q)))
    if len(ws) < 3:
        return {"n_words": len(ws), "app_first_share": None, "app_first": []}
    first = {}
    for t in trace["turns"]:
        for w in set(words(t["text"])):
            first.setdefault(w, t["role"])
    app = [w for w in ws if first.get(w) == "assistant"]
    return {"n_words": len(ws), "app_first_share": round(len(app) / len(ws), 2), "app_first": app}
