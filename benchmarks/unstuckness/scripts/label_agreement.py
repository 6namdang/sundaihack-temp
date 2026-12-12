"""Compare filled labelling sheets with each other and with the judge.
  python scripts/label_agreement.py sheetA.xlsx [sheetB.xlsx]
Prints: agreement and Cohen's kappa (agreement corrected for chance) on unstuck y/n, human vs human and human vs judge."""
import json, os, sys
import openpyxl
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
judge = {c["blind_id"]: c for c in json.load(open(os.path.join(ROOT, "results", "arena_v0.json"), encoding="utf-8"))["conversations"]}

def load(p):
    ws = openpyxl.load_workbook(p, data_only=True)["label"]
    it = ws.iter_rows(values_only=True); h = [str(x) for x in next(it)]
    out = {}
    for row in it:
        r = dict(zip(h, row)); u = str(r.get("unstuck") or "").strip().lower()
        if r.get("conversation_id") and u in ("y", "n", "yes", "no"):
            out[r["conversation_id"]] = {"unstuck": u[0] == "y", "handed": str(r.get("tutor_handed_idea") or "").strip().lower()[:1] == "y"}
    return out

def kappa(a, b):
    ks = sorted(set(a) & set(b)); n = len(ks)
    if not n: return None
    po = sum(a[k] == b[k] for k in ks) / n
    pa, pb = sum(a[k] for k in ks) / n, sum(b[k] for k in ks) / n
    pe = pa * pb + (1 - pa) * (1 - pb)
    return n, round(po, 3), (round((po - pe) / (1 - pe), 3) if pe < 1 else None)

sheets = [load(p) for p in sys.argv[1:]]
J = {k: v["outcome"] != "stuck" for k, v in judge.items()}; JH = {k: v["handed"] for k, v in judge.items()}
for i, s in enumerate(sheets):
    print(f"sheet {i+1}: {len(s)} labelled rows; vs judge on unstuck (n, agreement, kappa):", kappa({k: v['unstuck'] for k, v in s.items()}, J),
          "| on handed:", kappa({k: v['handed'] for k, v in s.items()}, JH))
if len(sheets) == 2:
    print("human vs human on unstuck:", kappa(*[{k: v['unstuck'] for k, v in s.items()} for s in sheets]),
          "| on handed:", kappa(*[{k: v['handed'] for k, v in s.items()} for s in sheets]))
