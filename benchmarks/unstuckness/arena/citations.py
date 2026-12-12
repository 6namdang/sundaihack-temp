"""Smallest honest citation count, by script (no model call): in every tutor turn, count checkable-fact markers and citations.
  python arena/citations.py -> results/citations.json
What it counts: lines a tutor labels as a fact ("Fact:" at the start of a line), URLs, DOIs, and "(Author, 2019)"-style references.
What it cannot say: whether an uncited statement is true, or whether a cited source supports the sentence. With zero citations found
there is nothing to check for existence, so the hallucinated-citation count is 0 of 0, which is not the same as 'no hallucination'."""
import json, os, re, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(os.path.join(ROOT, "results", "arena_v0.json"), encoding="utf-8"))
URL = re.compile(r"https?://\S+|www\.\S+"); DOI = re.compile(r"\b10\.\d{4,9}/\S+"); REF = re.compile(r"\(([A-Z][A-Za-z-]+(?: et al\.?| and [A-Z][A-Za-z-]+| & [A-Z][A-Za-z-]+)?),? (?:19|20)\d\d[a-z]?\)")
FACT = re.compile(r"^\s*(?:[-*>]\s*)?(?:\*\*)?fact\b", re.I)
out = {}
for c in D["conversations"]:
    a = out.setdefault(c["arm"], {"conversations": 0, "tutor_turns": 0, "fact_lines": 0, "fact_lines_with_citation": 0, "urls": 0, "dois": 0, "author_year_refs": 0, "examples": []})
    a["conversations"] += 1
    for i, t in enumerate(c["turns"], 1):
        if t["role"] == "student": continue
        a["tutor_turns"] += 1; x = t["text"]
        a["urls"] += len(URL.findall(x)); a["dois"] += len(DOI.findall(x)); a["author_year_refs"] += len(REF.findall(x))
        for line in x.splitlines():
            if FACT.match(line):
                a["fact_lines"] += 1; cited = bool(URL.search(line) or DOI.search(line) or REF.search(line)); a["fact_lines_with_citation"] += cited
                if len(a["examples"]) < 3: a["examples"].append({"blind_id": c["blind_id"], "turn": i, "line": line.strip()[:220], "cited": cited})
labels = {a["arm"]: a["label"] for a in D["arms"]}
for k, v in out.items(): v["label"] = labels.get(k, k); v["citations_total"] = v["urls"] + v["dois"] + v["author_year_refs"]
json.dump({"made_at_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "method": __doc__.split("\n", 2)[2].strip(), "arms": out}, open(os.path.join(ROOT, "results", "citations.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
for k, v in out.items(): print(f"{k:26s} turns={v['tutor_turns']:3d} fact_lines={v['fact_lines']:3d} cited_fact_lines={v['fact_lines_with_citation']} urls={v['urls']} dois={v['dois']} refs={v['author_year_refs']}")
