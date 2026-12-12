"""Drive an arm that has no API (the live app in a browser) one turn at a time, with the SAME simulated student.

  python arena/app_step.py next  G-STEM-M-U            -> prints the student's next message (type it into the app)
  python arena/app_step.py tutor G-STEM-M-U reply.txt  -> records the app's reply from a text file

The conversation is saved in arena/runs/zikelato_app/<scenario>__<rep>.json once the student's last turn is written.
"""
import json, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from run import scenarios, student_next, path_for, STUDENT_TURNS, STUDENT_MODEL  # noqa: E402
from adapters import APP_ARM  # noqa: E402

cmd, sid = sys.argv[1], sys.argv[2]
rep = int(os.environ.get('ZK_REP', '1'))   # browser harvests use 201+, so they sit beside the endpoint runs
arm = APP_ARM["arm"]
sc = [s for s in scenarios("all") if s["id"] == sid][0]
wip = os.path.join(HERE, "runs_wip", f"{arm}__{sid}__{rep}.json")
os.makedirs(os.path.dirname(wip), exist_ok=True)
turns = json.load(open(wip, encoding="utf-8")) if os.path.exists(wip) else []

if cmd == "next":
    if turns and turns[-1]["role"] == "student":
        print(turns[-1]["text"]); sys.exit(0)
    k = sum(t["role"] == "student" for t in turns) + 1
    text = sc["idea"] if k == 1 else student_next(sc, turns, k)
    turns.append({"role": "student", "text": text})
    json.dump(turns, open(wip, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    if k == STUDENT_TURNS:
        p = path_for(arm, sid, rep)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        json.dump({"arm": arm, "scenario": sid, "rep": rep, "turns": turns, "student_model": STUDENT_MODEL,
                   "tutor": APP_ARM, "guard_log": None, "note": sys.argv[3] if len(sys.argv) > 3 else "", "backend": "browser",
                   "export": (open(sys.argv[4], encoding="utf-8").read() if len(sys.argv) > 4 else None),
                   "made_at_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())},
                  open(p, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print("[LAST - saved]", file=sys.stderr)
    print(text)
elif cmd == "tutor":
    new = open(sys.argv[3], encoding="utf-8").read().strip()
    if turns[-1]["role"] == "assistant":  # the app's reply and its next guide question form one tutor turn
        turns[-1]["text"] += "\n\n" + new
    else:
        turns.append({"role": "assistant", "text": new})
    json.dump(turns, open(wip, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"recorded tutor turn {len(turns)}")
