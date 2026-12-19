#!/usr/bin/env python
"""DealDock self-learning: queue sessions, then extract general lessons once a day.

  enqueue(session_id, transcript_path, reason, topic=None)   # python API, <100 ms, used by hooks
  python reflect.py run [--dry-run] [--fake-response FILE] [--max-chars N]
  python reflect.py list                 # proposals and their status
  python reflect.py apply <id>           # apply a pending proposal (brand_rule / CLAUDE.md change)
  python reflect.py reject <id>

Rules (see brands/dealdock/plan/BUILD-TRACKER.md, Phase 3):
  - pitfall / edge_case / tool_fix  -> auto-appended to content-head/playbooks/pitfalls.md (cap ~150 lines)
  - preference                      -> desk_db.py decide + a memory file + a MEMORY.md index line
  - brand_rule, or anything that would change CLAUDE.md -> proposal JSON only, never auto-applied
  - the reflect run sets DEALDOCK_REFLECT=1 so the hooks do nothing (no loops)
  - secrets, tokens and e-mail addresses are stripped before and after the model call
Own tables only: reflect_queue, reflect_lessons (CREATE TABLE IF NOT EXISTS in desk.db).
"""
import json, os, re, sqlite3, subprocess, sys, time, hashlib
from datetime import datetime, timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DB = os.path.join(HERE, "desk.db")
B = os.path.join(ROOT, "brands", "dealdock")
PITFALLS = os.path.join(ROOT, "content-head", "playbooks", "pitfalls.md")
CLAUDE_MD = os.path.join(ROOT, "CLAUDE.md")
PROPOSALS = os.path.join(B, "notes", "lessons", "proposals")
PREFS_FILE = os.path.join(B, "strategy", "rejected-and-preferences.md")
# Where Claude Code keeps this project's memory notes. Set DEALDOCK_MEMORY_DIR to the real folder on the PC that runs the reflect job.
MEMORY_DIR = os.environ.get("DEALDOCK_MEMORY_DIR") or os.path.join(ROOT, ".claude", "memory")
TAGS = ("pitfall", "edge_case", "tool_fix", "preference", "brand_rule")
PITFALL_CAP = 150

SCHEMA = """
CREATE TABLE IF NOT EXISTS reflect_queue(id INTEGER PRIMARY KEY, ts TEXT, session_id TEXT,
  transcript_path TEXT, reason TEXT, topic TEXT, status TEXT DEFAULT 'queued', processed TEXT);
CREATE TABLE IF NOT EXISTS reflect_lessons(id INTEGER PRIMARY KEY, ts TEXT, tag TEXT, text TEXT,
  status TEXT, target TEXT, proposal_id TEXT);
"""


def _con():
    c = sqlite3.connect(DB, timeout=3)
    c.executescript(SCHEMA)
    return c


def enqueue(session_id, transcript_path, reason, topic=None):
    """Fast path for hooks. One queued row per session: later calls update it."""
    c = sqlite3.connect(DB, timeout=2)
    try:
        c.executescript(SCHEMA)
        now = datetime.now().isoformat(timespec="seconds")
        row = c.execute("SELECT id FROM reflect_queue WHERE session_id=? AND status='queued'",
                        (session_id or "",)).fetchone()
        if row:
            c.execute("UPDATE reflect_queue SET ts=?, transcript_path=?, reason=?, topic=COALESCE(?,topic) WHERE id=?",
                      (now, transcript_path or "", reason or "", topic, row[0]))
        else:
            c.execute("INSERT INTO reflect_queue(ts,session_id,transcript_path,reason,topic) VALUES(?,?,?,?,?)",
                      (now, session_id or "", transcript_path or "", reason or "", topic))
        c.commit()
    finally:
        c.close()


# ---------- secret stripping ----------
_SECRET_PATTERNS = [
    (re.compile(r"\b\d{8,12}:[A-Za-z0-9_-]{30,}\b"), "[telegram-token]"),
    (re.compile(r"\bBearer\s+[A-Za-z0-9._~+/=-]{12,}", re.I), "Bearer [redacted]"),
    (re.compile(r"\b(EAA[A-Za-z0-9]{20,}|THAA[A-Za-z0-9]{20,}|IGAA[A-Za-z0-9]{20,}|sk-[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|AIza[A-Za-z0-9_-]{20,}|xox[abp]-[A-Za-z0-9-]{10,})"), "[token]"),
    (re.compile(r"(?i)\b([A-Z0-9_]*(?:TOKEN|SECRET|PASSWORD|API_?KEY)[A-Z0-9_]*)\s*[=:]\s*\S+"), r"\1=[redacted]"),
    (re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}"), "[email]"),
    (re.compile(r"\b(?=[A-Za-z0-9_-]*\d)(?=[A-Za-z0-9_-]*[A-Za-z])[A-Za-z0-9_-]{32,}\b"), "[token]"),
]


def scrub(s):
    for rx, rep in _SECRET_PATTERNS:
        s = rx.sub(rep, s)
    return s


# ---------- reading inputs ----------
def _transcript_text(path, limit):
    """Pull user/assistant text out of a Claude Code .jsonl transcript (tail-biased)."""
    if not path or not os.path.exists(path):
        return ""
    out = []
    try:
        with open(path, "r", encoding="utf-8", errors="replace") as f:
            for line in f:
                try:
                    o = json.loads(line)
                except Exception:
                    continue
                role = o.get("type") or (o.get("message") or {}).get("role")
                if role not in ("user", "assistant"):
                    continue
                msg = o.get("message", o)
                content = msg.get("content") if isinstance(msg, dict) else None
                text = ""
                if isinstance(content, str):
                    text = content
                elif isinstance(content, list):
                    parts = []
                    for p in content:
                        if isinstance(p, dict) and p.get("type") == "text":
                            parts.append(p.get("text", ""))
                    text = "\n".join(parts)
                text = text.strip()
                if text:
                    out.append(f"[{role}] {text[:1500]}")
    except Exception as e:
        return f"(could not read transcript: {e})"
    s = "\n".join(out)
    return s[-limit:]


def _today_desk(c, day):
    msgs = []
    try:
        for ts, who, role, text, topic in c.execute(
                "SELECT ts,who,role,text,topic FROM messages WHERE ts LIKE ? ORDER BY id", (day + "%",)):
            msgs.append(f"[{topic or '-'}] {who or role}: {(text or '')[:300]}")
    except Exception:
        pass
    decs = []
    try:
        for ts, who, text in c.execute("SELECT ts,who,text FROM decisions WHERE ts LIKE ?", (day + "%",)):
            decs.append(f"{who}: {text}")
    except Exception:
        pass
    return "\n".join(msgs)[-9000:], "\n".join(decs)


def _read(p, n=None):
    try:
        with open(p, "r", encoding="utf-8", errors="replace") as f:
            s = f.read()
        return s[:n] if n else s
    except Exception:
        return ""


def _existing_knowledge():
    """Lines of everything a lesson could already be in."""
    parts = [("CLAUDE.md", _read(CLAUDE_MD)), ("pitfalls.md", _read(PITFALLS))]
    if os.path.isdir(MEMORY_DIR):
        for fn in sorted(os.listdir(MEMORY_DIR)):
            if fn.endswith(".md"):
                parts.append((fn, _read(os.path.join(MEMORY_DIR, fn))))
    return parts


_WORD = re.compile(r"[a-z0-9]{3,}")


def _words(s):
    return set(_WORD.findall(s.lower()))


def is_duplicate(lesson, knowledge, thresh=0.55):
    lw = _words(lesson)
    if len(lw) < 4:
        return True
    for _name, text in knowledge:
        for line in re.split(r"\n+", text):
            w = _words(line)
            if len(w) < 4:
                continue
            inter = len(lw & w)
            # containment of the lesson in an existing line, or high Jaccard
            if inter / len(lw) >= 0.8 or inter / len(lw | w) >= thresh:
                return True
    return False


# ---------- model call ----------
def _claude_cmd():
    """Same lookup as the bot: config path, else the newest desktop-app copy (it moves on updates), else PATH."""
    import glob
    import shutil
    c = ""
    try:
        with open(os.path.join(HERE, "telegram_config.json"), encoding="utf-8") as f:
            c = json.load(f).get("claude_cmd") or ""
    except Exception:
        pass
    if c and os.path.exists(c):
        return c
    found = sorted(glob.glob(os.path.join(os.environ.get("APPDATA", ""), "Claude", "claude-code", "*", "*", "claude.exe")),
                   key=os.path.getmtime, reverse=True)
    if found:
        return found[0]
    return shutil.which("claude") or os.path.join(os.path.expanduser("~"), ".local", "bin", "claude.exe")


PROMPT = """You are the DealDock content desk's end-of-day reflection step. Read the material below (queued Claude sessions and today's team chat/decisions) and extract LESSONS.

Return ONLY a JSON array (no prose, no code fence). Each item: {"tag": one of pitfall|edge_case|tool_fix|preference|brand_rule, "lesson": "one self-contained sentence, imperative, general", "claude_md": true|false}

Keep a lesson ONLY if all are true:
- general: it will matter again on another piece or day (not one piece's details, not one-off facts, not news)
- non-obvious: a mistake that was made, a surprising behaviour of a tool/API, a fix that worked, or a stated team preference
- not already covered by the EXISTING NOTES below (if close, drop it)
- contains no token, key, password, e-mail, phone number or personal data
Tags: pitfall = a trap to avoid; edge_case = unusual case and the right handling; tool_fix = a tool/script/API problem and its fix; preference = how the team wants things done (say who and when if the material says); brand_rule = a change to brand claims, voice, pillars or offer.
Set claude_md=true only if the lesson belongs in the project's CLAUDE.md rules (rare).
Return [] if nothing qualifies. At most 8 items. Do not use any tools.

=== EXISTING NOTES (do not repeat) ===
{existing}

=== TODAY'S DECISIONS ===
{decisions}

=== TODAY'S DESK MESSAGES ===
{desk}

=== QUEUED SESSIONS ===
{sessions}
"""


def _call_claude(prompt):
    env = dict(os.environ)
    env["DEALDOCK_REFLECT"] = "1"
    cmd = [_claude_cmd(), "-p", "--model", "sonnet"]
    r = subprocess.run(cmd, input=prompt, capture_output=True, text=True, encoding="utf-8",
                       errors="replace", env=env, cwd=ROOT, timeout=900)
    if r.returncode != 0:
        raise RuntimeError(f"claude exited {r.returncode}: {(r.stderr or r.stdout)[:300]}")
    return r.stdout


def _parse(text):
    i, j = text.find("["), text.rfind("]")
    if i < 0 or j < i:
        return []
    try:
        arr = json.loads(text[i:j + 1])
    except Exception:
        return []
    out = []
    for o in arr if isinstance(arr, list) else []:
        if not isinstance(o, dict):
            continue
        tag = str(o.get("tag", "")).strip().lower()
        les = scrub(str(o.get("lesson", "")).strip().replace("\n", " "))
        if tag in TAGS and 12 <= len(les) <= 500:
            out.append({"tag": tag, "lesson": les, "claude_md": bool(o.get("claude_md"))})
    return out


# ---------- applying ----------
def _append_pitfall(tag, lesson, day):
    os.makedirs(os.path.dirname(PITFALLS), exist_ok=True)
    text = _read(PITFALLS) or "# DealDock pitfalls\n\n## Learned (auto, newest last)\n"
    if "## Learned" not in text:
        text = text.rstrip() + "\n\n## Learned (auto, newest last)\n"
    text = text.rstrip("\n") + f"\n- {day} [{tag}] {lesson}\n"
    lines = text.split("\n")
    # cap: drop oldest auto-learned lines first
    idx = next(i for i, l in enumerate(lines) if l.startswith("## Learned"))
    while len(lines) > PITFALL_CAP and idx + 1 < len(lines):
        k = next((i for i in range(idx + 1, len(lines)) if lines[i].startswith("- ")), None)
        if k is None:
            break
        del lines[k]
    with open(PITFALLS, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines))


def _slug(s):
    s = re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
    return s[:40].strip("-") or "pref"


def _save_preference(lesson, day):
    # 1) desk decision
    try:
        subprocess.run([sys.executable, os.path.join(HERE, "desk_db.py"), "decide", lesson],
                       capture_output=True, text=True, timeout=30, cwd=ROOT)
    except Exception:
        pass
    # 2) memory file + index line
    os.makedirs(MEMORY_DIR, exist_ok=True)
    name = "dealdock-pref-" + _slug(lesson)
    path = os.path.join(MEMORY_DIR, name + ".md")
    desc = lesson[:110].replace('"', "'")
    body = (f'---\nname: {name}\ndescription: "{desc}"\nmetadata:\n  node_type: memory\n  type: feedback\n'
            f'  modified: {day}\n---\n\n{lesson}\n\n**Why:** learned by the day-end reflection job on {day}.\n'
            f'**How to apply:** treat as a team preference unless a newer dated rule disagrees.\n')
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(body)
    idx = os.path.join(MEMORY_DIR, "MEMORY.md")
    cur = _read(idx)
    if name not in cur and len(cur.split("\n")) < 195:
        with open(idx, "a", encoding="utf-8", newline="\n") as f:
            if cur and not cur.endswith("\n"):
                f.write("\n")
            f.write(f"- [{lesson[:50].rstrip()}]({name}.md) - {lesson[:110]}\n")
    return path


def _new_proposal(tag, lesson, claude_md, day):
    os.makedirs(PROPOSALS, exist_ok=True)
    pid = day.replace("-", "") + "-" + hashlib.sha1(lesson.encode()).hexdigest()[:6]
    target = "claude_md" if claude_md else "brand_rules"
    rec = {"id": pid, "ts": datetime.now().isoformat(timespec="seconds"), "tag": tag, "lesson": lesson,
           "target": target, "status": "pending"}
    with open(os.path.join(PROPOSALS, pid + ".json"), "w", encoding="utf-8") as f:
        json.dump(rec, f, indent=2, ensure_ascii=False)
    return rec


def _process(lessons, c, dry):
    day = datetime.now().strftime("%Y-%m-%d")
    knowledge = _existing_knowledge()
    summary = []
    for l in lessons:
        if is_duplicate(l["lesson"], knowledge):
            summary.append(("dup-skipped", l))
            continue
        tag = l["tag"]
        if tag == "brand_rule" or l["claude_md"]:
            if dry:
                summary.append(("would-propose", l))
                continue
            rec = _new_proposal(tag, l["lesson"], l["claude_md"], day)
            c.execute("INSERT INTO reflect_lessons(ts,tag,text,status,target,proposal_id) VALUES(?,?,?,?,?,?)",
                      (datetime.now().isoformat(timespec="seconds"), tag, l["lesson"], "proposed", rec["target"], rec["id"]))
            summary.append(("proposed " + rec["id"], l))
        elif tag == "preference":
            if dry:
                summary.append(("would-save-preference", l))
                continue
            _save_preference(l["lesson"], day)
            c.execute("INSERT INTO reflect_lessons(ts,tag,text,status,target) VALUES(?,?,?,?,?)",
                      (datetime.now().isoformat(timespec="seconds"), tag, l["lesson"], "applied", "memory+decision"))
            summary.append(("preference saved", l))
        else:
            if dry:
                summary.append(("would-append-pitfalls", l))
                continue
            _append_pitfall(tag, l["lesson"], day)
            c.execute("INSERT INTO reflect_lessons(ts,tag,text,status,target) VALUES(?,?,?,?,?)",
                      (datetime.now().isoformat(timespec="seconds"), tag, l["lesson"], "applied", "pitfalls.md"))
            summary.append(("appended to pitfalls.md", l))
        knowledge.append(("new", l["lesson"]))
    return summary


def cmd_run(args):
    dry = "--dry-run" in args
    fake = None
    maxc = 45000
    if "--fake-response" in args:
        fake = args[args.index("--fake-response") + 1]
    if "--max-chars" in args:
        maxc = int(args[args.index("--max-chars") + 1])
    c = _con()
    day = datetime.now().strftime("%Y-%m-%d")
    items = c.execute("SELECT id,session_id,transcript_path,reason,topic FROM reflect_queue WHERE status='queued' ORDER BY id").fetchall()
    sessions = []
    per = max(3000, maxc // max(1, len(items)))
    for (qid, sid, tp, reason, topic) in items:
        t = _transcript_text(tp, per)
        if len(t) < 400:  # too short to learn from
            continue
        sessions.append(f"--- session {sid[:8]} ({reason}, topic={topic or '-'}) ---\n{t}")
    desk, decs = _today_desk(c, day)
    if not sessions and not desk and not decs:
        print("Nothing to reflect on today (empty queue, no desk messages).")
        return 0
    existing = "\n".join(f"[{n}] " + " ".join(t.split())[:1800] for n, t in _existing_knowledge())
    # str.replace, not .format: the prompt holds literal JSON braces
    prompt = (PROMPT.replace("{existing}", existing[:14000]).replace("{decisions}", decs or "(none)")
              .replace("{desk}", desk or "(none)").replace("{sessions}", "\n\n".join(sessions)[:maxc] or "(none)"))
    prompt = scrub(prompt)
    if fake:
        raw = _read(fake)
    else:
        raw = _call_claude(prompt)
    lessons = _parse(raw)
    summary = _process(lessons, c, dry)
    if not dry:
        now = datetime.now().isoformat(timespec="seconds")
        for (qid, *_rest) in items:
            c.execute("UPDATE reflect_queue SET status='done', processed=? WHERE id=?", (now, qid))
        c.commit()
    print(f"{'DRY RUN: ' if dry else ''}{len(lessons)} candidate lesson(s) from {len(sessions)} session(s).")
    for what, l in summary:
        print(f"  [{l['tag']}] {what}: {l['lesson']}")
    return 0


# ---------- proposals ----------
def _load_prop(pid):
    p = os.path.join(PROPOSALS, pid + ".json")
    if not os.path.exists(p):
        print("No such proposal:", pid)
        return None, p
    with open(p, encoding="utf-8") as f:
        return json.load(f), p


def _save_prop(rec, p):
    with open(p, "w", encoding="utf-8") as f:
        json.dump(rec, f, indent=2, ensure_ascii=False)


def cmd_apply(pid):
    rec, p = _load_prop(pid)
    if not rec:
        return 1
    if rec["status"] != "pending":
        print("Already", rec["status"])
        return 0
    day = datetime.now().strftime("%Y-%m-%d")
    if rec["target"] == "claude_md":
        text = _read(CLAUDE_MD)
        open(CLAUDE_MD + ".bak-" + day, "w", encoding="utf-8", newline="\n").write(text)
        text = text.rstrip("\n") + f"\n- {rec['lesson']} (learned {day}, applied by the team)\n"
        open(CLAUDE_MD, "w", encoding="utf-8", newline="\n").write(text)
        where = "CLAUDE.md (end of Pitfalls)"
    else:
        text = _read(PREFS_FILE)
        open(PREFS_FILE + ".bak-" + day, "w", encoding="utf-8", newline="\n").write(text)
        text = text.rstrip("\n") + f"\n| {day} | Preference | {rec['lesson']} | learning loop, applied by the team |\n"
        open(PREFS_FILE, "w", encoding="utf-8", newline="\n").write(text)
        try:
            subprocess.run([sys.executable, os.path.join(HERE, "desk_db.py"), "decide", rec["lesson"]],
                           capture_output=True, text=True, timeout=30, cwd=ROOT)
        except Exception:
            pass
        where = "strategy/rejected-and-preferences.md"
    rec["status"] = "applied"
    rec["applied"] = datetime.now().isoformat(timespec="seconds")
    _save_prop(rec, p)
    c = _con()
    c.execute("UPDATE reflect_lessons SET status='applied' WHERE proposal_id=?", (pid,))
    c.commit()
    print(f"Applied {pid} to {where}.")
    return 0


def cmd_reject(pid):
    rec, p = _load_prop(pid)
    if not rec:
        return 1
    rec["status"] = "rejected"
    rec["rejected"] = datetime.now().isoformat(timespec="seconds")
    _save_prop(rec, p)
    c = _con()
    c.execute("UPDATE reflect_lessons SET status='rejected' WHERE proposal_id=?", (pid,))
    c.commit()
    print(f"Rejected {pid}.")
    return 0


def cmd_list():
    if not os.path.isdir(PROPOSALS):
        print("No proposals.")
        return 0
    for fn in sorted(os.listdir(PROPOSALS)):
        if fn.endswith(".json"):
            r = json.load(open(os.path.join(PROPOSALS, fn), encoding="utf-8"))
            print(f"{r['id']} [{r['status']}] ({r['target']}) {r['lesson']}")
    return 0


def main(a):
    if not a:
        print(__doc__)
        return 0
    cmd = a[0]
    if cmd == "run":
        return cmd_run(a[1:])
    if cmd == "apply" and len(a) > 1:
        return cmd_apply(a[1])
    if cmd == "reject" and len(a) > 1:
        return cmd_reject(a[1])
    if cmd == "list":
        return cmd_list()
    if cmd == "enqueue" and len(a) > 3:
        enqueue(a[1], a[2], a[3], a[4] if len(a) > 4 else None)
        print("queued")
        return 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
