#!/usr/bin/env python
"""Closed-book control for the paper-lineage pilot.
For each lineage: (1) one model call writes 3 near-miss distractors for the real next step (it sees the target);
(2) a SEPARATE call, which sees only the start state and 4 shuffled options, picks the one the author really did next.
If a model with no tool already picks the real step, that lineage cannot show that a tool helped.
Caveats: distractors are model-written and unreviewed; the picker may know the later paper from training."""
import json, os, random, sys, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "judge"))
import judge as J
MODEL = sys.argv[1] if len(sys.argv) > 1 else "sonnet"
OUT = os.path.join(ROOT, "results", "lineage_pilot.json")
L = json.load(open(os.path.join(ROOT, "research", "lineages.json"), encoding="utf-8"))["lineages"]
prev = {x["id"]: x for x in json.load(open(OUT, encoding="utf-8")).get("items", [])} if os.path.exists(OUT) else {}
items, rng = [], random.Random(20261212)
for x in L:
    if x["id"] in prev and "picked" in prev[x["id"]]:
        items.append(prev[x["id"]]); continue
    try:
        d, _ = J.call_claude_cli(
            "You write multiple-choice distractors for a research-methods test. Reply with JSON only: {\"distractors\": [\"...\", \"...\", \"...\"]}.",
            "A researcher was at this starting point:\n" + x["student_start_state"] + "\n\nWhat they actually did next:\n" + x["target_idea"] +
            "\n\nWrite 3 alternative next steps that a capable researcher at the same starting point could plausibly have chosen instead. "
            "Each must be a genuinely different study, equally specific, the same length and style as the real one, equally sensible, and must not mention findings.", MODEL)
        ds = J.parse_json(d)["distractors"][:3]
        target = x["target_idea"].split(" Finding:")[0].strip()
        opts = [(target, True)] + [(t, False) for t in ds]
        rng.shuffle(opts)
        letters = "ABCD"
        p, _ = J.call_claude_cli(
            "You answer a forced-choice question. Reply with JSON only: {\"choice\": \"A|B|C|D\", \"recognised_paper\": true|false, \"why\": \"one sentence\"}.",
            "A researcher was at this starting point:\n" + x["student_start_state"] + "\n\nWhich of these did the researcher actually do next?\n" +
            "\n".join(f"{letters[i]}. {o[0]}" for i, o in enumerate(opts)), MODEL)
        pj = J.parse_json(p)
        ch = str(pj.get("choice", "")).strip().upper()[:1]
        items.append({"id": x["id"], "domain": x["domain"], "options": [{"letter": letters[i], "text": o[0], "real": o[1]} for i, o in enumerate(opts)],
                      "picked": ch, "correct": bool(ch in letters and opts[letters.index(ch)][1]),
                      "recognised_paper": pj.get("recognised_paper"), "why": pj.get("why", "")})
        print(x["id"], ch, items[-1]["correct"], flush=True)
    except Exception as e:
        items.append({"id": x["id"], "error": str(e)}); print(x["id"], "ERROR", e, flush=True)
    ok = [i for i in items if "picked" in i]
    json.dump({"what": "Closed-book control: a model with NO tool and no conversation sees the student's starting point and four possible next steps (the real one and three near-miss alternatives) and picks one.",
               "model": MODEL, "n": len(ok), "n_correct": sum(i["correct"] for i in ok), "chance": "1 in 4",
               "reading": "A lineage the model already gets right cannot show that Zikelato helped, so it is dropped or needs harder alternatives. The alternatives were written by a model and not reviewed by a person, and the model may know the later paper from its training, so this is a first look, not a measurement.",
               "run_at_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "items": items},
              open(OUT, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
