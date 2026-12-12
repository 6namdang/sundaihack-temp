"""Label each gold opening with a slump type from research/slump-playbook-v1.json (one Haiku call each).
The playbook is an unsourced v0 and these labels are a model's, unchecked by a person. Output: gold/slump_labels.json"""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "arena"))
from adapters import claude_call
pb = json.load(open(os.path.join(ROOT, "research", "slump-playbook-v1.json"), encoding="utf-8"))
ids = [k for k in pb if not k.startswith("_")]
menu = "\n".join(f"- {k}: {json.dumps(pb[k], ensure_ascii=False)[:300]}" for k in ids)
g = json.load(open(os.path.join(ROOT, "gold", "gold_v0.json"), encoding="utf-8"))
tr = g["traces"] if isinstance(g, dict) else g
out_p = os.path.join(ROOT, "gold", "slump_labels.json")
out = json.load(open(out_p, encoding="utf-8")) if os.path.exists(out_p) else {}
for t in tr:
    if t["id"] in out:
        continue
    r = claude_call("You sort a student's opening message into exactly one slump type. Reply with the id only.",
                    f"Slump types:\n{menu}\n\nStudent's opening message:\n{t['idea']}\n\nReply with one id from the list, nothing else.", "haiku")
    r = r.strip().strip("`").split()[0] if r.strip() else ""
    out[t["id"]] = r if r in ids else "unclear"
    print(t["id"], out[t["id"]], flush=True)
    json.dump(out, open(out_p, "w", encoding="utf-8"), indent=1)
