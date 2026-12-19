"""DealDock Meta API helper: Instagram / Facebook Page / Threads publishing and insights. Standard library + Pillow.

Tokens come only from Windows user env vars (never files):
  DEALDOCK_META_TOKEN     system user "DealDock Content Bot" (never expires)
  DEALDOCK_THREADS_TOKEN  Threads long-lived token (~60 days; refresh_threads() renews it)
IDs live in telegram_config.json -> "meta".

Rules (project CLAUDE.md): publishing runs only when an owner taps Post now on that exact piece in Telegram.
Ads are read-only here: nothing in this file creates ads or spends money.

CLI (read-only checks):  python meta_api.py insights | threads | ads | refresh
"""
import io, json, os, subprocess, sys, time, urllib.error, urllib.parse, urllib.request, uuid
from pathlib import Path

HERE = Path(__file__).resolve().parent
CONFIG = HERE / "telegram_config.json"
G = "https://graph.facebook.com/v21.0"
T = "https://graph.threads.net/v1.0"


def ids():
    return json.loads(CONFIG.read_text(encoding="utf-8")).get("meta", {})


def _env(name):
    v = os.environ.get(name, "").strip()
    if not v and sys.platform == "win32":
        try:
            import winreg
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as k:
                v = winreg.QueryValueEx(k, name)[0].strip()
        except OSError:
            v = ""
    return v


def meta_token():
    return _env("DEALDOCK_META_TOKEN")


def threads_token():
    return _env("DEALDOCK_THREADS_TOKEN")


class MetaError(Exception):
    pass


def _req(url, params=None, method="GET", token="", files=None, timeout=120):
    params = dict(params or {})
    params["access_token"] = token
    if method == "GET":
        req = urllib.request.Request(url + "?" + urllib.parse.urlencode(params))
    elif files:
        b = uuid.uuid4().hex
        body = io.BytesIO()
        for k, v in params.items():
            body.write(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode())
        for k, (fname, data, ctype) in files.items():
            body.write(f'--{b}\r\nContent-Disposition: form-data; name="{k}"; filename="{fname}"\r\n'
                       f"Content-Type: {ctype}\r\n\r\n".encode())
            body.write(data)
            body.write(b"\r\n")
        body.write(f"--{b}--\r\n".encode())
        req = urllib.request.Request(url, data=body.getvalue(), method="POST",
                                     headers={"Content-Type": f"multipart/form-data; boundary={b}"})
    else:
        req = urllib.request.Request(url, data=urllib.parse.urlencode(params).encode(), method="POST")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        try:
            msg = json.loads(e.read().decode()).get("error", {}).get("message", str(e))
        except Exception:
            msg = str(e)
        raise MetaError(msg) from None


def gget(path, **p):
    return _req(f"{G}/{path}", p, token=meta_token())


def gpost(path, files=None, **p):
    return _req(f"{G}/{path}", p, "POST", meta_token(), files)


def tget(path, **p):
    return _req(f"{T}/{path}", p, token=threads_token())


def tpost(path, **p):
    return _req(f"{T}/{path}", p, "POST", threads_token())


# ---------- hosting: images go to the DealDock Page as UNPUBLISHED photos, Meta serves them by URL ----------
def _jpeg(path):
    from PIL import Image
    im = Image.open(path).convert("RGB")
    out = io.BytesIO()
    im.save(out, "JPEG", quality=92)
    return out.getvalue()


def host_image(path):
    """Upload a local image to the Page without publishing it; return a URL Instagram/Threads can fetch."""
    page = ids()["page_id"]
    ptoken = gget(page, fields="access_token")["access_token"]
    r = _req(f"{G}/{page}/photos", {"published": "false"}, "POST", ptoken,
             {"source": (Path(path).stem + ".jpg", _jpeg(path), "image/jpeg")})
    imgs = _req(f"{G}/{r['id']}", {"fields": "images"}, token=ptoken)["images"]
    return max(imgs, key=lambda i: i["width"])["source"]


# ---------- Instagram ----------
def _ig_wait(cid, tries=30):
    for _ in range(tries):
        s = gget(cid, fields="status_code").get("status_code")
        if s == "FINISHED":
            return
        if s in ("ERROR", "EXPIRED"):
            raise MetaError(f"Instagram could not process the media ({s})")
        time.sleep(3)
    raise MetaError("Instagram is still processing; try again in a minute")


def ig_publish(images, caption):
    """images: list of local paths (1 = single post, 2-10 = carousel). Returns the permalink."""
    ig = ids()["ig_user_id"]
    images = list(images)[:10]
    urls = [host_image(p) for p in images]
    if len(urls) == 1:
        cid = gpost(f"{ig}/media", image_url=urls[0], caption=caption)["id"]
    else:
        kids = [gpost(f"{ig}/media", image_url=u, is_carousel_item="true")["id"] for u in urls]
        for k in kids:
            _ig_wait(k)
        cid = gpost(f"{ig}/media", media_type="CAROUSEL", children=",".join(kids), caption=caption)["id"]
    _ig_wait(cid)
    mid = gpost(f"{ig}/media_publish", creation_id=cid)["id"]
    return gget(mid, fields="permalink").get("permalink", mid)


def ig_comment(media_permalink_or_id, text):
    """First comment on a just-published post (pass the media id)."""
    return gpost(f"{media_permalink_or_id}/comments", message=text)


# ---------- Threads ----------
def _t_wait(cid, tries=20):
    for _ in range(tries):
        s = tget(cid, fields="status").get("status")
        if s in ("FINISHED", None):
            return
        if s in ("ERROR", "EXPIRED"):
            raise MetaError(f"Threads could not process the media ({s})")
        time.sleep(3)


def threads_publish(text, images=()):
    """Text post, or text + 1 image, or carousel (2-20 images). Returns the permalink."""
    text = text[:500]
    images = list(images)[:20]
    if not images:
        cid = tpost("me/threads", media_type="TEXT", text=text)["id"]
    elif len(images) == 1:
        cid = tpost("me/threads", media_type="IMAGE", image_url=host_image(images[0]), text=text)["id"]
    else:
        kids = [tpost("me/threads", media_type="IMAGE", image_url=host_image(p), is_carousel_item="true")["id"]
                for p in images]
        for k in kids:
            _t_wait(k)
        cid = tpost("me/threads", media_type="CAROUSEL", children=",".join(kids), text=text)["id"]
    _t_wait(cid)
    pid = tpost("me/threads_publish", creation_id=cid)["id"]
    return tget(pid, fields="permalink").get("permalink", pid)


def refresh_threads():
    """Renew the Threads token (valid ~60 days; works once it is at least 24 h old). Saves it to the user env var."""
    r = _req("https://graph.threads.net/refresh_access_token", {"grant_type": "th_refresh_token"},
             token=threads_token())
    new = r["access_token"]
    os.environ["DEALDOCK_THREADS_TOKEN"] = new
    if sys.platform == "win32":
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment", 0, winreg.KEY_SET_VALUE) as k:
            winreg.SetValueEx(k, "DEALDOCK_THREADS_TOKEN", 0, winreg.REG_SZ, new)
    return int(r.get("expires_in", 0)) // 86400


# ---------- insights (read-only) ----------
def ig_summary(days=7):
    ig = ids()["ig_user_id"]
    acc = gget(ig, fields="username,followers_count,media_count")
    since = int(time.time()) - days * 86400
    tot = {}
    for m in ("reach", "views", "profile_views", "accounts_engaged", "total_interactions", "follows_and_unfollows"):
        try:
            d = gget(f"{ig}/insights", metric=m, metric_type="total_value", period="day",
                     since=since, until=int(time.time()))["data"]
            tot[m] = d[0]["total_value"]["value"] if d else 0
        except MetaError:
            pass
    posts = []
    for p in gget(f"{ig}/media", fields="id,caption,media_type,media_product_type,timestamp,like_count,"
                                      "comments_count,permalink", limit=8)["data"]:
        row = {"date": p["timestamp"][:10], "type": p.get("media_product_type", p["media_type"]),
               "likes": p.get("like_count", 0), "comments": p.get("comments_count", 0),
               "link": p["permalink"], "caption": (p.get("caption") or "")[:60]}
        try:
            for x in gget(f"{p['id']}/insights", metric="reach,views,saved,shares,total_interactions")["data"]:
                row[x["name"]] = x["values"][0]["value"]
        except MetaError:
            pass
        posts.append(row)
    return {"account": acc, "days": days, "totals": tot, "posts": posts}


def threads_summary(days=7):
    me = tget("me", fields="username")
    since = int(time.time()) - days * 86400
    tot = {}
    try:
        for x in tget("me/threads_insights", metric="views,likes,replies,reposts,quotes,followers_count",
                      since=since, until=int(time.time()))["data"]:
            tot[x["name"]] = x.get("total_value", {}).get("value", sum(v["value"] for v in x.get("values", [])))
    except MetaError:
        pass
    posts = []
    for p in tget("me/threads", fields="id,text,timestamp,permalink", limit=5).get("data", []):
        row = {"date": p["timestamp"][:10], "text": (p.get("text") or "")[:60], "link": p.get("permalink")}
        try:
            for x in tget(f"{p['id']}/insights", metric="views,likes,replies,reposts")["data"]:
                row[x["name"]] = x["values"][0]["value"]
        except MetaError:
            pass
        posts.append(row)
    return {"account": me, "days": days, "totals": tot, "posts": posts}


def ads_summary(days=7):
    b = ids()["business_id"]
    accts = gget(f"{b}/owned_ad_accounts", fields="id,name,account_status,currency")["data"]
    accts += gget(f"{b}/client_ad_accounts", fields="id,name,account_status,currency").get("data", [])
    out = []
    for a in accts:
        try:
            ins = gget(f"{a['id']}/insights", date_preset=f"last_{days}d" if days in (7, 14, 28, 30, 90) else "last_7d",
                       fields="spend,impressions,reach,clicks,ctr,cpc")["data"]
        except MetaError as e:
            ins = [{"error": str(e)}]
        out.append({"account": a, "insights": ins[0] if ins else {}})
    return out


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "insights"
    fn = {"insights": ig_summary, "threads": threads_summary, "ads": ads_summary}.get(cmd)
    if cmd == "refresh":
        print("Threads token renewed, days left:", refresh_threads())
    elif fn:
        print(json.dumps(fn(), indent=1, ensure_ascii=False))
    else:
        print(__doc__)
