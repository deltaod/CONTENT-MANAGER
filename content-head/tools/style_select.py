"""Pick the best image styles for a DealDock post from its content, not just "next in rotation".

Reads content-head/playbooks/style-catalog.csv (one row per style, written from the style research) and
brands/dealdock/plan/image-style-log.csv (what we already used). Scores every style against the post brief,
penalises styles used recently, keeps the families varied, and prints the top N as JSON for the
cover-mockups step.

Usage:
  python content-head/tools/style_select.py --post-type "how-to checklist" --hook "named phrase" \
      --pillar money --tone serious [--product] [--data] [--phone] [--n 6] [--exclude 12,40]
  python content-head/tools/style_select.py --log 37 --piece 2026-12-03_late-brand-payments --status picked
"""
import argparse, csv, datetime, json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CATALOG = ROOT / "content-head" / "playbooks" / "style-catalog.csv"
LOG = ROOT / "brands" / "dealdock" / "plan" / "image-style-log.csv"
LOG_HEADER = ["date", "piece", "style_no", "style_name", "status"]  # status: mockup | picked | built | rejected

# Weights (tune from style-psychology.md and from which covers the team picks / which posts win)
W = {"post_type": 3.0, "hook": 2.0, "pillar": 1.0, "tone": 1.5, "scroll_stop": 1.0, "readability": 1.5,
     "trust": 1.0, "needs": 2.0, "recent": 4.0, "rejected": 3.0, "picked_bonus": 0.5}


def num(v, default=3.0):
    try:
        return float(str(v).strip().rstrip("?"))
    except ValueError:
        return default


def has(cell, want):
    cell = (cell or "").lower()
    return bool(want) and any(w.strip() and w.strip() in cell for w in want.lower().split("|"))


def load_log():
    if not LOG.exists():
        return []
    with LOG.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def score(row, a, log):
    s, why = 0.0, []
    if has(row.get("best_for_post_types"), a.post_type):
        s += W["post_type"]; why.append("fits post type")
    if has(row.get("hook_fit"), a.hook):
        s += W["hook"]; why.append("fits hook")
    if has(row.get("best_for_pillars"), a.pillar):
        s += W["pillar"]; why.append("fits pillar")
    if a.tone and a.tone in (row.get("tone") or "").lower():
        s += W["tone"]; why.append(f"{a.tone} tone")
    s += W["scroll_stop"] * (num(row.get("scroll_stop")) - 3) / 2
    s += W["readability"] * (num(row.get("readability_at_feed_size")) - 3) / 2
    s += W["trust"] * (num(row.get("trust")) - 3) / 2 * (1.5 if a.data or a.tone == "serious" else 1)
    for flag, col in ((a.data, "supports_data"), (a.phone, "supports_phone_mockup")):
        if flag:
            if (row.get(col) or "").lower().startswith("y"):
                s += W["needs"] / 2
            else:
                s -= W["needs"]; why.append(f"weak on {col.split('_', 1)[1]}")
    # history: recent use, rejections, team picks
    no = str(row.get("style_no"))
    mine = [r for r in log if str(r.get("style_no")) == no]
    recent = [r for r in log[-12:] if str(r.get("style_no")) == no and r.get("status") in ("built", "picked")]
    if recent:
        s -= W["recent"]; why.append("used in the last 12")
    if any(r.get("status") == "rejected" for r in mine[-3:]):
        s -= W["rejected"]; why.append("rejected before")
    if any(r.get("status") == "picked" for r in mine):
        s += W["picked_bonus"]
    return round(s, 2), why


def pick(a):
    if not CATALOG.exists():
        sys.exit(f"Missing {CATALOG}. Run the style research first.")
    with CATALOG.open(encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f))
    log = load_log()
    exclude = {x.strip() for x in (a.exclude or "").split(",") if x.strip()}
    scored = []
    for r in rows:
        if str(r.get("style_no")) in exclude:
            continue
        # hard filters (style-psychology.md): unreadable at feed size, missing assets, low fit, rejected-look risk
        notes = ((r.get("notes") or "") + " " + (r.get("avoid_when") or "")).lower()
        if num(r.get("readability_at_feed_size")) <= 1 or "default skip" in notes or "low fit" in notes \
                or "highest rejection risk" in notes:
            continue
        s, why = score(r, a, log)
        scored.append((s, r, why))
    scored.sort(key=lambda x: -x[0])
    out, families = [], {}
    for s, r, why in scored:  # max 2 per family, so the options really differ
        fam = (r.get("family") or "?").lower()
        if families.get(fam, 0) >= 2:
            continue
        families[fam] = families.get(fam, 0) + 1
        out.append({"style_no": r.get("style_no"), "style_name": r.get("style_name"), "family": r.get("family"),
                    "builder": r.get("builder"), "score": s, "why": ", ".join(why) or "general fit",
                    "psychology": r.get("psychology"), "accent_swap_needed": r.get("accent_swap_needed"),
                    "dark_or_light": r.get("dark_or_light")})
        if len(out) >= a.n:
            break
    # always keep one wildcard (a high scroll-stop style outside the top families) for novelty
    if a.n >= 5 and len(out) == a.n:
        chosen = {o["style_no"] for o in out}
        wild = next((r for s, r, w in scored[a.n * 2:] if r.get("style_no") not in chosen
                     and num(r.get("scroll_stop")) >= 4 and (r.get("family") or "").lower() not in families), None)
        if wild:
            out[-1] = {"style_no": wild.get("style_no"), "style_name": wild.get("style_name"), "family": wild.get("family"),
                       "builder": wild.get("builder"), "score": None, "why": "wildcard: novelty, high scroll-stop",
                       "psychology": wild.get("psychology"), "accent_swap_needed": wild.get("accent_swap_needed"),
                       "dark_or_light": wild.get("dark_or_light")}
    return out


def log_use(no, piece, status):
    rows = load_log()
    name = ""
    if CATALOG.exists():
        with CATALOG.open(encoding="utf-8", newline="") as f:
            name = next((r.get("style_name", "") for r in csv.DictReader(f) if str(r.get("style_no")) == str(no)), "")
    new = not LOG.exists()
    LOG.parent.mkdir(parents=True, exist_ok=True)
    with LOG.open("a", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        if new:
            w.writerow(LOG_HEADER)
        w.writerow([datetime.date.today().isoformat(), piece, no, name, status])
    print(f"logged style {no} ({name}) as {status} for {piece}")


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--post-type", default="")
    p.add_argument("--hook", default="")
    p.add_argument("--pillar", default="")
    p.add_argument("--tone", default="", choices=["", "serious", "neutral", "playful"])
    p.add_argument("--product", action="store_true", default=False)
    p.add_argument("--data", action="store_true")
    p.add_argument("--phone", action="store_true")
    p.add_argument("--n", type=int, default=6)
    p.add_argument("--exclude", default="")
    p.add_argument("--log", default="", help="style_no to log instead of selecting")
    p.add_argument("--piece", default="")
    p.add_argument("--status", default="mockup", choices=["mockup", "picked", "built", "rejected"])
    a = p.parse_args()
    if a.log:
        log_use(a.log, a.piece, a.status)
        return
    print(json.dumps(pick(a), indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
