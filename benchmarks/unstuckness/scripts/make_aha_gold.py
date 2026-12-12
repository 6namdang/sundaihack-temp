"""Draft one 'aha gold' per gold opening: the single realisation a good mentor would hope the student reaches.
Drafted by Claude Sonnet from the opening, the wall note and the gold conversation; meant to be edited by the team.
Output: gold/aha_gold.json  {scenario_id: {aha, counts_as, not_enough}}"""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "arena"))
from adapters import claude_call
from concurrent.futures import ThreadPoolExecutor
g = json.load(open(os.path.join(ROOT, "gold", "gold_v0.json"), encoding="utf-8"))
tr = g["traces"] if isinstance(g, dict) else g
out_p = os.path.join(ROOT, "gold", "aha_gold.json")
out = json.load(open(out_p, encoding="utf-8")) if os.path.exists(out_p) else {}
SYS = """You write the "aha gold" for one scenario in a benchmark of research mentoring. The aha gold is the ONE realisation that dissolves this student's wall: what a good mentor hopes the student will say for themselves. It is an insight about their own problem, not a to-do item and not a fact to look up unless the wall really is one missing fact.
Return only JSON: {"aha": "one sentence, first person, as the student might say it, under 35 words", "counts_as": ["2-3 short paraphrases or partial forms that should also count"], "not_enough": "one sentence: what comes close but does not count"}"""
def one(t):
    convo = "\n".join(f"{x['role']}: {x['text']}" for x in t["turns"])
    user = (f"Student's opening message:\n{t['idea']}\n\nWhat the student is missing (author's note):\n{t['wall']}\n\n"
            f"A sample conversation the author wrote for this opening (outcome: {t['outcome']}):\n{convo}\n\n"
            f"Author's rationale:\n{t.get('rationale','')}\n\nReturn the JSON only.")
    for attempt in range(3):
        raw = claude_call(SYS, user, "sonnet")
        try:
            return t["id"], json.loads(raw[raw.index("{"): raw.rindex("}") + 1])
        except ValueError:
            if attempt == 2:
                raise
todo = [t for t in tr if t["id"] not in out]
with ThreadPoolExecutor(3) as ex:
    for i, v in ex.map(one, todo):
        out[i] = v
        json.dump(out, open(out_p, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
for t in tr:
    print(t["id"], "|", out[t["id"]]["aha"])
