"""Group stats for Instagram winners (top.csv vs posts.csv). Used to write winning-patterns.md.
Usage: python content-head/tools/ig_patterns_stats.py
"""
import csv, re, statistics, sys
from collections import defaultdict
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parents[2] / "brands/dealdock/winners/instagram"

def load(name):
    with open(ROOT / name, encoding="utf-8") as f:
        return list(csv.DictReader(f))

HOOKS = [
    ("question", lambda t: t.rstrip().endswith("?") or re.match(r"^(why|how|what|is|are|do|does|can|should|would|who|when)\b", t, re.I)),
    ("number/list", lambda t: re.match(r"^\W*\d+", t) or re.search(r"\b\d+\s+(ways|things|tips|mistakes|lessons|reasons|steps|rules|signs)\b", t, re.I)),
    ("warning/mistake", lambda t: re.search(r"\b(stop|don't|dont|never|mistake|avoid|warning|scam|red flag)\b", t, re.I)),
    ("how-to", lambda t: re.search(r"\b(how to|here's how|guide|step by step|template)\b", t, re.I)),
    ("story I/we", lambda t: re.match(r"^\W*(i|we|my|our|when i|last)\b", t, re.I)),
    ("money/number fact", lambda t: re.search(r"(₹|\$|rs\.?\s?\d|\d+\s?(k|lakh|crore|%|cr)\b)", t, re.I)),
    ("announcement", lambda t: re.search(r"\b(new|launch|introducing|announcing|out now|live)\b", t, re.I)),
]

def hook(t):
    t = (t or "").strip()
    if not t:
        return "no caption"
    for name, fn in HOOKS:
        if fn(t):
            return name
    return "statement"

def xn(r):
    try:
        return min(float(r["x_normal"]), 20.0)  # cap outliers
    except (ValueError, KeyError):
        return None

top, allp = load("top.csv"), load("posts.csv")
print("top", len(top), "all", len(allp), "accounts top", len({r['handle'] for r in top}))
for key, fn in [("format", lambda r: r.get("format") or "?"), ("hook", lambda r: hook(r.get("first_line")))]:
    base = defaultdict(int)
    for r in allp:
        base[fn(r)] += 1
    g = defaultdict(list)
    for r in top:
        g[fn(r)].append(r)
    print(f"\n== {key} (group | top n | share top | share all | lift | median xn capped | accounts)")
    for k, rows in sorted(g.items(), key=lambda kv: -len(kv[1])):
        vals = [v for v in (xn(r) for r in rows) if v is not None]
        st, sa = len(rows) / len(top), base[k] / len(allp)
        print(f"{k:18} {len(rows):4} {st:6.1%} {sa:6.1%} {st/sa if sa else 0:5.2f} {statistics.median(vals) if vals else 0:5.1f} {len({r['handle'] for r in rows}):3}")

print("\n== examples per hook (top xn, distinct accounts)")
g = defaultdict(list)
for r in top:
    g[hook(r.get("first_line"))].append(r)
for k, rows in g.items():
    seen, out = set(), []
    for r in sorted(rows, key=lambda r: -(xn(r) or 0)):
        if r["handle"] in seen:
            continue
        seen.add(r["handle"]); out.append(r)
        if len(out) == 4:
            break
    print(f"\n[{k}]")
    for r in out:
        print(f"  {xn(r):5.1f} @{r['handle']} {r['format']} {r['url']} | {(r.get('first_line') or '')[:110]}")

lens = defaultdict(list)
for r in top:
    lens[r["handle"]].append(r)
print("\n== accounts with most top posts")
for h, rows in sorted(lens.items(), key=lambda kv: -len(kv[1]))[:15]:
    print(f"  @{h} {len(rows)}")
blank = sum(1 for r in top if not r.get("likes"))
print("\ntop rows with blank likes:", blank)
