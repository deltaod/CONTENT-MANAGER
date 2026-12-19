"""DealDock content desk memory: one SQLite file (desk.db) for messages, events, decisions and jobs.

Claude (and the bot) use it instead of long chat history:
  python content-head/tools/desk_db.py search "late payments reel"   # full-text search of past chat + events
  python content-head/tools/desk_db.py recent chat 15                # last messages in a topic
  python content-head/tools/desk_db.py decide "Jitu: reels use Orange Punch"   # save a decision
  python content-head/tools/desk_db.py decisions 20                  # recent decisions
  python content-head/tools/desk_db.py brief chat                    # the start-of-session brief
  python content-head/tools/desk_db.py jobs 10                       # recent Claude jobs
  python content-head/tools/desk_db.py schedule | approvals          # scheduler rows, recent Post-now approvals
"""
import datetime
import sqlite3
import sys
import threading
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DB = HERE / "desk.db"
_LOCK = threading.Lock()

SCHEMA = """
CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY, ts TEXT, chat INTEGER, thread INTEGER, topic TEXT,
  who TEXT, role TEXT, text TEXT);
CREATE VIRTUAL TABLE IF NOT EXISTS messages_fts USING fts5(text, who, topic, content='messages', content_rowid='id');
CREATE TRIGGER IF NOT EXISTS messages_ai AFTER INSERT ON messages BEGIN
  INSERT INTO messages_fts(rowid, text, who, topic) VALUES (new.id, new.text, new.who, new.topic); END;
CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY, ts TEXT, kind TEXT, piece TEXT, who TEXT, note TEXT);
CREATE TABLE IF NOT EXISTS decisions(id INTEGER PRIMARY KEY, ts TEXT, who TEXT, text TEXT);
CREATE TABLE IF NOT EXISTS jobs(id INTEGER PRIMARY KEY, title TEXT, model TEXT, status TEXT, queued TEXT,
  started TEXT, ended TEXT, tokens INTEGER, cost REAL, note TEXT);
CREATE TABLE IF NOT EXISTS approvals(id INTEGER PRIMARY KEY, piece TEXT, platform TEXT, content_hash TEXT,
  approved_by TEXT, ts TEXT, expires TEXT, status TEXT DEFAULT 'active');
CREATE INDEX IF NOT EXISTS approvals_piece ON approvals(piece, platform);
CREATE TABLE IF NOT EXISTS publish_attempts(id INTEGER PRIMARY KEY, piece TEXT, platform TEXT, content_hash TEXT,
  status TEXT, started TEXT, ended TEXT, remote_id TEXT, who TEXT, error TEXT);
CREATE UNIQUE INDEX IF NOT EXISTS publish_once ON publish_attempts(piece, platform, content_hash)
  WHERE status != 'abandoned';
CREATE TABLE IF NOT EXISTS sched_jobs(name TEXT PRIMARY KEY, status TEXT, attempts INTEGER DEFAULT 0, last_run TEXT,
  next_run TEXT, last_error TEXT);
"""
APPROVAL_HOURS = 72


def now():
    return datetime.datetime.now().isoformat(timespec="seconds")


_READY = set()


def con():
    c = sqlite3.connect(DB, timeout=10)
    if str(DB) not in _READY:   # create the tables once per database file
        c.executescript(SCHEMA)
        _READY.add(str(DB))
    return c


def q(sql, args=(), one=False):
    with _LOCK:
        c = con()
        try:
            rows = c.execute(sql, args).fetchall()
            c.commit()
            return (rows[0] if rows else None) if one else rows
        finally:
            c.close()   # sqlite3's "with" only commits; close so Windows doesn't keep desk.db locked


def ex(sql, args=()):
    with _LOCK:
        c = con()
        try:
            last = c.execute(sql, args).lastrowid
            c.commit()
            return last
        finally:
            c.close()


def add_message(chat, thread, topic, who, role, text):
    try:
        ex("INSERT INTO messages(ts,chat,thread,topic,who,role,text) VALUES(?,?,?,?,?,?,?)",
           (now(), chat, thread or 0, topic or "", who, role, (text or "")[:20000]))
    except Exception:
        pass


def add_event(kind, piece="", who="", note=""):
    try:
        ex("INSERT INTO events(ts,kind,piece,who,note) VALUES(?,?,?,?,?)", (now(), kind, piece, who, note[:2000]))
    except Exception:
        pass


def job_start(title, model):
    return ex("INSERT INTO jobs(title,model,status,queued,started) VALUES(?,?,?,?,?)",
              (title, model, "running", now(), now()))


def job_end(jid, status, tokens=0, cost=0.0, note=""):
    ex("UPDATE jobs SET status=?, ended=?, tokens=?, cost=?, note=? WHERE id=?",
       (status, now(), int(tokens or 0), float(cost or 0), note[:500], jid))


def search(text, n=15):
    words = " ".join(f'"{w}"' for w in text.replace('"', " ").split() if w)
    if not words:
        return []
    like = [f"%{w}%" for w in text.split()][:4]
    dec = q("SELECT ts, 'decision', who, text FROM decisions WHERE " + " AND ".join(["text LIKE ?"] * len(like)) +
            " ORDER BY id DESC LIMIT ?", (*like, n)) if like else []
    return dec + q("SELECT m.ts, m.topic, m.who, substr(m.text,1,400) FROM messages_fts f JOIN messages m ON m.id=f.rowid "
                   "WHERE messages_fts MATCH ? ORDER BY m.id DESC LIMIT ?", (words, n)) + \
        q("SELECT ts, 'event', who, kind || ' ' || piece || ' ' || note FROM events WHERE piece LIKE ? OR note LIKE ? "
          "ORDER BY id DESC LIMIT ?", (f"%{text}%", f"%{text}%", n))


def recent(topic=None, n=10, chat=None, thread=None):
    if chat is not None:
        rows = q("SELECT ts, who, role, text FROM messages WHERE chat=? AND thread=? ORDER BY id DESC LIMIT ?",
                 (chat, thread or 0, n))
    else:
        rows = q("SELECT ts, who, role, text FROM messages WHERE topic=? ORDER BY id DESC LIMIT ?", (topic, n))
    return rows[::-1]


def decisions(n=15):
    return q("SELECT ts, who, text FROM decisions ORDER BY id DESC LIMIT ?", (n,))


def brief(chat=None, thread=None, topic=None):
    """Short context for a fresh Claude session: decisions, last events, open state, last messages here."""
    out = ["[Desk memory brief - fresh session. Older history: python content-head/tools/desk_db.py search \"...\"]"]
    d = decisions(12)
    if d:
        out.append("Recent decisions:")
        out += [f"- {ts[:10]} {who}: {t[:300]}" for ts, who, t in d]
    ev = q("SELECT ts, kind, piece, who, note FROM events ORDER BY id DESC LIMIT 15")
    if ev:
        out.append("Recent desk events (newest first):")
        out += [f"- {ts[5:16]} {k} {p} ({w}) {n[:120]}".rstrip() for ts, k, p, w, n in ev]
    st = ROOT / "VIDEO" / "DealDock" / "_STATUS.md"
    if st.exists():
        out.append("Status file: VIDEO/DealDock/_STATUS.md (read it if the question is about what's pending).")
    msgs = recent(topic, 10, chat, thread) if (chat is not None or topic) else []
    if msgs:
        out.append("Last messages in this chat:")
        out += [f"- {who} ({role}): {t[:500]}" for ts, who, role, t in msgs]
    return "\n".join(out)


def jobs(n=10):
    return q("SELECT id, title, model, status, started, ended, tokens, note FROM jobs ORDER BY id DESC LIMIT ?", (n,))


# ---------- approvals and publish attempts (safer Post now) ----------
def approve(piece, platform, content_hash, who, hours=APPROVAL_HOURS):
    """One approval row per platform version of a piece. Older active rows for the same platform are revoked."""
    ex("UPDATE approvals SET status='revoked' WHERE piece=? AND platform=? AND status='active'", (piece, platform))
    exp = (datetime.datetime.now() + datetime.timedelta(hours=hours)).isoformat(timespec="seconds")
    return ex("INSERT INTO approvals(piece,platform,content_hash,approved_by,ts,expires,status) VALUES(?,?,?,?,?,?, 'active')",
              (piece, platform, content_hash, who, now(), exp))


def approval_state(piece, platform, content_hash):
    """('ok', row) | ('none', None) | ('changed', row) | ('expired', row) for the newest active approval."""
    r = q("SELECT id, content_hash, approved_by, ts, expires FROM approvals WHERE piece=? AND platform=? AND status='active' "
          "ORDER BY id DESC LIMIT 1", (piece, platform), one=True)
    if not r:
        return "none", None
    if r[1] != content_hash:
        return "changed", r
    if r[4] < now():
        return "expired", r
    return "ok", r


def approval_use(piece, platform):
    ex("UPDATE approvals SET status='used' WHERE piece=? AND platform=? AND status='active'", (piece, platform))


def attempt_find(piece, platform, content_hash):
    """The live (not abandoned) attempt for this exact content, as a dict, or None."""
    r = q("SELECT id, status, remote_id, started, error FROM publish_attempts WHERE piece=? AND platform=? AND "
          "content_hash=? AND status!='abandoned' ORDER BY id DESC LIMIT 1", (piece, platform, content_hash), one=True)
    return dict(zip(("id", "status", "remote_id", "started", "error"), r)) if r else None


def attempt_begin(piece, platform, content_hash, who=""):
    """Write the attempt row BEFORE the API call. Returns its id, or None when this content already has an attempt."""
    try:
        return ex("INSERT INTO publish_attempts(piece,platform,content_hash,status,started,who) VALUES(?,?,?,'started',?,?)",
                  (piece, platform, content_hash, now(), who))
    except sqlite3.IntegrityError:
        return None


def attempt_end(aid, status, remote_id="", error=""):
    ex("UPDATE publish_attempts SET status=?, ended=?, remote_id=?, error=? WHERE id=?",
       (status, now(), remote_id or "", (error or "")[:500], aid))


def attempt_abandon(piece, platform, content_hash):
    """Owner says 'it was not posted, let me retry': frees the slot for a new attempt."""
    ex("UPDATE publish_attempts SET status='abandoned' WHERE piece=? AND platform=? AND content_hash=? AND status!='done'",
       (piece, platform, content_hash))


# ---------- schedule jobs (in-bot scheduler) ----------
def sched_get(name):
    r = q("SELECT name, status, attempts, last_run, next_run, last_error FROM sched_jobs WHERE name=?", (name,), one=True)
    return dict(zip(("name", "status", "attempts", "last_run", "next_run", "last_error"), r)) if r else None


def sched_set(name, status=None, attempts=None, last_run=None, next_run=None, last_error=None):
    cur = sched_get(name) or {"name": name, "status": "idle", "attempts": 0, "last_run": "", "next_run": "", "last_error": ""}
    for k, v in (("status", status), ("attempts", attempts), ("last_run", last_run), ("next_run", next_run),
                 ("last_error", last_error)):
        if v is not None:
            cur[k] = v
    ex("INSERT OR REPLACE INTO sched_jobs(name,status,attempts,last_run,next_run,last_error) VALUES(?,?,?,?,?,?)",
       (name, cur["status"], cur["attempts"], cur["last_run"], cur["next_run"], (cur["last_error"] or "")[:300]))


def sched_all():
    return q("SELECT name, status, attempts, last_run, next_run, last_error FROM sched_jobs ORDER BY next_run")


def migrate_feedback():
    """One-off: copy telegram-feedback.csv rows into events (skips if events already has rows)."""
    import csv
    f = ROOT / "VIDEO" / "DealDock" / "_Content" / "telegram-feedback.csv"
    if not f.exists() or q("SELECT count(*) FROM events", one=True)[0]:
        return 0
    rows = list(csv.reader(f.open(encoding="utf-8")))[1:]
    with _LOCK:
        c = con()
        try:
            c.executemany("INSERT INTO events(ts,kind,piece,who,note) VALUES(?,?,?,?,?)",
                          [(r[0], r[2], r[1], r[3], r[4] if len(r) > 4 else "") for r in rows if len(r) >= 4])
            c.commit()
        finally:
            c.close()
    return len(rows)


def _main(a):
    sys.stdout.reconfigure(encoding="utf-8")
    cmd = a[0] if a else ""
    if cmd == "search" and len(a) > 1:
        for r in search(" ".join(a[1:])):
            print(" | ".join(str(x) for x in r))
    elif cmd == "recent":
        for r in recent(a[1] if len(a) > 1 else "chat", int(a[2]) if len(a) > 2 else 10):
            print(" | ".join(str(x)[:400] for x in r))
    elif cmd == "decide" and len(a) > 1:
        text = " ".join(a[1:])
        who, _, rest = text.partition(":")
        ex("INSERT INTO decisions(ts,who,text) VALUES(?,?,?)",
           (now(), who.strip() if rest else "team", rest.strip() if rest else text))
        print("saved")
    elif cmd == "decisions":
        for r in decisions(int(a[1]) if len(a) > 1 else 15):
            print(" | ".join(r))
    elif cmd == "brief":
        print(brief(topic=a[1] if len(a) > 1 else "chat"))
    elif cmd == "jobs":
        for r in jobs(int(a[1]) if len(a) > 1 else 10):
            print(" | ".join(str(x) for x in r))
    elif cmd == "schedule":
        for r in sched_all():
            print(" | ".join(str(x) for x in r))
    elif cmd == "approvals":
        for r in q("SELECT piece, platform, content_hash, approved_by, expires, status FROM approvals ORDER BY id DESC LIMIT 15"):
            print(" | ".join(str(x) for x in r))
    elif cmd == "migrate":
        print("events imported:", migrate_feedback())
    else:
        print(__doc__)


if __name__ == "__main__":
    _main(sys.argv[1:])
