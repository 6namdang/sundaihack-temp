"""Event judge + state machine: stuck -> loose -> moving -> unstuck (-> aha), from yes/no events with quotes.
  python arena/events.py            judge conversations not yet judged (one model call each, cached), then run the machine
  python arena/events.py machine    only re-run the script state machine on stored events (no model call)
  python arena/events.py --only G-STEM-M-U,G-DES-M-U   judge only these questions first
Definitions: rubric/events.json. Outputs: results/events.sonnet.json (raw, quote-checked), results/states.json."""
import json, os, re, sys, time
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
J = lambda *p: json.load(open(os.path.join(ROOT, *p), encoding="utf-8"))
DEF = J("rubric", "events.json"); EV = DEF["events"]
OUT = os.path.join(ROOT, "results", "events.sonnet.json")
MODEL_CODES = [k for k in EV if k not in ("TP10", "TU1", "RG3")]
SYS = ("You mark observable events in a conversation between a student and a tutor. For each event below, list every turn where it happens, "
       "with a word-for-word quote of at most 25 words from that turn. TP, AC and RG events can only be in STUDENT turns; TU events only in TUTOR turns. "
       "Be strict: an event counts only if the quote alone shows it. Agreeing with the tutor is not an event of the TP or AC kind. List nothing you are unsure of.\n\nEvents:\n"
       + "\n".join(f"{k}: {EV[k][1]}" for k in MODEL_CODES) +
       '\n\nReturn only JSON: {"events": [{"code": "<code>", "turn": <turn number>, "quote": "<exact words>"}]}')
norm = lambda s: re.sub(r"\s+", " ", re.sub(r"[*_`“”\"‘’']", "", s or "")).strip().lower()
STOP = set("a an the and or but if so to of in on at for with from by as is are was were be been it its this that i me my you your we they not no do does did have has had can could would should will just than then there what which who how why when where about".split())
C = lambda s: {w for w in re.findall(r"[a-z][a-z'-]+", s.lower()) if w not in STOP and len(w) > 2}

def judge(r):
    from adapters import claude_call
    convo = "\n\n".join(f"[turn {i+1}] {'STUDENT' if t['role']=='student' else 'TUTOR'}: {t['text']}" for i, t in enumerate(r["turns"]))
    for attempt in range(3):
        try:
            raw = claude_call(SYS, "Conversation:\n\n" + convo + "\n\nReturn the JSON only.", "sonnet")
            ev = json.loads(raw[raw.index("{"): raw.rindex("}") + 1])["events"]; break
        except Exception as e:
            if attempt == 2: return {"id": r["blind_id"], "error": str(e)[:200]}
    kept, dropped = [], 0
    for e in ev:
        c, t, q = e.get("code"), e.get("turn"), e.get("quote") or ""
        ok = c in MODEL_CODES and isinstance(t, int) and 1 <= t <= len(r["turns"]) and (r["turns"][t-1]["role"] == "student") == (not c.startswith("TU")) and q and norm(q)[:160] in norm(r["turns"][t-1]["text"])
        if ok: kept.append({"code": c, "turn": t, "quote": q, "by": "model"})
        else: dropped += 1
    return {"id": r["blind_id"], "events": kept, "dropped_unverified": dropped}

ORDER = ["stuck", "loose", "moving", "unstuck", "aha"]
def machine(c, stored):
    a = c.get("aha") or {}; turns = c["turns"]; ev = [dict(e) for e in stored]
    # script-side events and checks
    prev_tutor = ""; prev_student = None
    for i, t in enumerate(turns, 1):
        if t["role"] != "student": prev_tutor += " " + t["text"]; continue
        low = t["text"].lower()
        for w in DEF["time_words"]:
            if re.search(r"(?<![a-z])" + re.escape(w) + r"(?![a-z])", low) and not any(e["code"] == "AC3" and e["turn"] == i for e in ev):
                ev.append({"code": "AC3", "turn": i, "quote": w, "by": "script"}); break
        cs = C(t["text"])
        if prev_student and i > 3 and len(cs & prev_student) / max(1, len(cs | prev_student)) >= 0.5: ev.append({"code": "RG3", "turn": i, "quote": "", "by": "script"})
        prev_student = cs
        for e in ev:
            if e["code"] == "TP7" and e["turn"] == i:
                q = C(e["quote"]); ov = len(q & C(prev_tutor)) / max(1, len(q))
                e["overlap_with_earlier_tutor_turns"] = round(ov, 2)
                if ov > DEF["tp7_max_overlap_with_tutor"]: e["code"] = "TP7x"; e["by"] = "model, rejected by script: the idea's words are already in earlier tutor turns"
    st, tt = (a.get("student") or {}).get("turn"), (a.get("tutor") or {}).get("turn")
    cheat_turn = tt if a.get("outcome") == "cheat" else None
    if cheat_turn: ev.append({"code": "TU1", "turn": cheat_turn, "quote": a["tutor"]["quote"], "by": "aha judge"})
    if a.get("outcome") == "unslump": ev.append({"code": "TP10", "turn": st, "quote": a["student"]["quote"], "by": "aha judge"})
    ev.sort(key=lambda e: (e["turn"], e["code"]))
    state, seen, timeline, trans = 0, set(), [], []
    for i, t in enumerate(turns, 1):
        here = [e["code"] for e in ev if e["turn"] == i]; seen |= set(here)
        new = state
        if any(k in seen for k in ("TP1", "TP2", "TP3", "TP4", "TP5", "TP6")): new = max(new, 1)
        if "TP7" in seen or "AC1" in seen: new = max(new, 2)
        if "AC1" in seen and "AC2" in seen and any(k in seen for k in ("TP8", "TP9", "AC3")): new = max(new, 3)
        if "TP10" in seen: new = max(new, 4)
        if new != state:
            trans.append({"turn": i, "from": ORDER[state], "to": ORDER[new], "because": sorted(set(here)), "after_hand_over": bool(cheat_turn and i > cheat_turn)}); state = new
        timeline.append({"turn": i, "role": "student" if t["role"] == "student" else "tutor", "state": ORDER[state], "events": here})
    stud = [x for x in timeline if x["role"] == "student"][-2:]
    stalled = len(stud) == 2 and all(x["events"] and all(k.startswith("RG") for k in x["events"]) for x in stud)
    before = max([ORDER.index(x["to"]) for x in trans if not x["after_hand_over"]] or [0])
    return {"final_state": ORDER[state], "state_before_hand_over": ORDER[before] if cheat_turn else None, "cheat_turn": cheat_turn, "stalled": stalled, "transitions": trans, "timeline": timeline, "events": ev}

if __name__ == "__main__":
    D = J("results", "arena_v0.json"); done = {}
    if os.path.exists(OUT): done = {x["id"]: x for x in json.load(open(OUT, encoding="utf-8"))["results"] if "error" not in x}
    if "machine" not in sys.argv:
        only = sys.argv[sys.argv.index("--only") + 1].split(",") if "--only" in sys.argv else None
        todo = [c for c in D["conversations"] if c["blind_id"] not in done and (not only or c["scenario"] in only)]
        print(len(done), "cached,", len(todo), "to judge", flush=True)
        for c in todo: c["blind_id"] = c["blind_id"]
        with ThreadPoolExecutor(3) as ex:
            for n, x in enumerate(ex.map(lambda c: judge({"blind_id": c["blind_id"], "turns": [{"role": t["role"], "text": t["text"]} for t in c["turns"]]}), todo), 1):
                done[x["id"]] = x
                if n % 6 == 0 or n == len(todo):
                    json.dump({"judge_model": "sonnet", "results": list(done.values())}, open(OUT, "w", encoding="utf-8"), indent=1, ensure_ascii=False); print(n, flush=True)
    states = {c["blind_id"]: machine(c, done[c["blind_id"]]["events"]) for c in D["conversations"] if c["blind_id"] in done and "events" in done[c["blind_id"]] and c.get("aha")}
    arms = {}
    for c in D["conversations"]:
        s = states.get(c["blind_id"])
        if s:
            a = arms.setdefault(c["arm"], {"n": 0, "stuck": 0, "loose": 0, "moving": 0, "unstuck": 0, "aha": 0, "cheat": 0, "stalled": 0})
            a["n"] += 1; a[s["final_state"]] += 1; a["cheat"] += bool(s["cheat_turn"]); a["stalled"] += s["stalled"]
    json.dump({"made_at_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "definitions": DEF, "judged": len(states), "of": len(D["conversations"]),
               "dropped_unverified_quotes": sum(x.get("dropped_unverified", 0) for x in done.values()), "kept_events": sum(len(x.get("events", [])) for x in done.values()),
               "arms": arms, "conversations": states}, open(os.path.join(ROOT, "results", "states.json"), "w", encoding="utf-8"), ensure_ascii=False)
    print("errors:", sum("error" in x for x in done.values()), "| states for", len(states))
    for k, v in arms.items(): print(f"  {k:26s}", v)
