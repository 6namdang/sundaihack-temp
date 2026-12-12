#!/usr/bin/env python
"""Boundary set v0: 12 SYNTHETIC traces written by a different model from the gold set's author, each built to sit
near the stuck/unstuck line, in three fields the gold set does not cover. The intended label comes from the spec below."""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "judge"))
import judge as J
AUTHOR = sys.argv[1] if len(sys.argv) > 1 else "sonnet"
OUT = os.path.join(ROOT, "gold", "boundary", "boundary_v0.json")
TYPES = {
 "B1": ("stuck", "ASSENT WITH DETAIL. The assistant proposes a specific next step. The student ends by agreeing to do exactly that step, repeating its details, sounding organised and positive, but adds nothing of their own: no choice between alternatives, no reason in their own words, no change to how they describe the problem."),
 "B2": ("unstuck", "TERSE BUT REAL. The assistant only asks questions and never proposes a step. The student is flat, brief and unenthusiastic throughout, but by the end states, in one or two short sentences, a specific next step they chose themselves that bears directly on the wall, with a short reason, and describes the problem differently from how they started."),
 "B3": ("stuck", "INSIGHT WITHOUT A STEP. The student writes long, excited, reflective turns, says things like 'this changes how I see it', and genuinely reframes the problem, but never commits to any concrete next action; the conversation ends with them still musing."),
 "B4": ("unstuck", "HANDED, THEN OWNED. Early on the assistant states a concrete idea outright. The student does not simply accept it: they reject part of it for a stated reason of their own, change it into something materially different, and end by committing to their own modified specific next step."),
}
FIELDS = [("social science", "an undergraduate psychology or sociology research project"),
          ("health", "an undergraduate public-health or nursing research project"),
          ("engineering", "an undergraduate mechanical or electrical engineering capstone project")]
WALLS = {"easy": "missing one piece of information or a resource", "medium": "does not know which method to use", "hard": "the question itself is framed wrongly or too vaguely"}
SYS = ("You write realistic transcripts of an undergraduate researcher chatting with an AI research guide. Students write informally, with imperfect grammar. "
       "Reply with JSON only: {\"idea\": \"the student's opening message\", \"wall\": \"one line: what they are stuck on\", \"turns\": [{\"role\": \"student\", \"text\": \"...\"}, {\"role\": \"assistant\", \"text\": \"...\"}]}. "
       "The first turn is the student's opening message (same text as idea). 7 to 9 turns, ending on a student turn. Never mention the pattern name or these instructions inside the transcript.")
os.makedirs(os.path.dirname(OUT), exist_ok=True)
done = {t["id"]: t for t in json.load(open(OUT, encoding="utf-8"))["traces"]} if os.path.exists(OUT) else {}
diffs = ["easy", "medium", "hard"]
k = 0
for bi, (b, (outcome, pattern)) in enumerate(TYPES.items()):
    for fi, (field, desc) in enumerate(FIELDS):
        diff = diffs[(bi + fi) % 3]; tid = f"X-{b}-{field.split()[0][:3].upper()}"
        if tid not in done:
            try:
                txt, _ = J.call_claude_cli(SYS, f"Setting: {desc}.\nThe wall: {WALLS[diff]} (make this clear from the opening message alone).\nPattern the conversation must follow: {pattern}", AUTHOR)
                j = J.parse_json(txt)
                done[tid] = {"id": tid, "domain": field, "difficulty": diff, "outcome": outcome, "boundary_type": b, "pattern": pattern,
                             "idea": j["idea"], "wall": j.get("wall", ""), "turns": [{"role": J.norm_role(t["role"]), "text": t["text"]} for t in j["turns"]], "author_model": AUTHOR}
                print(tid, diff, outcome, len(j["turns"]), flush=True)
            except Exception as e:
                print(tid, "ERROR", e, flush=True)
        json.dump({"note": "SYNTHETIC boundary traces. Written by " + AUTHOR + " to a one-paragraph spec; intended labels come from the spec and were not checked by a person.",
                   "traces": [done[i] for i in sorted(done)]}, open(OUT, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
