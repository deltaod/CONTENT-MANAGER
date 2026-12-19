"""Read-only probe: which official Meta research endpoints work with our tokens.

Tests Instagram Business Discovery, Instagram Hashtag Search and Threads keyword
search. Only GET requests; never posts. Tokens come from env vars, never printed.
Usage: python content-head/tools/meta_research_probe.py [ig_username] [hashtag] [threads_query]
"""
import json
import os
import sys
import urllib.parse
import urllib.request

IG_USER = "17841419200957237"
V = "v21.0"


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
        with urllib.request.urlopen(full, timeout=30) as r:
            return True, json.loads(r.read())
    except urllib.error.HTTPError as e:
        try:
            msg = json.loads(e.read()).get("error", {}).get("message", "")
        except Exception:
            msg = str(e)
        return False, msg
    except Exception as e:  # network etc.
        return False, str(e)


def main():
    user = sys.argv[1] if len(sys.argv) > 1 else "hubspot"
    tag = sys.argv[2] if len(sys.argv) > 2 else "creatoreconomy"
    q = sys.argv[3] if len(sys.argv) > 3 else "brand deal"
    meta, threads = env("DEALDOCK_META_TOKEN"), env("DEALDOCK_THREADS_TOKEN")

    fields = (f"business_discovery.username({user})"
              "{followers_count,media_count,media.limit(3)"
              "{like_count,comments_count,timestamp,media_type,permalink}}")
    ok, r = get(f"https://graph.facebook.com/{V}/{IG_USER}", {"fields": fields, "access_token": meta})
    print("IG business discovery:", "OK" if ok else "FAIL", "" if ok else r)
    if ok:
        bd = r["business_discovery"]
        print("  followers", bd.get("followers_count"))
        for m in bd.get("media", {}).get("data", []):
            print("  ", m.get("media_type"), "likes", m.get("like_count"), "comments", m.get("comments_count"), m.get("permalink"))

    ok, r = get(f"https://graph.facebook.com/{V}/ig_hashtag_search", {"user_id": IG_USER, "q": tag, "access_token": meta})
    print("IG hashtag search:", "OK" if ok else "FAIL", "" if ok else r)
    if ok and r.get("data"):
        hid = r["data"][0]["id"]
        ok2, t = get(f"https://graph.facebook.com/{V}/{hid}/top_media",
                     {"user_id": IG_USER, "fields": "like_count,comments_count,permalink,media_type", "limit": 3, "access_token": meta})
        print("  top_media:", "OK" if ok2 else "FAIL", "" if ok2 else t)
        if ok2:
            for m in t.get("data", []):
                print("  ", m.get("media_type"), "likes", m.get("like_count"), "comments", m.get("comments_count"), m.get("permalink"))

    ok, r = get("https://graph.threads.net/v1.0/keyword_search",
                {"q": q, "search_type": "TOP", "fields": "text,permalink,username,timestamp", "access_token": threads})
    print("Threads keyword search:", "OK" if ok else "FAIL", "" if ok else r)
    if ok:
        data = r.get("data", [])
        print("  results", len(data))
        for m in data[:3]:
            print("  ", m.get("username"), m.get("permalink"))


if __name__ == "__main__":
    main()
