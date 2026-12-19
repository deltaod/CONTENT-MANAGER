#!/usr/bin/env python
"""Weekly DNA weights: a score per tag (pillar, format, hook_type, style, time), shrunk toward the mean.

  python dna_weights.py [--k 5] [--dry-run]

Joins brands/dealdock/analytics/metrics.csv with plan/content-dna.csv (hook_type, format, style) and
plan/ideas-log.md (pillar, by idea id), plus the metrics 'window' column (time).
Post score = (likes + 2*comments + 3*shares + 3*saves) / reach (fallback: views). Each post is indexed against the
median score of its platform (1.0 = typical for that platform). Tag weight = (n*mean_index + k*global_mean_index)/(n+k),
so a tag with few posts stays near the mean. Written to brands/dealdock/plan/dna-weights.json.
The content planner reads it. With under 3 posts per tag it is an early signal only.
"""
import csv, json, os, re, statistics, sys
from datetime import datetime

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
B = os.path.join(ROOT, "brands", "dealdock")
METRICS = os.path.join(B, "analytics", "metrics.csv")
DNA = os.path.join(B, "plan", "content-dna.csv")
IDEAS = os.path.join(B, "plan", "ideas-log.md")
OUT = os.path.join(B, "plan", "dna-weights.json")


def rows(p):
    try:
        with open(p, encoding="utf-8-sig", newline="") as f:
            return list(csv.DictReader(f))
    except FileNotFoundError:
        return []


def num(x):
    try:
        return float(str(x).replace(",", "").strip())
    except Exception:
        return None


def slug(s):
    return re.sub(r"[^a-z0-9]+", "", (s or "").lower())


def pillars():
    out = {}
    try:
        for line in open(IDEAS, encoding="utf-8"):
            if line.startswith("|") and not line.startswith("|---") and not line.startswith("| ID"):
                c = [x.strip() for x in line.strip().strip("|").split("|")]
                if len(c) > 3:
                    out[c[0]] = c[3]
    except FileNotFoundError:
        pass
    return out


def post_score(r):
    reach = num(r.get("reach")) or num(r.get("views"))
    if not reach:
        return None
    parts = [num(r.get("likes")) or 0, 2 * (num(r.get("comments")) or 0),
             3 * (num(r.get("shares_or_sends")) or 0), 3 * (num(r.get("saves_or_bookmarks")) or 0)]
    return sum(parts) / reach


def main(a):
    k = float(a[a.index("--k") + 1]) if "--k" in a else 5.0
    dry = "--dry-run" in a
    met = rows(METRICS)
    dna = rows(DNA)
    pil = pillars()
    scored = []
    for r in met:
        s = post_score(r)
        if s is not None:
            scored.append((r, s))
    if not scored:
        print("No posts with numbers yet in metrics.csv: nothing to weight (need reach or views).")
        return 0
    med = {}
    for plat in {r["platform"] for r, _ in scored}:
        v = [s for r, s in scored if r["platform"] == plat]
        med[plat] = statistics.median(v) or None
    tags = {}  # (dimension, value) -> [index,...]
    n_posts = 0
    for r, s in scored:
        base = med.get(r["platform"])
        if not base:
            continue
        idx = s / base
        n_posts += 1
        pslug = slug(r.get("piece"))
        match = [d for d in dna if d["platform"] == r["platform"] and
                 (slug(d["piece"]) == pslug or (pslug and (pslug in slug(d["piece"]) or slug(d["piece"]) in pslug)))]
        tagset = set()
        if r.get("format"):
            tagset.add(("format", r["format"].split("~")[0].strip().lower().split(" ")[0]))
        if r.get("window"):
            tagset.add(("time", r["window"].strip()))
        for d in match[:1]:
            for dim in ("hook_type", "format", "style"):
                if d.get(dim):
                    tagset.add((dim, d[dim].strip().lower() if dim != "style" else d[dim].strip()))
            if d["id"] in pil:
                tagset.add(("pillar", pil[d["id"]].strip().lower()))
        for t in tagset:
            tags.setdefault(t, []).append(idx)
    all_idx = [i for v in tags.values() for i in v] or [1.0]
    gmean = sum(i for _r, s in scored for i in [s / med[_r["platform"]]] if med.get(_r["platform"])) / max(1, n_posts)
    result = {"generated": datetime.now().isoformat(timespec="seconds"), "k": k,
              "score": "(likes + 2*comments + 3*shares + 3*saves) / reach, indexed to the platform median",
              "posts_used": n_posts, "global_mean_index": round(gmean, 3),
              "early_signal": n_posts < 20, "tags": {}}
    for (dim, val), v in sorted(tags.items()):
        n = len(v)
        mean = sum(v) / n
        w = (n * mean + k * gmean) / (n + k)
        result["tags"].setdefault(dim, {})[val] = {"n": n, "mean_index": round(mean, 3), "weight": round(w, 3),
                                                   "early_signal": n < 3}
    txt = json.dumps(result, indent=2, ensure_ascii=False)
    if dry:
        print(txt)
        return 0
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(txt + "\n")
    print(f"Wrote {OUT}: {n_posts} post(s), {sum(len(v) for v in result['tags'].values())} tag(s). "
          f"{'Early signal only (under 20 posts).' if result['early_signal'] else ''}")
    for dim, d in result["tags"].items():
        top = sorted(d.items(), key=lambda kv: -kv[1]["weight"])[:3]
        print(f"  {dim}: " + ", ".join(f"{v} {x['weight']} (n={x['n']})" for v, x in top))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
