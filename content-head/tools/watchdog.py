"""Watchdog for the DealDock Telegram bot: run it every few minutes (Task Scheduler, see register_tasks.ps1).
The bot writes heartbeat.json every minute. If it is more than 5 minutes old, this posts one plain message in the Control
topic (no Claude, no bot code, just Telegram's sendMessage). It sends "back up" once when the heartbeat returns.

  python content-head/tools/watchdog.py            # check now, alert if needed
  python content-head/tools/watchdog.py --dry-run  # print what it would do, send nothing

Token: env var DEALDOCK_TG_BOT_TOKEN (never printed). State: watchdog_state.json next to this file.
A stale heartbeat also happens when the PC was asleep or offline; the message says so.
"""
import datetime
import json
import os
import sys
import time
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
HEARTBEAT = HERE / "heartbeat.json"
CONFIG = HERE / "telegram_config.json"
STATE = HERE / "watchdog_state.json"
STALE_SECONDS = 5 * 60
REPEAT_SECONDS = 30 * 60   # while the bot stays down, remind at most this often
ALIASES = {"review": "ig_review", "ideas": "planner", "inbox": "control", "reels": "video"}


def control_target(cfg):
    topics, al = cfg.get("topics", {}), {**ALIASES, **cfg.get("aliases", {})}
    for key in ("control", "inbox", "reports"):
        t = topics.get(key) or next((topics[a] for a, k in al.items() if k == key and a in topics), None)
        if t:
            return t["chat"], t["thread"]
    return cfg.get("group") or (cfg.get("owners") or [None])[0], None


def send(chat, thread, text, token):
    data = {"chat_id": chat, "text": text}
    if thread:
        data["message_thread_id"] = thread
    req = urllib.request.Request(f"https://api.telegram.org/bot{token}/sendMessage", data=json.dumps(data).encode(),
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r).get("ok", False)


def decide(now, hb_ts, state):
    """Pure decision: returns (action, new_state) with action in None / 'down' / 'up'."""
    state = dict(state)
    age = None if hb_ts is None else now - hb_ts
    if age is None or age > STALE_SECONDS:
        if not state.get("down_since"):
            state["down_since"] = now
            state["last_alert"] = now
            return "down", state
        if now - state.get("last_alert", 0) >= REPEAT_SECONDS:
            state["last_alert"] = now
            return "down", state
        return None, state
    if state.get("down_since"):
        state.pop("down_since", None)
        state.pop("last_alert", None)
        return "up", state
    return None, state


def main():
    dry = "--dry-run" in sys.argv
    sys.stdout.reconfigure(encoding="utf-8")
    cfg = json.loads(CONFIG.read_text(encoding="utf-8"))
    try:
        hb = json.loads(HEARTBEAT.read_text(encoding="utf-8"))
        ts = float(hb["ts"])
    except (OSError, ValueError, KeyError):
        hb, ts = {}, None
    state = {}
    try:
        state = json.loads(STATE.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        pass
    now = time.time()
    action, state = decide(now, ts, state)
    age = "no heartbeat file" if ts is None else f"heartbeat is {int((now - ts) // 60)} min old"
    print(f"{datetime.datetime.now():%H:%M} {age}; action: {action or 'none'}")
    if action:
        text = (f"DealDock bot looks down: {age}. Nothing posts, no chats are answered and no scheduled jobs run until it is "
                "back. If the PC was asleep or offline this is expected. Otherwise restart it: double-click restart_bot.vbs in "
                "content-head/tools, or send /restart once it answers.") if action == "down" else \
               "DealDock bot is back up (heartbeat is fresh again)."
        chat, thread = control_target(cfg)
        token = os.environ.get("DEALDOCK_TG_BOT_TOKEN", "").strip()
        if dry:
            print("DRY RUN, would send to", chat, thread, ":", text)
            return
        if not token:
            print("No DEALDOCK_TG_BOT_TOKEN in this environment; can't alert.")
            return
        try:
            send(chat, thread, text, token)
        except Exception as e:   # no network: try again at the next run
            print("send failed:", type(e).__name__)
            return
    if not dry:
        STATE.write_text(json.dumps(state), encoding="utf-8")


if __name__ == "__main__":
    main()
