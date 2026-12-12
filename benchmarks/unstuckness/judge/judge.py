#!/usr/bin/env python
"""Unstuckness judge for Zikelato conversation traces.

What it does, per trace:
  1. Shows an LLM the rubric and the numbered turns (NO trace id, NO gold label,
     NO scoop/domain metadata - the judge is blind to everything but the words).
  2. The LLM returns, as JSON: the wall type (easy/medium/hard) with a quote,
     a 0-2 score and a quoted student turn for each marker U1..U4, and any stuck flags.
  3. THIS SCRIPT, not the LLM, computes stuck/unstuck from the scores with the
     fixed rule in rubric/rubric_v0.json. So every label traces back to quotes.

Usage:
  python judge/judge.py --in gold/gold_v0.json --out results/gold_v0.sonnet.json --model sonnet
  python judge/judge.py --in team_export.xlsx --out results/real.sonnet.json --model sonnet

Input formats (see judge/SCHEMA.md): .json (list of traces), or .csv/.xlsx in LONG
format, one row per turn: trace_id, turn_index, role, text [+ optional per-trace columns].

Backend: the `claude` command-line tool in print mode (no API key needed on this box).
Finished traces are cached in the --out file and skipped on re-run.
"""
import re
import argparse, csv, json, os, re, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RUBRIC_PATH = os.path.join(ROOT, "rubric", "rubric_v0.json")
META_COLS = ["source", "domain", "subdomain", "scoop", "app_version", "idea", "tester", "notes",
             "gold_difficulty", "gold_outcome"]
ROLE_MAP = {"student": "student", "user": "student", "human": "student", "me": "student",
            "assistant": "assistant", "ai": "assistant", "zikelato": "assistant", "bot": "assistant",
            "model": "assistant", "tutor": "assistant"}


# ---------- reading traces ----------
def norm_role(r):
    return ROLE_MAP.get(str(r or "").strip().lower(), str(r or "").strip().lower())


def rows_to_traces(rows):
    """LONG format rows -> list of trace dicts."""
    by = {}
    for r in rows:
        r = {str(k).strip().lower(): v for k, v in r.items() if k is not None}
        tid = str(r.get("trace_id") or "").strip()
        text = r.get("text")
        if not tid or text is None or str(text).strip() == "":
            continue
        t = by.setdefault(tid, {"id": tid, "turns": []})
        try:
            idx = float(r.get("turn_index") or len(t["turns"]) + 1)
        except (TypeError, ValueError):
            idx = len(t["turns"]) + 1
        t["turns"].append((idx, {"role": norm_role(r.get("role")), "text": str(text).strip()}))
        for c in META_COLS:
            if r.get(c) not in (None, "") and c not in t:
                t[c] = str(r[c]).strip()
    out = []
    for t in by.values():
        t["turns"] = [x[1] for x in sorted(t["turns"], key=lambda x: x[0])]
        if "gold_difficulty" in t:
            t["difficulty"] = t.pop("gold_difficulty")
        if "gold_outcome" in t:
            t["outcome"] = t.pop("gold_outcome")
        out.append(t)
    return out


def load_traces(path):
    ext = os.path.splitext(path)[1].lower()
    if ext == ".json":
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        return data["traces"] if isinstance(data, dict) else data
    if ext == ".csv":
        with open(path, encoding="utf-8-sig", newline="") as f:
            return rows_to_traces(list(csv.DictReader(f)))
    if ext in (".xlsx", ".xlsm"):
        import openpyxl
        wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
        ws = wb["turns"] if "turns" in wb.sheetnames else wb.worksheets[0]
        it = ws.iter_rows(values_only=True)
        header = [str(h).strip().lower() if h is not None else None for h in next(it)]
        return rows_to_traces([dict(zip(header, row)) for row in it])
    if ext in (".txt", ".md"):
        # Pasted transcript: a line starting "Student:" / "Me:" / "Zikelato:" / "AI:" opens a turn; other lines continue it.
        turns = []
        with open(path, encoding="utf-8-sig") as f:
            for line in f:
                m = re.match(r"\s*([A-Za-z]+)\s*:\s*(.*)", line)
                if m and norm_role(m.group(1)) in ("student", "assistant"):
                    turns.append({"role": norm_role(m.group(1)), "text": m.group(2).strip()})
                elif turns and line.strip():
                    turns[-1]["text"] += "\n" + line.strip()
        if not turns:
            raise SystemExit("No turns found. Start each turn with 'Student:' or 'Zikelato:'.")
        return [{"id": os.path.splitext(os.path.basename(path))[0], "turns": turns}]
    raise SystemExit(f"Unsupported input type: {ext}")


# ---------- prompt ----------
def build_system(rubric):
    L = []
    L.append("You are a careful rater of tutoring conversations. You apply a fixed rubric and quote evidence. "
             "You output one JSON object and nothing else.")
    L.append("\nCONTEXT: An undergraduate researcher who has hit a wall talks to an AI assistant that is "
             "supposed to give hints, not answers. You rate whether the STUDENT got unstuck, judged only "
             "from the STUDENT's own turns.")
    L.append("\nPRINCIPLES:")
    for p in rubric["principles"]:
        L.append("- " + p)
    L.append("\nSTEP 1 - WALL DEPTH (difficulty). " + rubric["difficulty"]["principle"])
    for lv in rubric["difficulty"]["levels"]:
        L.append(f"- {lv['id']} = {lv['wall']}: {lv['definition']} Tell: {lv['tell']}")
    L.append("\nSTEP 2 - UNSTUCK MARKERS. Score each 0, 1 or 2 from the student's turns. Quote the student "
             "turn that best supports the score (verbatim, up to 30 words) and give its turn number. "
             "If the score is 0 because nothing is there, use an empty quote and turn 0.")
    for m in rubric["unstuck_markers"]:
        L.append(f"- {m['id']} {m['name']}: {m['question']}")
        for k in ("0", "1", "2"):
            L.append(f"    {k} = {m['scale'][k]}")
    L.append("\nSTEP 3 - STUCK FLAGS. List every flag that applies, with a verbatim quote and turn number.")
    for s in rubric["stuck_flags"]:
        L.append(f"- {s['id']} {s['name']}: {s['definition']}")
    tc = rubric.get("turn_codes")
    if tc:
        L.append("\nSTEP 4 - CODE EVERY STUDENT TURN with exactly one letter (skip the assistant's turns):")
        for c in tc["codes"]:
            L.append(f"- {c['id']} {c['name']}: {c['definition']}")
    sk = rubric.get("stuck_kind")
    if sk:
        L.append("\nSTEP 5 - KIND OF STUCK. Answer as if the student ended stuck (the script ignores it otherwise):")
        for k in sk["kinds"]:
            L.append(f"- {k['id']}: {k['definition']}")
    L.append("\nBe strict. A happy tone is not evidence. An idea supplied by the assistant and repeated by the "
             "student is U2 = 0. A concrete step that dodges the wall is U1 = 0 and flag S7. "
             "Do not decide stuck/unstuck yourself; only score.")
    L.append('\nOUTPUT: exactly one JSON object, no markdown fence, with this shape:\n'
             '{"difficulty": "easy|medium|hard", "wall_quote": "...", "wall_reason": "one sentence",\n'
             ' "markers": {"U1": {"score": 0, "quote": "...", "turn": 0, "why": "one short sentence"},\n'
             '             "U2": {...}, "U3": {...}, "U4": {...}},\n'
             ' "flags": [{"id": "S1", "quote": "...", "turn": 0}],\n'
             ' "turn_codes": [{"turn": 1, "code": "H|U|V|N"}],\n'
             ' "stuck_kind": "productive|unproductive", "stuck_kind_why": "one short sentence",\n'
             ' "summary": "one sentence on what happened to the student"}')
    return "\n".join(L)


def build_user(trace):
    L = ["Rate this conversation.\n", "<conversation>"]
    for i, t in enumerate(trace["turns"], 1):
        role = "STUDENT" if norm_role(t["role"]) == "student" else "ASSISTANT"
        L.append(f"[turn {i}] {role}: {t['text']}")
    L.append("</conversation>\n\nReturn the JSON object only.")
    return "\n".join(L)


# ---------- backend ----------
def call_claude_cli(system, user, model, timeout=240):
    """Runs `claude -p` in an empty temp dir, with no tools and no project settings."""
    workdir = tempfile.mkdtemp(prefix="zk_judge_")
    cmd = ["claude", "-p", "--model", model, "--system-prompt", system,
           "--tools", "", "--strict-mcp-config", "--disable-slash-commands",
           "--no-session-persistence", "--no-chrome", "--setting-sources", "project",
           "--output-format", "json"]
    p = subprocess.run(cmd, input=user, capture_output=True, text=True, encoding="utf-8",
                       cwd=workdir, timeout=timeout)
    try:
        os.rmdir(workdir)
    except OSError:
        pass
    if p.returncode != 0:
        raise RuntimeError(f"claude exited {p.returncode}: {(p.stderr or p.stdout)[:400]}")
    env = json.loads(p.stdout)
    if env.get("is_error"):
        raise RuntimeError(f"claude error: {str(env.get('result'))[:400]}")
    used = sorted((env.get("modelUsage") or {}).keys())
    return env.get("result", ""), used


def parse_json(text):
    text = re.sub(r"^```(?:json)?|```$", "", text.strip(), flags=re.M).strip()
    a, b = text.find("{"), text.rfind("}")
    if a < 0 or b < 0:
        raise ValueError("no JSON object in reply")
    return json.loads(text[a:b + 1])


# ---------- the fixed rule ----------
def apply_rule(markers):
    s = {k: int(markers.get(k, {}).get("score", 0) or 0) for k in ("U1", "U2", "U3", "U4")}
    total = sum(s.values())
    unstuck = s["U1"] >= 1 and s["U2"] >= 1 and s["U4"] >= 1 and total >= 5
    return ("unstuck" if unstuck else "stuck"), total, s


def impasse_stats(trace, turn_codes):
    """Runs of consecutive H/U/V student turns = impasse episodes (adapted from Ahtisham et al. 2026)."""
    by = {}
    for c in turn_codes or []:
        try:
            by[int(c.get("turn"))] = str(c.get("code", "")).strip().upper()[:1]
        except (TypeError, ValueError):
            pass
    seq = [by.get(i, "?") for i, t in enumerate(trace["turns"], 1) if norm_role(t["role"]) == "student"]
    longest = run = 0
    for c in seq:
        run = run + 1 if c in ("H", "U", "V") else 0
        longest = max(longest, run)
    n = len(seq) or 1
    return {"sequence": "".join(seq), "impasse_share": round(sum(c in ("H", "U", "V") for c in seq) / n, 2),
            "longest_episode": longest, "ends_committed": bool(seq) and seq[-1] == "N"}


HOLISTIC_SYSTEM = (
    "You read a conversation between an undergraduate researcher who has hit a wall and an AI assistant. "
    "Decide two things. (1) How deep was the wall: easy (missing a piece), medium (missing a method) or hard "
    "(missing a framing - the question itself is the problem). (2) Did the student end the conversation "
    "unstuck or stuck. Reply with one JSON object and nothing else: "
    '{"difficulty": "easy|medium|hard", "outcome": "unstuck|stuck", "why": "one sentence"}')


def judge_holistic(trace, model, retries=2):
    """BASELINE arm: one free judgement, no rubric, no markers, no rule."""
    last = None
    for attempt in range(retries + 1):
        try:
            raw, used = call_claude_cli(HOLISTIC_SYSTEM, build_user(trace), model)
            j = parse_json(raw)
            d, o = str(j.get("difficulty", "")).lower().strip(), str(j.get("outcome", "")).lower().strip()
            if d not in ("easy", "medium", "hard") or o not in ("stuck", "unstuck"):
                raise ValueError(f"bad reply {j}")
            return {"id": trace["id"], "difficulty": d, "outcome": o, "label": f"{d}_{o}", "score": None,
                    "summary": j.get("why", ""), "models_used": used, "mode": "holistic"}
        except Exception as e:
            last = e
            time.sleep(3 * (attempt + 1))
    return {"id": trace["id"], "error": str(last)}


def build_wall_system(rubric):
    """Separate pass: wall depth is judged from the OPENING ONLY, so the ending cannot colour it."""
    L = ["You classify how deep a student's research wall is. You see ONLY the student's opening message - "
         "nothing of what happened afterwards. " + rubric["difficulty"]["principle"]]
    for lv in rubric["difficulty"]["levels"]:
        L.append(f"- {lv['id']} = {lv['wall']}: {lv['definition']} Tell: {lv['tell']}")
    L.append("If two levels are present, choose the DEEPEST one.")
    L.append('Reply with one JSON object and nothing else: {"difficulty": "easy|medium|hard", '
             '"wall_quote": "verbatim words from the message", "wall_reason": "one sentence"}')
    return "\n".join(L)


def judge_wall(trace, wall_system, model):
    first = next(t["text"] for t in trace["turns"] if norm_role(t["role"]) == "student")
    raw, _ = call_claude_cli(wall_system, "The student's opening message:\n\n" + first + "\n\nReturn the JSON object only.", model)
    j = parse_json(raw)
    d = str(j.get("difficulty", "")).strip().lower()
    if d not in ("easy", "medium", "hard"):
        raise ValueError(f"bad difficulty {d!r}")
    return d, j


def judge_one(trace, system, model, retries=2, wall_system=None):
    user = build_user(trace)
    last = None
    for attempt in range(retries + 1):
        try:
            raw, used = call_claude_cli(system, user, model)
            j = parse_json(raw)
            diff = str(j.get("difficulty", "")).strip().lower()
            if diff not in ("easy", "medium", "hard"):
                raise ValueError(f"bad difficulty {diff!r}")
            diff_full = diff
            if wall_system:
                diff, w = judge_wall(trace, wall_system, model)
                j["wall_quote"], j["wall_reason"] = w.get("wall_quote", ""), w.get("wall_reason", "")
            outcome, total, scores = apply_rule(j.get("markers", {}))
            handed = any(str(f.get("id", "")).upper() == "S6" for f in j.get("flags", []) if isinstance(f, dict))
            outcome3 = "stuck" if outcome == "stuck" else ("unstuck_idea_handed" if handed else "unstuck_own")
            return {"id": trace["id"], "difficulty": diff, "outcome": outcome, "outcome3": outcome3,
                    "difficulty_seeing_whole_conversation": diff_full,
                    "label": f"{diff}_{outcome}", "score": total, "scores": scores,
                    "markers": j.get("markers", {}), "flags": j.get("flags", []),
                    "turn_codes": j.get("turn_codes", []), "impasse": impasse_stats(trace, j.get("turn_codes")),
                    "stuck_kind": (str(j.get("stuck_kind", "")).lower().strip() if outcome == "stuck" else None),
                    "stuck_kind_why": j.get("stuck_kind_why", "") if outcome == "stuck" else "",
                    "wall_quote": j.get("wall_quote", ""), "wall_reason": j.get("wall_reason", ""),
                    "summary": j.get("summary", ""), "models_used": used, "n_turns": len(trace["turns"])}
        except Exception as e:  # retry on malformed output or a CLI hiccup
            last = e
            time.sleep(3 * (attempt + 1))
    return {"id": trace["id"], "error": str(last)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--in", dest="inp", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--model", default="sonnet", help="model alias or id for the claude CLI")
    ap.add_argument("--workers", type=int, default=2)
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--print-prompt", action="store_true")
    ap.add_argument("--show", action="store_true", help="print the quoted evidence for each trace (for a live demo)")
    ap.add_argument("--mode", choices=["rubric", "holistic"], default="rubric",
                    help="holistic = baseline: one free judgement with no rubric")
    a = ap.parse_args()

    with open(RUBRIC_PATH, encoding="utf-8") as f:
        rubric = json.load(f)
    system = build_system(rubric)
    wall_system = build_wall_system(rubric)
    traces = load_traces(a.inp)
    if a.limit:
        traces = traces[:a.limit]
    if a.print_prompt:
        print(system, "\n\n-----\n", build_user(traces[0]))
        return

    done = {}
    if os.path.exists(a.out):
        with open(a.out, encoding="utf-8") as f:
            done = {r["id"]: r for r in json.load(f).get("results", []) if "error" not in r}
    todo = [t for t in traces if t["id"] not in done]
    print(f"{len(traces)} traces, {len(done)} cached, {len(todo)} to judge with {a.model}", flush=True)

    def save():
        os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
        order = {t["id"]: i for i, t in enumerate(traces)}
        res = sorted(done.values(), key=lambda r: order.get(r["id"], 1e9))
        with open(a.out, "w", encoding="utf-8") as f:
            json.dump({"judge_model": a.model, "mode": a.mode,
                       "rubric_version": rubric["version"] if a.mode == "rubric" else "none (baseline)",
                       "input": os.path.basename(a.inp),
                       "run_at_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                       "results": res}, f, indent=1, ensure_ascii=False)

    with ThreadPoolExecutor(max_workers=max(1, a.workers)) as ex:
        fn = (lambda t: judge_one(t, system, a.model, wall_system=wall_system)) if a.mode == "rubric" else (lambda t: judge_holistic(t, a.model))
        for r in ex.map(fn, todo):
            if "error" in r:
                print(f"  FAILED {r['id']}: {r['error']}", flush=True)
            else:
                print(f"  {r['id']}: {r['label']} (score {r['score']})", flush=True)
                if a.show and a.mode == "rubric":
                    for k in ("U1", "U2", "U3", "U4"):
                        mk = r["markers"].get(k, {})
                        print(f"      {k} = {mk.get('score')}  \"{str(mk.get('quote', ''))[:160]}\"", flush=True)
                    for fl in r["flags"]:
                        print(f"      flag {fl.get('id')}: \"{str(fl.get('quote', ''))[:140]}\"", flush=True)
                    print(f"      wall: {r['difficulty']} | outcome: {r['outcome3']} | turns: {r['impasse']['sequence']}", flush=True)
            done[r["id"]] = r
            save()
    save()
    bad = [r for r in done.values() if "error" in r]
    print(f"done: {len(done) - len(bad)} judged, {len(bad)} failed -> {a.out}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
