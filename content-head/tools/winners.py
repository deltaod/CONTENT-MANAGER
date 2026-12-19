"""Winners library: collect watch-list posts per platform, keep the top 30%, feed patterns.

Workflow (team rule 9 Dec 2026, plan: brands/dealdock/plan/2026-12-09_winners-library.md)
  1-2. Watch-lists: brands/dealdock/platforms/<p>/watchlist.csv (15 founders + 20 niche accounts)
  3.   Collect posts:
         Instagram  -> automatic, official Graph API (Business Discovery + Hashtag Search). Read-only GETs.
         Threads    -> manual CSV until Meta approves keyword search / profile discovery
         X, LinkedIn-> manual CSV (a person's weekly logged-in pass), template: brands/dealdock/winners/_template.csv
  4.   Rank: each post vs its own account's normal (median); keep the top 30%
  5.   Claude turns top.csv into platforms/<p>/winning-patterns.md (hooks, structures, topics, formats)

Usage
  python winners.py ig-pull [--posts 100] [--handles a,b] [--no-hashtags]
  python winners.py import <platform> <file.csv>
  python winners.py inbox                 # imports VIDEO/_Inbox/<platform>*.csv (x.csv, linkedin.csv, threads.csv)
  python winners.py rank <platform|all> [--days 120] [--keep 0.3]
  python winners.py summary [platform]

Never posts, likes, follows or comments. Tokens come from env vars and are never printed or stored.
"""
import csv
import datetime
import json
import os
import statistics
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
B = ROOT / "brands" / "dealdock"
W = B / "winners"
PLATFORMS = ("instagram", "threads", "x", "linkedin")
IG_USER = "17841419200957237"
V = "v21.0"
FIELDS = ["platform", "source", "handle", "post_id", "url", "date", "format", "first_line",
          "likes", "comments", "reposts", "views", "followers", "collected"]
HASHTAG_WEEKLY_CAP = 30   # Instagram allows 30 unique hashtag searches per 7 days


def env(name):
    val = os.environ.get(name)
    if not val and sys.platform == "win32":
        import winreg
        try:
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as k:
                val = winreg.QueryValueEx(k, name)[0]
        except OSError:
            val = None
    return val


def get(url, params):
    full = url + "?" + urllib.parse.urlencode(params)
    try:
        with urllib.request.urlopen(full, timeout=40) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        try:
            msg = json.loads(e.read()).get("error", {}).get("message", "")
        except Exception:
            msg = str(e)
        raise RuntimeError(msg) from None


def num(v):
    try:
        return int(float(v))
    except (TypeError, ValueError):
        return None


def first_line(text, n=140):
    line = (text or "").strip().splitlines()[0] if (text or "").strip() else ""
    return line[:n]


# ---------- storage ----------
def posts_path(p):
    return W / p / "posts.csv"


def load(p):
    f = posts_path(p)
    if not f.exists():
        return []
    with f.open(encoding="utf-8-sig", newline="") as fh:
        return list(csv.DictReader(fh))


def save(p, rows):
    f = posts_path(p)
    f.parent.mkdir(parents=True, exist_ok=True)
    with f.open("w", encoding="utf-8", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=FIELDS, extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)


def merge(p, new):
    """Add or refresh rows (key: url, else post_id). Counts are updated to the newest values."""
    rows = load(p)
    idx = {(r.get("url") or r.get("post_id")): i for i, r in enumerate(rows)}
    added = 0
    for r in new:
        r = {k: ("" if r.get(k) is None else r.get(k)) for k in FIELDS}
        r["platform"] = p
        key = r.get("url") or r.get("post_id")
        if not key:
            continue
        if key in idx:
            old = rows[idx[key]]
            for k in FIELDS:
                if r.get(k) not in ("", None):
                    old[k] = r[k]
        else:
            idx[key] = len(rows)
            rows.append(r)
            added += 1
    save(p, rows)
    return added, len(rows)


def watchlist(p):
    f = B / "platforms" / p / "watchlist.csv"
    if not f.exists():
        return []
    with f.open(encoding="utf-8-sig", newline="") as fh:
        rows = list(csv.DictReader(fh))
    return [r for r in rows if (r.get("status") or "").strip().lower() not in ("dropped", "removed")]


def clean_handle(h):
    h = (h or "").strip()
    if "instagram.com/" in h:
        h = h.rstrip("/").split("/")[-1]
    return h.lstrip("@").split("?")[0]


# ---------- Instagram (official API) ----------
def ig_account(token, handle, want):
    out, after, followers = [], None, None
    while len(out) < want:
        lim = min(50, want - len(out))
        media = f"media.limit({lim})" + (f".after({after})" if after else "")
        fields = (f"business_discovery.username({handle}){{followers_count,{media}"
                  "{id,caption,like_count,comments_count,timestamp,media_type,media_product_type,permalink}}")
        bd = get(f"https://graph.facebook.com/{V}/{IG_USER}", {"fields": fields, "access_token": token})["business_discovery"]
        followers = bd.get("followers_count")
        m = bd.get("media") or {}
        data = m.get("data") or []
        out += data
        after = (m.get("paging") or {}).get("cursors", {}).get("after")
        if not data or not after:
            break
        time.sleep(1)
    return followers, out


def ig_row(m, handle, source, followers, today):
    fmt = m.get("media_product_type") == "REELS" and "REEL" or m.get("media_type") or ""
    return {"source": source, "handle": handle, "post_id": m.get("id"), "url": m.get("permalink"),
            "date": (m.get("timestamp") or "")[:10], "format": fmt, "first_line": first_line(m.get("caption")),
            "likes": m.get("like_count"), "comments": m.get("comments_count"), "reposts": "", "views": "",
            "followers": followers or "", "collected": today}


def hashtag_log():
    f = W / "instagram" / "hashtag_log.json"
    try:
        return f, json.loads(f.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return f, {}


def ig_pull(posts=100, handles=None, hashtags=True):
    token = env("DEALDOCK_META_TOKEN")
    if not token:
        sys.exit("DEALDOCK_META_TOKEN is not set")
    today = datetime.date.today().isoformat()
    rows, report = [], []
    hs = handles or [clean_handle(r.get("handle")) for r in watchlist("instagram")]
    for h in [h for h in hs if h]:
        try:
            followers, media = ig_account(token, h, posts)
            rows += [ig_row(m, h, "watchlist", followers, today) for m in media]
            report.append(f"ok   @{h}: {len(media)} posts")
        except Exception as e:
            report.append(f"skip @{h}: {str(e)[:90]}")   # personal accounts and wrong handles fail here
        time.sleep(1)
    if hashtags:
        tf = B / "platforms" / "instagram" / "hashtags.txt"
        tags = [t.strip().lstrip("#").lower() for t in tf.read_text(encoding="utf-8").splitlines()
                if t.strip() and not t.startswith("//")] if tf.exists() else []
        logf, log = hashtag_log()
        week_ago = (datetime.date.today() - datetime.timedelta(days=7)).isoformat()
        recent = {t for t, d in log.items() if d.get("searched", "") > week_ago}
        for tag in tags:
            if tag not in recent and len(recent) >= HASHTAG_WEEKLY_CAP:
                report.append(f"skip #{tag}: weekly hashtag cap ({HASHTAG_WEEKLY_CAP}) reached")
                continue
            try:
                hid = (log.get(tag) or {}).get("id")
                if not hid:
                    hid = get(f"https://graph.facebook.com/{V}/ig_hashtag_search",
                              {"user_id": IG_USER, "q": tag, "access_token": token})["data"][0]["id"]
                log[tag] = {"id": hid, "searched": today}
                recent.add(tag)
                top = get(f"https://graph.facebook.com/{V}/{hid}/top_media",
                          {"user_id": IG_USER, "limit": 50, "access_token": token,
                           "fields": "id,caption,like_count,comments_count,timestamp,media_type,permalink"})
                data = top.get("data") or []
                rows += [ig_row(m, f"#{tag}", "hashtag", "", today) for m in data]
                report.append(f"ok   #{tag}: {len(data)} top posts")
            except Exception as e:
                report.append(f"skip #{tag}: {str(e)[:90]}")
        logf.parent.mkdir(parents=True, exist_ok=True)
        logf.write_text(json.dumps(log, indent=1), encoding="utf-8")
    added, total = merge("instagram", rows)
    print("\n".join(report))
    print(f"Instagram: {len(rows)} posts read, {added} new, {total} in the library")


# ---------- manual import (Threads, X, LinkedIn, or extra IG) ----------
ALIASES = {"link": "url", "post_url": "url", "hook": "first_line", "hook_first_line": "first_line",
           "replies": "comments", "retweets": "reposts", "shares": "reposts", "reshares": "reposts",
           "impressions": "views", "views_if_shown": "views", "reactions": "likes"}


def import_csv(p, path):
    with open(path, encoding="utf-8-sig", newline="") as fh:
        raw = list(csv.DictReader(fh))
    today = datetime.date.today().isoformat()
    rows = []
    for r in raw:
        r = {ALIASES.get(k.strip().lower(), k.strip().lower()): (v or "").strip() for k, v in r.items() if k}
        r.setdefault("source", "manual")
        r["source"] = r.get("source") or "manual"
        r["handle"] = clean_handle(r.get("handle"))
        r.setdefault("collected", today)
        rows.append(r)
    added, total = merge(p, rows)
    print(f"{p}: {len(rows)} rows read, {added} new, {total} in the library")


def inbox():
    """Import CSVs the team dropped in VIDEO/_Inbox/ named <platform>*.csv, then file them under winners/<p>/imported/."""
    box = ROOT / "VIDEO" / "_Inbox"
    n = 0
    for f in sorted(box.glob("*.csv")) if box.exists() else []:
        p = next((p for p in PLATFORMS if f.name.lower().startswith(p)), None)
        if not p:
            continue
        import_csv(p, f)
        dst = W / p / "imported" / f"{datetime.date.today()}_{f.name}"
        dst.parent.mkdir(parents=True, exist_ok=True)
        f.replace(dst)
        n += 1
    print(f"inbox: {n} CSV file(s) imported")


# ---------- rank ----------
def engagement(r):
    likes, com, rep = num(r.get("likes")) or 0, num(r.get("comments")) or 0, num(r.get("reposts")) or 0
    if not (likes or com or rep):
        return None
    return likes + 3 * com + 2 * rep   # comments and reposts show more intent than likes


def rank(p, days=120, keep=0.3):
    rows = load(p)
    cut = (datetime.date.today() - datetime.timedelta(days=days)).isoformat()
    rows = [r for r in rows if (r.get("date") or "9999") >= cut and engagement(r) is not None]
    by = {}
    for r in rows:
        by.setdefault((r["source"], r["handle"]), []).append(engagement(r))
    scored = []
    for r in rows:
        group = by[(r["source"], r["handle"])]
        if r["source"] == "hashtag":
            pool = [engagement(x) for x in rows if x["source"] == "hashtag"]
            base = statistics.median(pool) if pool else None
        else:
            base = statistics.median(group) if len(group) >= 6 else None   # need a real "normal" for the account
        if not base:
            continue
        scored.append({**r, "eng": engagement(r), "x_normal": round(engagement(r) / base, 2)})
    scored.sort(key=lambda r: r["x_normal"], reverse=True)
    top = scored[:max(1, int(len(scored) * keep))] if scored else []
    out = W / p / "top.csv"
    out.parent.mkdir(parents=True, exist_ok=True)
    with out.open("w", encoding="utf-8", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=FIELDS + ["eng", "x_normal"], extrasaction="ignore")
        w.writeheader()
        w.writerows(top)
    big = [r for r in top if r["x_normal"] >= 3]
    print(f"{p}: {len(scored)} posts ranked (last {days} days), top {int(keep * 100)}% = {len(top)} kept, "
          f"{len(big)} at 3x+ their account's normal -> {out.relative_to(ROOT)}")
    for r in top[:8]:
        print(f"  {r['x_normal']}x  {r['handle']}  {r['format']}  {r['first_line'][:70]}  {r['url']}")
    return top


def summary(only=None):
    for p in [only] if only else PLATFORMS:
        rows = load(p)
        wl = watchlist(p)
        top = W / p / "top.csv"
        n_top = max(0, sum(1 for _ in top.open(encoding="utf-8")) - 1) if top.exists() else 0
        newest = max((r.get("collected") or "" for r in rows), default="never")
        print(f"{p}: watch-list {len(wl)}, library {len(rows)} posts, top {n_top}, last collected {newest or 'never'}")


def main(a):
    if not a:
        sys.exit(__doc__)
    cmd = a[0]
    if cmd == "ig-pull":
        posts = int(a[a.index("--posts") + 1]) if "--posts" in a else 100
        handles = a[a.index("--handles") + 1].split(",") if "--handles" in a else None
        ig_pull(posts, handles, "--no-hashtags" not in a)
    elif cmd == "inbox":
        inbox()
    elif cmd == "import" and len(a) >= 3:
        import_csv(a[1], a[2])
    elif cmd == "rank" and len(a) >= 2:
        days = int(a[a.index("--days") + 1]) if "--days" in a else 120
        keep = float(a[a.index("--keep") + 1]) if "--keep" in a else 0.3
        for p in PLATFORMS if a[1] == "all" else [a[1]]:
            rank(p, days, keep)
    elif cmd == "summary":
        summary(a[1] if len(a) > 1 else None)
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except AttributeError:
        pass
    main(sys.argv[1:])
