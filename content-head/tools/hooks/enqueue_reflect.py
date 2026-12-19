#!/usr/bin/env python
"""PreCompact + SessionEnd hook: queue this session for the day-end reflect job. Never blocks, never fails loudly."""
import json, os, sys

if os.environ.get("DEALDOCK_REFLECT") == "1":
    sys.exit(0)
try:
    data = json.loads(sys.stdin.read() or "{}")
except Exception:
    data = {}
try:
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
    import reflect
    event = data.get("hook_event_name", "")
    reason = "long session (compact)" if event == "PreCompact" else "session ended"
    extra = data.get("reason") or data.get("trigger")
    if extra:
        reason += f": {extra}"
    reflect.enqueue(data.get("session_id", ""), data.get("transcript_path", ""), reason)
except Exception:
    pass
sys.exit(0)
