#!/usr/bin/env python
"""SessionStart hook: inject the top pitfalls + yesterday's applied lessons (under 8000 chars)."""
import json, os, sqlite3, sys
from datetime import datetime, timedelta

if os.environ.get("DEALDOCK_REFLECT") == "1":
    sys.exit(0)

HERE = os.path.dirname(os.path.abspath(__file__))
TOOLS = os.path.join(HERE, "..")
ROOT = os.path.abspath(os.path.join(TOOLS, "..", ".."))
LIMIT = 7800


def main():
    out = []
    try:
        with open(os.path.join(ROOT, "content-head", "playbooks", "pitfalls.md"), encoding="utf-8") as f:
            lines = [l.rstrip() for l in f if l.strip()]
    except Exception:
        lines = []
    if lines:
        out.append("DealDock pitfalls (content-head/playbooks/pitfalls.md). Follow these:")
        out += lines
    try:
        c = sqlite3.connect(os.path.join(TOOLS, "desk.db"), timeout=2)
        since = (datetime.now() - timedelta(days=2)).strftime("%Y-%m-%d")
        rows = c.execute("SELECT ts,tag,text FROM reflect_lessons WHERE status='applied' AND ts>=? ORDER BY id DESC LIMIT 15",
                         (since,)).fetchall()
        pend = c.execute("SELECT COUNT(*) FROM reflect_lessons WHERE status='proposed'").fetchone()[0]
        if rows:
            out.append("")
            out.append("Lessons applied in the last 2 days:")
            out += [f"- [{t}] {x}" for _ts, t, x in rows]
        if pend:
            out.append(f"\n({pend} lesson proposal(s) wait for an Apply/Reject: python content-head/tools/reflect.py list)")
        c.close()
    except Exception:
        pass
    text = "\n".join(out)
    if len(text) > LIMIT:
        # keep the head (seeded, most important) and the tail (newest)
        text = text[: LIMIT // 2] + "\n...\n" + text[-(LIMIT // 2 - 10):]
    if not text:
        return
    print(json.dumps({"hookSpecificOutput": {"hookEventName": "SessionStart", "additionalContext": text}},
                     ensure_ascii=False))


try:
    main()
except Exception:
    pass
sys.exit(0)
