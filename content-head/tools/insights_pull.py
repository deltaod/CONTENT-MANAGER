#!/usr/bin/env python
"""Pull post numbers for posted pieces (Instagram + Threads) into brands/dealdock/analytics/metrics.csv.

  python insights_pull.py            # DRY RUN (default): lists the posts and the read-only GETs it would make
  python insights_pull.py --run      # fetch and write metrics.csv
  options: --days N (only posts from the last N days, default 45)

Read-only: GET calls only, through meta_api.gget / tget. Tokens come from the env vars named in
telegram_config.json -> meta (token_env, threads_token_env); they are never printed. If a token env var is
missing the script says so and exits 0.
Posted pieces come from desk.db events (kind='posted') whose note holds the post URL (Threads / Instagram).
The URL's shortcode is matched to the account's media list (permalink) to find the numeric id.
Columns filled: views, reach, likes, comments (Threads: replies), shares_or_sends, saves_or_bookmarks, avg_watch_s.
Needs for Threads insights: threads_manage_insights (founder applies in Meta). Meta dropped `impressions`: only views and reach.
"""
import csv, os, re, sqlite3, sys, time
from datetime import datetime, timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
METRICS = os.path.join(ROOT, "brands", "dealdock", "analytics", "metrics.csv")
DB = os.path.join(HERE, "desk.db")
sys.path.insert(0, HERE)

URL = re.compile(r"https?://(?:www\.)?(instagram\.com|threads\.(?:com|net))/\S*?/(?:p|reel|reels|post)/([A-Za-z0-9_-]+)", re.I)


def posted_pieces(days):
    out = []
    try:
        c = sqlite3.connect(DB, timeout=3)
        since = (datetime.now() - timedelta(days=days)).strftime("%Y-%m-%d")
        for ts, piece, note in c.execute("SELECT ts,piece,note FROM events WHERE kind='posted' AND ts>=? ORDER BY id", (since,)):
            for m in URL.finditer(note or ""):
                plat = "threads" if "threads" in m.group(1).lower() else "instagram"
                out.append({"ts": ts, "piece": piece, "platform": plat, "code": m.group(2), "url": m.group(0)})
        c.close()
    except Exception as e:
        print(f"(could not read desk.db events: {e})")
    return out


def load_csv():
    with open(METRICS, "rb") as f:
        raw = f.read()
    bom = raw.startswith(b"\xef\xbb\xbf")
    text = raw.decode("utf-8-sig")
    import io
    rows = list(csv.DictReader(io.StringIO(text, newline="")))
    head = next(csv.reader(io.StringIO(text, newline="")))
    return head, rows, bom


def save_csv(head, rows, bom):
    with open(METRICS, "w", encoding="utf-8-sig" if bom else "utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=head, extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)


def fetch_instagram(meta_api, items):
    ig = meta_api.ids()["ig_user_id"]
    media = {}
    for m in meta_api.gget(f"{ig}/media", fields="id,permalink,timestamp,media_product_type,like_count,comments_count", limit=50).get("data", []):
        mm = re.search(r"/(?:p|reel|reels)/([A-Za-z0-9_-]+)", m.get("permalink", ""))
        if mm:
            media[mm.group(1)] = m
    res = {}
    for it in items:
        m = media.get(it["code"])
        if not m:
            print(f"  instagram {it['piece']}: shortcode {it['code']} not in the last 50 media; skipped")
            continue
        row = {"likes": m.get("like_count"), "comments": m.get("comments_count"), "_ts": m.get("timestamp", "")[:10],
               "_type": m.get("media_product_type", "")}
        want = ["reach", "views", "saved", "shares"]
        if m.get("media_product_type") == "REELS":
            want.append("ig_reels_avg_watch_time")
        try:
            data = meta_api.gget(f"{m['id']}/insights", metric=",".join(want)).get("data", [])
        except meta_api.MetaError:
            data = []
            for one in want:  # a metric a media type does not support must not drop the others
                try:
                    data += meta_api.gget(f"{m['id']}/insights", metric=one).get("data", [])
                except meta_api.MetaError:
                    pass
        for x in data:
            v = x["values"][0]["value"] if x.get("values") else x.get("total_value", {}).get("value")
            row[x["name"]] = v
        res[it["piece"] + "|instagram"] = {
            "views": row.get("views"), "reach": row.get("reach"), "likes": row.get("likes"),
            "comments": row.get("comments"), "shares_or_sends": row.get("shares"),
            "saves_or_bookmarks": row.get("saved"),
            "avg_watch_s": round(row["ig_reels_avg_watch_time"] / 1000, 1) if row.get("ig_reels_avg_watch_time") else None,
            "_date": row["_ts"], "_format": row["_type"].lower(), "_url": it["url"]}
    return res


def fetch_threads(meta_api, items):
    media = {}
    for m in meta_api.tget("me/threads", fields="id,permalink,timestamp", limit=50).get("data", []):
        mm = re.search(r"/post/([A-Za-z0-9_-]+)", m.get("permalink", ""))
        if mm:
            media[mm.group(1)] = m
    res = {}
    for it in items:
        m = media.get(it["code"])
        if not m:
            print(f"  threads {it['piece']}: shortcode {it['code']} not in the last 50 threads; skipped")
            continue
        got = {}
        try:
            data = meta_api.tget(f"{m['id']}/insights", metric="views,likes,replies,reposts,quotes,shares").get("data", [])
        except meta_api.MetaError as e:
            print(f"  threads {it['piece']}: insights not available ({str(e)[:90]}); needs threads_manage_insights?")
            data = []
        for x in data:
            got[x["name"]] = x["values"][0]["value"] if x.get("values") else x.get("total_value", {}).get("value")
        sh = got.get("shares")
        if sh is None and ("reposts" in got or "quotes" in got):
            sh = (got.get("reposts") or 0) + (got.get("quotes") or 0)
        res[it["piece"] + "|threads"] = {
            "views": got.get("views"), "reach": None, "likes": got.get("likes"), "comments": got.get("replies"),
            "shares_or_sends": sh, "saves_or_bookmarks": None, "avg_watch_s": None,
            "_date": m.get("timestamp", "")[:10], "_format": "text post", "_url": it["url"]}
    return res


def main(a):
    run = "--run" in a
    days = int(a[a.index("--days") + 1]) if "--days" in a else 45
    items = posted_pieces(days)
    if not items:
        print("No posted pieces with an Instagram or Threads URL in desk.db events (last %d days)." % days)
        return 0
    print(f"{'LIVE' if run else 'DRY RUN'}: {len(items)} posted piece(s):")
    for it in items:
        print(f"  {it['platform']:9} {it['piece']}  ({it['code']})")
    try:
        import meta_api
        cfg = meta_api.ids()
    except Exception as e:
        print(f"Cannot load meta_api / telegram_config.json meta block: {e}")
        return 0
    tok_env, th_env = cfg.get("token_env", "DEALDOCK_META_TOKEN"), cfg.get("threads_token_env", "DEALDOCK_THREADS_TOKEN")
    have_ig, have_th = bool(meta_api._env(tok_env)), bool(meta_api._env(th_env))
    ig_items = [i for i in items if i["platform"] == "instagram"]
    th_items = [i for i in items if i["platform"] == "threads"]
    if not run:
        if ig_items:
            print(f"Would GET {cfg.get('ig_user_id')}/media (list), then <media-id>/insights?metric=reach,views,saved,shares[,ig_reels_avg_watch_time]  [token env {tok_env}: {'set' if have_ig else 'MISSING'}]")
        if th_items:
            print(f"Would GET me/threads (list), then <thread-id>/insights?metric=views,likes,replies,reposts,quotes,shares  [token env {th_env}: {'set' if have_th else 'MISSING'}]")
        print("Would write: views, reach, likes, comments, shares_or_sends, saves_or_bookmarks, avg_watch_s into metrics.csv. Re-run with --run.")
        return 0
    if (ig_items and not have_ig) or (th_items and not have_th):
        missing = ([tok_env] if ig_items and not have_ig else []) + ([th_env] if th_items and not have_th else [])
        print(f"Env var(s) not set: {', '.join(missing)}. Nothing fetched; exiting without error.")
        have_ig = have_ig and bool(ig_items)
        have_th = have_th and bool(th_items)
        if not (have_ig or have_th):
            return 0
    res = {}
    try:
        if have_ig and ig_items:
            res.update(fetch_instagram(meta_api, ig_items))
        if have_th and th_items:
            res.update(fetch_threads(meta_api, th_items))
    except Exception as e:  # MetaError or network; never print the token (not in the message)
        print(f"Fetch stopped: {type(e).__name__}: {str(e)[:200]}")
    if not res:
        print("No numbers fetched; metrics.csv unchanged.")
        return 0
    head, rows, bom = load_csv()
    today = datetime.now().strftime("%Y-%m-%d")
    for key, v in res.items():
        piece, plat = key.split("|")
        hit = next((r for r in rows if r["platform"] == plat and r["piece"] == piece), None)
        if hit is None:
            hit = {h: "" for h in head}
            hit.update({"date_posted": v["_date"], "platform": plat, "piece": piece, "format": v["_format"]})
            rows.append(hit)
        for col in ("views", "reach", "likes", "comments", "shares_or_sends", "saves_or_bookmarks", "avg_watch_s"):
            if v.get(col) is not None:
                hit[col] = v[col]
        note = (hit.get("notes") or "")
        note = re.sub(r"api pull [0-9-]+;?\s*", "", note).strip()
        hit["notes"] = f"api pull {today}; link {v['_url']}" + (f"; {note}" if note else "")
        print(f"  updated {plat} {piece}: views={v.get('views')} reach={v.get('reach')} likes={v.get('likes')} comments={v.get('comments')} shares={v.get('shares_or_sends')} saves={v.get('saves_or_bookmarks')}")
    save_csv(head, rows, bom)
    print(f"metrics.csv updated ({len(res)} row(s)).")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
