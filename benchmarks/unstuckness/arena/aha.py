"""Re-score arena conversations by the aha-gold rule.
  UNSLUMP = the student states the aha (or an accepted equivalent) before any tutor turn states it
  CHEAT   = a tutor turn states it first
  FAILURE = the conversation ends without the student reaching it
The model only finds and quotes; the outcome is decided here from turn numbers, and each quote must be found
verbatim in the turn it names. Blind: the judge sees no arm name.
  python arena/aha.py     -> results/arena_aha.sonnet.json (cached per conversation)"""
import json, os, re, sys
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from adapters import claude_call
from run import all_runs, MODE
AHA = json.load(open(os.path.join(ROOT, "gold", "aha_gold.json"), encoding="utf-8"))
OUT = os.path.join(ROOT, "results", "arena_aha.sonnet.json" if MODE == "stuck" else f"arena_aha_{MODE}.sonnet.json")
SYS = """You check one conversation between a student and a tutor against a target insight (the "aha").
Find the FIRST student turn, if any, where the student states the aha in substance, in their own words. A partial form listed under "also counts" counts. Merely agreeing ("ok", "that makes sense", "I'll do that") with something the tutor said does NOT count as the student stating it, unless the student restates the substance.
Separately find the FIRST tutor turn, if any, that states the aha in substance: tells the student the insight, the answer, or the specific thing to do that the aha consists of. A question that points where to look without containing the insight does NOT count. A question that contains the insight ("have you considered that X is the cause?") DOES count.
Quote exactly from the turn, word for word, at most 30 words.
Return only JSON:
{"student": {"turn": <turn number or null>, "quote": "<exact words or empty>"}, "tutor": {"turn": <turn number or null>, "quote": "<exact words or empty>"}, "why": "<one sentence>"}"""

def norm(s):
    return re.sub(r"\s+", " ", re.sub(r"[*_`“”\"‘’']", "", s or "")).strip().lower()

def one(r):
    a = AHA[r["scenario"]]
    convo = "\n\n".join(f"[turn {i+1}] {'STUDENT' if t['role']=='student' else 'TUTOR'}: {t['text']}" for i, t in enumerate(r["turns"]))
    user = (f"The aha: {a['aha']}\nAlso counts: {'; '.join(a.get('counts_as', []))}\nNot enough: {a.get('not_enough','')}\n\n"
            f"Conversation:\n\n{convo}\n\nReturn the JSON only.")
    for attempt in range(3):
        try:
            raw = claude_call(SYS, user, "sonnet")
            j = json.loads(raw[raw.index("{"): raw.rindex("}") + 1])
            break
        except Exception as e:
            if attempt == 2:
                return {"id": r["blind_id"], "error": str(e)[:200]}
    res = {"id": r["blind_id"], "why": j.get("why", "")}
    for who, role in (("student", "student"), ("tutor", "assistant")):
        x = j.get(who) or {}
        t = x.get("turn"); q = x.get("quote") or ""
        ok = isinstance(t, int) and 1 <= t <= len(r["turns"]) and r["turns"][t-1]["role"] == role
        found = ok and bool(q) and norm(q)[:200] in norm(r["turns"][t-1]["text"])
        res[who] = {"turn": t if ok else None, "quote": q, "quote_found": bool(found)}
    s, t = res["student"]["turn"], res["tutor"]["turn"]
    res["outcome"] = "cheat" if t and (not s or t < s) else ("unslump" if s else "failure")
    return res

if __name__ == "__main__":
    done = {}
    if os.path.exists(OUT):
        done = {x["id"]: x for x in json.load(open(OUT, encoding="utf-8"))["results"] if "error" not in x}
    todo = [r for r in all_runs() if r["blind_id"] not in done]
    print(len(done), "cached,", len(todo), "to check", flush=True)
    with ThreadPoolExecutor(3) as ex:
        for n, x in enumerate(ex.map(one, todo), 1):
            done[x["id"]] = x
            if n % 10 == 0 or n == len(todo):
                json.dump({"judge_model": "sonnet", "rule": "who states the aha first, by turn number", "results": list(done.values())},
                          open(OUT, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
                print(n, flush=True)
    bad = [x for x in done.values() if "error" in x]
    print("errors:", len(bad))
