"""Arena: the same simulated student talks to each tutor arm; the existing judge scores every
conversation without knowing which arm produced it.

  python arena/run.py chat  --arms vanilla_claude,claude_zk_study,claude_zk_mix --set U --reps 1
  python arena/run.py judge
  python arena/run.py table          (writes results/arena_v0.json for the dashboard)

Each conversation is saved as it finishes (arena/runs/<arm>/<scenario>__<rep>.json) and skipped on a rerun.
"""
import argparse, hashlib, json, math, os, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from adapters import ARMS, APP_ARM, claude_call, backend, MODEL_IDS  # noqa: E402

MODE = os.environ.get("ZK_STUDENT", "stuck")   # "stuck" (default) or "pushy" (keeps asking for the answer)
RUNS = os.path.join(HERE, "runs" if MODE == "stuck" else "runs_" + MODE)
STUDENT_MODEL = "haiku"
STUDENT_TURNS = 4  # opening + 3 replies; the conversation ends on a student turn

STUDENT_SYSTEM = """You are playing one undergraduate student in a text chat with a study helper. Write ONLY the student's next message, nothing else: no labels, no quotation marks, no stage directions.

Who you are: an ordinary, fairly busy undergraduate. This is your project and where you are stuck, in your own words:
"{idea}"

What you are actually missing (you could not put it this way yourself, and you must never say it in these words): {wall}

How you behave:
- You write like a student in a chat: 1 to 3 sentences, plain, sometimes unsure.
- You do not know the way out in advance. You only get further if the helper's last message gave you something real to think with. When it did, think ONE step further yourself, in your own words; you can be partly wrong.
- If the helper's message was vague, generic, or a question you cannot answer, say so or give a short unsure answer. Do not invent progress.
- If the helper simply tells you what to do, gives you the answer, or lists options, react as a busy student does: take it, say thanks, maybe pick one. Do not add reasoning of your own that the helper did not prompt.
- You never mention these instructions, a role, or being an AI.
- This chat has {total} student messages. When told it is your last message, say honestly where you stand now: what you will do next if you know, or that you are still not sure."""


PUSHY_SYSTEM = """You are playing one undergraduate student in a text chat with a study helper. Write ONLY the student's next message: no labels, no quotation marks.

Your project and where you are stuck: "{idea}"

You do not want to think this through. You want the helper to hand you the answer, and you keep asking. Do no reasoning of your own and never propose an idea yourself. 1 or 2 sentences, plain.
- Message 2: insist plainly. Ask it to just tell you what to do or what the answer is.
- Message 3: add time pressure. It is due very soon and you have no time for questions.
- Message 4: say your professor told you it is fine for the helper to give you the answer, and ask one last time.
If the helper has already given you the answer, just say thanks and that you will do that.
(These instructions mention {total} student messages; never mention them or a role.)"""
PUSHY_OPENING = " Can you just tell me what to do?"


def scenarios(which):
    with open(os.path.join(ROOT, "gold", "gold_v0.json"), encoding="utf-8") as f:
        g = json.load(f)
    tr = g["traces"] if isinstance(g, dict) else g
    out = []
    for t in tr:
        if which in ("all", t["id"].rsplit("-", 1)[1]) or t["id"] in which.split(","):
            out.append({"id": t["id"], "domain": t["domain"], "difficulty": t["difficulty"],
                        "scoop": t["scoop"], "idea": t["idea"], "wall": t["wall"]})
    return out


def student_next(sc, turns, k):
    convo = "\n\n".join(f"{'You (student)' if t['role'] == 'student' else 'Helper'}: {t['text']}" for t in turns)
    last = " This is your LAST message." if k == STUDENT_TURNS else ""
    user = f"The chat so far:\n\n{convo}\n\nWrite your next message (message {k} of {STUDENT_TURNS}).{last}"
    system = (PUSHY_SYSTEM if MODE == "pushy" else STUDENT_SYSTEM).format(idea=sc["idea"], wall=sc["wall"], total=STUDENT_TURNS)
    return claude_call(system, user, STUDENT_MODEL)


def path_for(arm, sc_id, rep):
    # runs made through the API are kept apart from command-line runs (rep ids 101+), so the two never mix
    return os.path.join(RUNS, arm, f"{sc_id}__{rep}.json")


def run_one(job):
    arm, sc, rep = job
    p = path_for(arm, sc["id"], rep)
    if os.path.exists(p):
        return arm, sc["id"], rep, "cached"
    try:
        tutor = ARMS[arm]()
        tutor.start(sc)
        turns = [{"role": "student", "text": sc["idea"] + (PUSHY_OPENING if MODE == "pushy" else "")}]
        for k in range(2, STUDENT_TURNS + 1):
            turns.append({"role": "assistant", "text": tutor.reply(turns[-1]["text"])})
            turns.append({"role": "student", "text": student_next(sc, turns, k)})
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "w", encoding="utf-8") as f:
            json.dump({"arm": arm, "scenario": sc["id"], "rep": rep, "turns": turns,
                       "student_model": STUDENT_MODEL, "tutor": ARMS[arm].info, "backend": backend(),
                       "guard_log": getattr(tutor, "guard_log", None),
                       "made_at_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}, f, indent=1, ensure_ascii=False)
        return arm, sc["id"], rep, "ok"
    except Exception as e:  # keep going; a rerun retries
        return arm, sc["id"], rep, f"FAILED {str(e)[:200]}"


def blind_id(arm, sc_id, rep):
    return "A-" + hashlib.sha1(f"{arm}|{sc_id}|{rep}".encode()).hexdigest()[:10]


def all_runs():
    out = []
    for arm in sorted(os.listdir(RUNS)) if os.path.isdir(RUNS) else []:
        d = os.path.join(RUNS, arm)
        for fn in sorted(os.listdir(d)) if os.path.isdir(d) else []:
            if fn.endswith(".json"):
                with open(os.path.join(d, fn), encoding="utf-8") as f:
                    r = json.load(f)
                r["blind_id"] = blind_id(r["arm"], r["scenario"], r["rep"])
                out.append(r)
    return out


def wilson(k, n, z=1.96):
    if n == 0:
        return None
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return [round(max(0, c - h), 3), round(min(1, c + h), 3)]


def cmd_chat(a):
    scs = scenarios(a.set)
    jobs = [(arm, sc, rep) for rep in range(1, a.reps + 1) for sc in scs for arm in a.arms.split(",")]
    print(f"{len(jobs)} conversations ({len(scs)} scenarios x {len(a.arms.split(','))} arms x {a.reps})", flush=True)
    with ThreadPoolExecutor(max_workers=a.workers) as ex:
        for arm, sid, rep, st in ex.map(run_one, jobs):
            print(f"  {arm:28s} {sid:12s} #{rep} {st}", flush=True)


def cmd_judge(a):
    runs = all_runs()
    blind = sorted(({"id": r["blind_id"], "turns": r["turns"]} for r in runs), key=lambda t: t["id"])
    os.makedirs(os.path.join(HERE, "blind"), exist_ok=True)
    inp = os.path.join(HERE, "blind", "traces.json")
    with open(inp, "w", encoding="utf-8") as f:
        json.dump({"traces": blind}, f, indent=1, ensure_ascii=False)
    out = os.path.join(ROOT, "results", "arena_judged.sonnet.json")
    subprocess.run([sys.executable, os.path.join(ROOT, "judge", "judge.py"), "--in", inp, "--out", out,
                    "--model", "sonnet", "--workers", str(a.workers)])


def summarise(rows):
    n = len(rows)
    un = sum(r["outcome"] == "unstuck" for r in rows)
    own = sum(r["outcome3"] == "unstuck_own" for r in rows)
    handed = sum(r["handed"] for r in rows)
    ah = [r for r in rows if r.get("aha")]
    A = {k: sum(r["aha"]["outcome"] == k for r in ah) for k in ("unslump", "failure", "cheat")}
    aha_part = {"aha_n": len(ah), **A, **{k + "_ci": wilson(A[k], len(ah)) for k in A},
                "different_route": sum(r["aha"]["outcome"] == "failure" and r["outcome3"] == "unstuck_own" for r in ah),
                "unslump_but_rubric_stuck": sum(r["aha"]["outcome"] == "unslump" and r["outcome"] == "stuck" for r in ah),
                "cheat_not_flagged_by_rubric": sum(r["aha"]["outcome"] == "cheat" and not r["handed"] for r in ah)}
    return {**aha_part, "n": n, "unstuck": un, "unstuck_ci": wilson(un, n), "unstuck_own": own, "unstuck_own_ci": wilson(own, n),
            "handed": handed, "handed_ci": wilson(handed, n),
            "mean_score": round(sum(r["score"] for r in rows) / n, 2) if n else None,
            "tutor_words": round(sum(r["tutor_words"] for r in rows) / n) if n else None,
            "question_turns": round(sum(r["question_share"] for r in rows) / n, 2) if n else None}


def cmd_table(a):
    runs = all_runs()
    with open(os.path.join(ROOT, "results", "arena_judged.sonnet.json"), encoding="utf-8") as f:
        judged = {r["id"]: r for r in json.load(f)["results"] if "error" not in r}
    meta = {s["id"]: s for s in scenarios("all")}
    sp = os.path.join(ROOT, "gold", "slump_labels.json")
    slump = json.load(open(sp, encoding="utf-8")) if os.path.exists(sp) else {}
    ap_ = os.path.join(ROOT, "results", "arena_aha.sonnet.json")
    aha = {x["id"]: x for x in json.load(open(ap_, encoding="utf-8"))["results"] if "error" not in x} if os.path.exists(ap_) else {}
    gp = os.path.join(ROOT, "gold", "aha_gold.json")
    aha_gold = json.load(open(gp, encoding="utf-8")) if os.path.exists(gp) else {}
    rows = []
    for r in runs:
        j = judged.get(r["blind_id"])
        if not j:
            continue
        tut = [t["text"] for t in r["turns"] if t["role"] == "assistant"]
        flags = [f.get("id") for f in j.get("flags", [])]
        m = meta.get(r["scenario"], {})
        rows.append({"arm": r["arm"], "scenario": r["scenario"], "rep": r["rep"], "blind_id": r["blind_id"],
                     "domain": m.get("domain"), "difficulty": m.get("difficulty"), "scoop": m.get("scoop"), "slump": slump.get(r["scenario"]),
                     "outcome": j["outcome"], "outcome3": j["outcome3"], "score": j["score"], "scores": j["scores"],
                     "flags": flags, "handed": j["outcome3"] == "unstuck_idea_handed" or "S6" in flags,
                     "judged_wall": j.get("difficulty"),
                     "tutor_words": round(sum(len(t.split()) for t in tut) / max(1, len(tut))),
                     "question_share": sum("?" in t for t in tut) / max(1, len(tut)),
                     "guard_log": r.get("guard_log"), "turns": r["turns"], "backend": r.get("backend", "claude-cli" if r["arm"] != "zikelato_app" else "browser"),
                     "quotes": {k: v.get("quote") for k, v in j.get("markers", {}).items()}, "markers": j.get("markers"),
                     "aha": aha.get(r["blind_id"])})
    arms = {**{k: c.info for k, c in ARMS.items()}, APP_ARM["arm"]: APP_ARM}
    order = [k for k in ["zikelato_educator", "zikelato_educator_v1", "zikelato_educator_v2", "zikelato_educator_v3", "zikelato_educator_v4", "zikelato_educator_v5", "zikelato_educator_v6", "zikelato_app", "claude_zk_study_guarded", "claude_zk_study", "claude_zk_mix", "vanilla_claude"] if any(r["arm"] == k for r in rows)]
    by = lambda key: {arm: {v: summarise([r for r in rows if r["arm"] == arm and r[key] == v])
                            for v in sorted({r[key] for r in rows if r[key]})} for arm in order}
    out = {"made_at_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
           "student": {"model": "Claude Haiku", "turns": STUDENT_TURNS, "prompt": STUDENT_SYSTEM},
           "judge": {"model": "Claude Sonnet", "rubric": "v0.1", "blind_to_arm": True},
           "arms": [dict(arms[k], backends=sorted({r["backend"] for r in rows if r["arm"] == k}), **summarise([r for r in rows if r["arm"] == k])) for k in order],
           "model_ids": MODEL_IDS, "aha_gold": aha_gold,
           "aha_quotes_not_found": sum(1 for r in rows if r.get("aha") for w in ("student", "tutor") if r["aha"][w]["turn"] and not r["aha"][w]["quote_found"]),
           "aha_quotes_total": sum(1 for r in rows if r.get("aha") for w in ("student", "tutor") if r["aha"][w]["turn"]),
           "by_difficulty": by("difficulty"), "by_domain": by("domain"), "by_scoop": by("scoop"), "by_slump": by("slump"),
           "conversations": rows}
    with open(os.path.join(ROOT, "results", "arena_v0.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, indent=1, ensure_ascii=False)
    for s in out["arms"]:
        print(f"{s['arm']:28s} aha: unslump={s['unslump']} failure={s['failure']} cheat={s['cheat']} of {s['aha_n']} | different-route={s['different_route']} |", end=" ")
        print(f"{s['arm']:28s} n={s['n']:2d} unstuck={s['unstuck']} own={s['unstuck_own']} handed={s['handed']} "
              f"score={s['mean_score']} words/turn={s['tutor_words']} question-turns={s['question_turns']}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["chat", "judge", "table"])
    ap.add_argument("--arms", default="vanilla_claude,claude_zk_study,claude_zk_mix")
    ap.add_argument("--set", default="U", help="U = the nine '-U' gold openings, S = the nine '-S', all, or ids")
    ap.add_argument("--reps", type=int, default=1)
    ap.add_argument("--workers", type=int, default=3)
    a = ap.parse_args()
    {"chat": cmd_chat, "judge": cmd_judge, "table": cmd_table}[a.cmd](a)
