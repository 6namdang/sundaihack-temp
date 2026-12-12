"""Scrub the shareable copy: the team lead's first name becomes a role phrase, local machine paths are shortened.
Then report anything left. Usage: python scripts/scrub_share.py <folder>"""
import os, re, sys
root = sys.argv[1]
SUBS = [(re.compile(r"\bAmit's\b"), "our team lead's"), (re.compile(r"\bAmit\b"), "our team lead"),
        (re.compile(r"[CD]:[\\/]+Users[\\/]+[A-Za-z0-9_.-]+[\\/]+", re.I), ""),
        (re.compile(r"/[cd]/Users/[A-Za-z0-9_.-]+/"), ""),
        (re.compile(r"C:[\\/]+Temp[\\/]+zikelato-bench[\\/]+", re.I), ""), (re.compile(r"/c/Temp/zikelato-bench/"), ""),
        (re.compile(r"C:[\\/]+Temp[\\/]+", re.I), "<local>/"), (re.compile(r"/c/Temp/"), "<local>/")]
LEFT = re.compile(r"amit\b|shenoy(?!000\.workers\.dev)|sk-ant-|[CD]:[\\/]+(Users|Temp)", re.I)
changed, left = 0, []
for d, _, fs in os.walk(root):
    for f in fs:
        if not f.lower().endswith((".md", ".py", ".js", ".json", ".sh", ".txt", ".tsv", ".csv", ".html", ".css", ".jsonc")):
            continue
        p = os.path.join(d, f)
        try:
            s = open(p, encoding="utf-8").read()
        except UnicodeDecodeError:
            continue
        t = s
        if os.path.basename(p) not in ("scrub_share.py", "card_crawler.py"):
            for rx, rep in SUBS:
                t = rx.sub(rep, t)
        if t != s:
            open(p, "w", encoding="utf-8", newline="\n").write(t); changed += 1
        if os.path.basename(p) not in ("scrub_share.py", "card_crawler.py"):
            for m in LEFT.finditer(t):
                left.append((os.path.relpath(p, root), t[max(0, m.start()-30): m.end()+30].replace("\n", " ")))
print(f"scrubbed {changed} files; {len(left)} patterns left")
for x in left[:15]:
    print("  LEFT", x)
