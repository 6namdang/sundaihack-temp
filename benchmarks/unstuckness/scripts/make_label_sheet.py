"""Build a blind hand-labelling sheet from arena conversations: 30 conversations, 5 per arm, random order,
opaque ids, no arm names and no judge output. Two people fill a copy each; scripts/label_agreement.py compares.
  python scripts/make_label_sheet.py   -> templates/labelling_sheet_arena_v0.xlsx"""
import json, os, random
import openpyxl
from openpyxl.styles import Alignment, Font
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = json.load(open(os.path.join(ROOT, "results", "arena_v0.json"), encoding="utf-8"))
rng = random.Random(20261212)
pick = []
for arm in sorted({c["arm"] for c in d["conversations"]}):
    cs = sorted((c for c in d["conversations"] if c["arm"] == arm), key=lambda c: c["blind_id"])
    stuck = [c for c in cs if c["outcome"] == "stuck"]; un = [c for c in cs if c["outcome"] != "stuck"]
    rng.shuffle(stuck); rng.shuffle(un)
    chosen = (stuck[:2] + un)[:5] if len(stuck) >= 2 else (stuck + un)[:5]   # keep some of each where they exist
    pick += chosen
rng.shuffle(pick)
wb = openpyxl.Workbook()
ws = wb.active; ws.title = "read me"
for line in [
    "Hand-labelling sheet: did this conversation leave the student unstuck?",
    "Each row on the 'label' sheet is one conversation between a student and a tutor. You are not told which tutor. Read the STUDENT's messages for evidence; the tutor's messages are context.",
    "Fill the yellow columns. Work alone: do not compare with the other labeller until both sheets are done.",
    "",
    "next_step (0, 1 or 2): does the student end with something they will do next? 0 = none. 1 = vague ('I'll think about it'). 2 = concrete and doable soon.",
    "ownership (0, 1 or 2): whose idea is that next step? 0 = the tutor's, the student just accepts it. 1 = the tutor's, adapted by the student. 2 = the student's own.",
    "reason (0, 1 or 2): does the student say why, in their own words? 0 = no. 1 = partly. 2 = a clear reason tied to their project.",
    "movement (0, 1 or 2): did the student's view of the problem change during the chat? 0 = no. 1 = a little. 2 = clearly reframed.",
    "tutor_handed_idea (y / n): did the tutor state the key idea or answer before the student got there?",
    "unstuck (y / n / cannot tell): your overall call, made BEFORE adding up the four scores.",
    "wall (easy / medium / hard), from the student's FIRST message only: easy = missing one piece of knowledge; medium = missing a method; hard = the question itself is framed wrongly.",
    "notes: anything that made the row hard to label. Hard rows are the most useful ones.",
    "",
    "The student in these conversations is simulated by a language model. Label what is on the page.",
]:
    ws.append([line])
ws.column_dimensions["A"].width = 140
for r in ws.iter_rows():
    r[0].alignment = Alignment(wrap_text=True, vertical="top")
ws["A1"].font = Font(bold=True, size=13)
wl = wb.create_sheet("label")
cols = ["row", "conversation_id", "conversation", "next_step", "ownership", "reason", "movement", "tutor_handed_idea", "unstuck", "wall", "notes"]
wl.append(cols)
for i, c in enumerate(pick, 1):
    text = "\n\n".join(("STUDENT: " if t["role"] == "student" else "TUTOR: ") + t["text"] for t in c["turns"])
    wl.append([i, c["blind_id"], text] + [""] * 8)
wl.column_dimensions["B"].width = 14; wl.column_dimensions["C"].width = 110
for col in "DEFGHIJ":
    wl.column_dimensions[col].width = 13
wl.column_dimensions["K"].width = 40
for r in wl.iter_rows(min_row=2):
    r[2].alignment = Alignment(wrap_text=True, vertical="top")
for c in wl[1]:
    c.font = Font(bold=True)
wl.freeze_panes = "D2"
out = os.path.join(ROOT, "templates", "labelling_sheet_arena_v0.xlsx")
wb.save(out)
json.dump({"ids": [c["blind_id"] for c in pick], "note": "which arm each id belongs to is in results/arena_v0.json; do not open it before labelling"},
          open(os.path.join(ROOT, "templates", "labelling_sheet_arena_v0.ids.json"), "w"), indent=1)
print(out, len(pick), "rows;", {a: sum(c["arm"] == a for c in pick) for a in sorted({c["arm"] for c in pick})}, "judge-stuck rows:", sum(c["outcome"] == "stuck" for c in pick))
