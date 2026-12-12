"""Dashboard closure crawler for site-data/*.json (dashboard-spec section 6).
All four counters must read 0 before the dashboard ships:
  dead links, dead-end cards, unreachable cards, missing provenance.
Also checks slide completeness and outsider-safety leakage.
Run: python scripts/card_crawler.py
"""
import json, re, sys, glob, os

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'site-data')
LINK = re.compile(r'\[\[([^|\]]+?)(?:\|[^\]]*)?\]\]')  # [[id]] and [[id|label]] both count
SLIDE_FIELDS = ("id","anchor","section","title","kicker","body","say","media","alternatives")
READ_TAGS = {"FULL","PART","ABSTRACT","SCAN","SUMMARY","SECONDHAND","NOT-OPENED","NOT-SEARCHED"}

cards, slides, files, skipped = {}, [], [], []
for p in sorted(glob.glob(os.path.join(ROOT, '*.json'))):
    doc = json.load(open(p, encoding='utf-8'))
    # Not every file in site-data is a card/slide list: captions.json is a dict of figure
    # captions. Skip those, but NAME them below - a card file that became malformed would
    # otherwise be dropped in silence and its cards would stop being checked at all.
    if not isinstance(doc, list) or not all(isinstance(o, dict) for o in doc):
        skipped.append(os.path.basename(p)); continue
    files.append(os.path.basename(p))
    for o in doc:
        if o.get('schema') == 'card':
            o['_file'] = os.path.basename(p); cards[o['id']] = o
        elif o.get('schema') == 'slide':
            o['_file'] = os.path.basename(p); slides.append(o)

def links_of(o):
    text = ' '.join(str(o.get(k, '')) for k in ('tldr','body','kid'))
    return [m.group(1) for m in LINK.finditer(text)]

out = {cid: links_of(c) for cid, c in cards.items()}
inbound = {cid: set() for cid in cards}
dead = []
for cid, ls in out.items():
    for t in ls:
        if t in cards: inbound[t].add(cid)
        else: dead.append((cid, t))

dead_ends = [cid for cid, ls in out.items() if not [t for t in ls if t in cards]]
# Reachability is from the landing card, not mere inbound degree: a mutually
# linked island has inbound links and is still unreachable from the front door.
ROOTS = ['overview']
seen, stack = set(ROOTS), list(ROOTS)
while stack:
    cur = stack.pop()
    for t in out.get(cur, []):
        if t in cards and t not in seen:
            seen.add(t); stack.append(t)
unreachable = sorted(set(cards) - seen)
orphans = [cid for cid in cards if not inbound[cid] and cid not in ROOTS]

missing_prov, missing_arm = [], []
nsrc = nnum = 0
for cid, c in cards.items():
    for s in c.get('sources', []):
        nsrc += 1
        if s.get('read') not in READ_TAGS: missing_prov.append((cid, s.get('what','')[:40]))
    for n in c.get('numbers', []):
        nnum += 1
        if not n.get('comparison_arm'): missing_arm.append((cid, n.get('label','')[:40]))

slide_bad = [(s.get('id'), f) for s in slides for f in SLIDE_FIELDS if not s.get(f)]
slide_dead = [(s['id'], t) for s in slides for t in links_of(s) if t not in cards]

blob = json.dumps([cards, slides], ensure_ascii=False)
leaks = {k: blob.count(k) for k in ('C:/Temp','C:\\\\Temp','_held-pending-ruling','barred')}

print(f"files {len(files)}: {', '.join(files)}")
if skipped:
    print(f"skipped (not a card/slide list): {', '.join(skipped)}")
print(f"cards {len(cards)}  slides {len(slides)}  sources {nsrc}  numbers {nnum}")
print(f"dead links          {len(dead)}  {dead[:6]}")
print(f"dead-end cards      {len(dead_ends)}  {dead_ends[:6]}")
print(f"unreachable cards   {len(unreachable)}  {unreachable[:6]}")
print(f"no inbound link     {len(orphans)}  {orphans[:6]}")
print(f"missing read tags   {len(missing_prov)}  {missing_prov[:4]}")
print(f"missing comp arms   {len(missing_arm)}  {missing_arm[:4]}")
print(f"slides missing field{len(slide_bad):3}  {slide_bad[:4]}")
print(f"slide dead links    {len(slide_dead)}  {slide_dead[:6]}")
print(f"leakage counts      {leaks}")
fails = len(dead)+len(dead_ends)+len(unreachable)+len(orphans)+len(missing_prov)+len(missing_arm)+len(slide_bad)+len(slide_dead)
print("VERDICT:", "PASS" if fails == 0 else f"FAIL ({fails} defects)")
sys.exit(0 if fails == 0 else 1)
