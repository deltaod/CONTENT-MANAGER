"""Set up the DealDock desk's topic layout in the Telegram group. History is never lost: topics are only renamed
or created, never closed or deleted.

  python content-head/tools/setup_topics.py            # dry run (default): prints what it would do, changes nothing
  python content-head/tools/setup_topics.py --apply    # renames the old topics, creates the new ones, updates telegram_config.json

Needs the bot to be an admin of the group with the "Manage topics" right. If it isn't, this prints what an owner must
switch on and stops. Token: env var DEALDOCK_TG_BOT_TOKEN (never printed).

Layout (key -> topic name):
  planner 3 (was Ideas) | control 6 (was Inbox) | ig_review 2 (was Review) | video 7 (was Reels) | research 5 | reports 4 | chat 55
  new: threads_review, x_review, linkedin_review
Old names keep working as aliases (review, ideas, inbox, reels): the "aliases" map in telegram_config.json.
"""
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
CONFIG = HERE / "telegram_config.json"
TOKEN = os.environ.get("DEALDOCK_TG_BOT_TOKEN", "").strip()

# key -> (name, old config key that already holds the thread id, or None to create it)
LAYOUT = [
    ("ig_review", "📸 IG Review", "review"),
    ("planner", "🗓 Planner", "ideas"),
    ("control", "🎛 Control", "inbox"),
    ("video", "🎬 Video", "reels"),
    ("research", "🔎 Research", "research"),
    ("reports", "📊 Reports", "reports"),
    ("chat", "💬 Chat", "chat"),
    ("threads_review", "🧵 Threads Review", None),
    ("x_review", "𝕏 X Review", None),
    ("linkedin_review", "💼 LinkedIn Review", None),
]
ALIASES = {"review": "ig_review", "ideas": "planner", "inbox": "control", "reels": "video"}


def api(method, data=None):
    req = urllib.request.Request(f"https://api.telegram.org/bot{TOKEN}/{method}",
                                 data=json.dumps(data or {}).encode(), headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        try:
            return json.loads(e.read().decode("utf-8", "replace"))
        except ValueError:
            return {"ok": False, "description": f"HTTP {e.code}"}


def can_manage_topics(group):
    """(True/False/None, explanation). None = couldn't check."""
    me = api("getMe")
    if not me.get("ok"):
        return None, "getMe failed: " + str(me.get("description"))
    m = api("getChatMember", {"chat_id": group, "user_id": me["result"]["id"]})
    if not m.get("ok"):
        return None, "getChatMember failed: " + str(m.get("description"))
    r = m["result"]
    if r.get("status") == "creator":
        return True, "bot is the group creator"
    if r.get("status") != "administrator":
        return False, f"bot is '{r.get('status')}', not an admin"
    if r.get("can_manage_topics"):
        return True, "bot is an admin with Manage topics"
    return False, "bot is an admin but 'Manage topics' is off"


def plan(cfg):
    steps = []
    topics = cfg.get("topics", {})
    for key, name, old in LAYOUT:
        entry = topics.get(key) or (topics.get(old) if old else None)
        if entry:
            steps.append(("rename", key, name, entry["thread"], entry["chat"]))
        else:
            steps.append(("create", key, name, None, cfg["group"]))
    return steps


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    apply = "--apply" in sys.argv
    cfg = json.loads(CONFIG.read_text(encoding="utf-8"))
    group = cfg["group"]
    steps = plan(cfg)
    print(("APPLY" if apply else "DRY RUN") + f" - group {group}")
    for kind, key, name, thread, _ in steps:
        print(f"  {kind:6} {key:16} -> {name}" + (f"   (thread {thread})" if thread else ""))
    print("  aliases:", ALIASES)
    if not TOKEN:
        print("No DEALDOCK_TG_BOT_TOKEN in this shell, so permissions are not checked.")
        if apply:
            sys.exit("Cannot apply without the token.")
        return 0
    ok, why = can_manage_topics(group)
    print("Permission check:", why)
    if ok is not True:
        print("\nAn owner must do this in Telegram: open the group -> Manage group -> Administrators -> the DealDock bot ->"
              " switch on 'Manage topics' (the bot must be an admin first). Then run this script again.")
        return 2 if ok is False else 3
    if not apply:
        print("\nDry run is clean. Run with --apply to do it.")
        return 0
    out = dict(cfg)
    topics = dict(cfg.get("topics", {}))
    for kind, key, name, thread, chat in steps:
        if kind == "rename":
            r = api("editForumTopic", {"chat_id": chat, "message_thread_id": thread, "name": name})
            if not r.get("ok") and "TOPIC_NOT_MODIFIED" not in str(r.get("description")):
                print(f"  rename {key} FAILED: {r.get('description')}")
                continue
            print(f"  renamed thread {thread} -> {name}")
            topics[key] = {"chat": chat, "thread": thread}
        else:
            r = api("createForumTopic", {"chat_id": chat, "name": name})
            if not r.get("ok"):
                print(f"  create {key} FAILED: {r.get('description')}")
                continue
            tid = r["result"]["message_thread_id"]
            print(f"  created {name} -> thread {tid}")
            topics[key] = {"chat": chat, "thread": tid}
    # The old keys (review, ideas, inbox, reels) stay in the file next to the new ones: they point at the same thread ids,
    # so a bot that is rolled back to the pre-8-Dec code keeps working. The alias map makes the old names resolve.
    for old, new in ALIASES.items():
        if new in topics and old not in topics:
            topics[old] = dict(topics[new])
    out["topics"] = topics
    out["aliases"] = {**cfg.get("aliases", {}), **ALIASES}
    tmp = CONFIG.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(out, indent=2, ensure_ascii=False), encoding="utf-8")
    tmp.replace(CONFIG)
    print("telegram_config.json updated:", {k: v["thread"] for k, v in topics.items()})
    return 0


if __name__ == "__main__":
    sys.exit(main())
