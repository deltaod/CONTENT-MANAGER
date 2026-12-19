"""DealDock content-desk Telegram bot (@dealdockio_bot). Free: standard library + yt-dlp + faster-whisper.

Run:    python content-head/tools/telegram_bot.py
Allow:  python content-head/tools/telegram_bot.py allow <chat_id>
Token:  env var DEALDOCK_TG_BOT_TOKEN (never stored in a file).
Auto-start: "DealDock Telegram Bot.vbs" in the Windows Startup folder. Log: telegram_bot.log next to this file.
Settings: telegram_config.json next to this file (topics, owners, summary hour, auto-Claude).

Rules it keeps
- Only replies to chats on the allow list (plus a public welcome on /start). Never messages strangers.
- Publishes ONLY when an owner taps Post now -> a platform on that exact (approved) piece: Instagram carousel /
  single image and Threads, via Meta's official API (meta_api.py). Reels, Stories, LinkedIn and X stay manual.
- Ads are read-only (/ads). Never creates ads or spends money.
- Reels shared for study come in as files, or links fetched with yt-dlp.
"""
import csv, datetime, json, os, random, re, shutil, socket, subprocess, sys, threading, time
import urllib.error, urllib.request, uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
try:
    import meta_api
except Exception:  # bot still runs without Meta
    meta_api = None
import desk_db  # SQLite desk memory (messages, events, decisions, jobs)
import plan_week    # weekly plan files (brands/dealdock/plan/weeks)

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
B = ROOT / "brands" / "dealdock"
VIDEO = ROOT / "VIDEO" / "DealDock"
STATUS = VIDEO / "_STATUS.md"
READY = VIDEO / "_Content" / "2 Ready to Post"
COVERS = VIDEO / "_Content" / "1b Cover Picks"   # <piece>/cover-NN.png + sheet.png + options.json (never postable)
INSIGHTS = VIDEO / "_Content" / "3 Drop Insights Here"
REELS = VIDEO / "_Reference" / "Reels Inbox"
NOTES = VIDEO / "_Content" / "telegram-inbox.md"
FEEDBACK = VIDEO / "_Content" / "telegram-feedback.csv"
IDEAS = B / "plan" / "ideas-log.md"
ALLOW = HERE / "telegram_allowed.json"
CONFIG = HERE / "telegram_config.json"
STATE = HERE / "telegram_state.json"
LOG = HERE / "telegram_bot.log"
LOCK_PORT = 47613

TOKEN = os.environ.get("DEALDOCK_TG_BOT_TOKEN", "").strip()
API = f"https://api.telegram.org/bot{TOKEN}/"
FILE_API = f"https://api.telegram.org/file/bot{TOKEN}/"

# Topic keys. Canonical names first; the old names stay as aliases so old config, /settopic and callbacks keep working.
CANON_TOPICS = ["control", "planner", "research", "reports", "chat", "ig_review", "threads_review", "x_review",
                "linkedin_review", "video"]
DEFAULT_ALIASES = {"review": "ig_review", "ideas": "planner", "inbox": "control", "reels": "video"}
TOPICS = CANON_TOPICS + list(DEFAULT_ALIASES)
PLATFORM_TOPIC = {"instagram": "ig_review", "threads": "threads_review", "x": "x_review", "linkedin": "linkedin_review"}
DEFAULT_CONFIG = {"group": None, "topics": {}, "owners": [6846577659], "summary_hour": 9,
                  "auto_claude": True, "claude_cmd": "", "weekly_competitors": "Mon 10"}
HEARTBEAT = HERE / "heartbeat.json"
BACKUP_ROOT = Path(os.environ.get("DEALDOCK_BACKUP_DIR") or (Path.home() / "DealDock-backups"))  # set DEALDOCK_BACKUP_DIR to change
PROPOSALS = B / "notes" / "lessons" / "proposals"
TRACKER = B / "plan" / "BUILD-TRACKER.md"
WELCOME = ("Hi, this is DealDock.\n\n"
           "DealDock is one inbox for creators: the Instagram DMs and emails that may pay you go on top, "
           "spam goes to one side, and replies are drafted in your voice. Nothing is sent without your OK.\n\n"
           "We're in a small pilot with selected creators. Learn more: https://dealdock.io")
COMMANDS = [("latest", "Newest piece to review"), ("pieces", "All pieces ready to post"),
            ("ideas", "Vote on content ideas"), ("status", "What's waiting and what's ready"),
            ("summary", "Today's summary now"), ("feedback", "Latest approvals and change requests"),
            ("insights", "Instagram + Threads numbers, last 7 days"), ("ads", "Ads numbers (read-only)"),
            ("jobs", "What Claude is working on"), ("health", "Bot health: uptime, queue, limits, errors"),
            ("roadmap", "Build plan progress"), ("plan", "Weekly plan: /plan, /plan next, /plan show"),
            ("restart", "Restart the bot (owners)"),
            ("settopic", "Use this topic for: control/planner/research/reports/chat/ig_review/threads_review/x_review/linkedin_review/video"),
            ("new", "Start a fresh Claude chat (Chat topic / private)"), ("cancel", "Cancel what you were typing"), ("help", "All commands")]
HELP = ("Commands:\n" + "\n".join(f"/{c} - {d}" for c, d in COMMANDS) +
        "\n\nChat with Claude: write in the Chat topic, or message the bot privately (text or voice). /new starts fresh."
        "\nSend a reel (video or Instagram/YouTube link) with a note to save it for analysis.\n"
        "Send a voice note and it's transcribed. Send Insights screenshots with the word 'insights'.")
QUICK = [("style", "Try a different style"), ("colour", "Change the colours"),
         ("bigger", "Bigger, bolder text"), ("less", "Less text per slide"),
         ("cover", "Stronger cover / hook"), ("words", "Fix the wording"),
         ("visual", "Better visuals / phone"), ("cut", "Fewer slides")]
HEADER = ["time", "piece", "verdict", "by", "note"]
LINK_RE = re.compile(r"https?://(?:www\.)?(?:instagram\.com|youtube\.com|youtu\.be|tiktok\.com|x\.com|twitter\.com)/\S+")
WAITING = {}   # (chat, user) -> (mode, piece, thread)
LOCK = threading.Lock()
JOBS = []      # queue of (title, prompt, chat, thread)
RUNNING = {"job": None}


# ---------- basics ----------
def log(*a):
    line = f"{datetime.datetime.now():%Y-%m-%d %H:%M:%S} " + " ".join(str(x) for x in a)
    if sys.stdout:
        try:
            print(line, flush=True)
        except Exception:
            pass
    try:
        if LOG.exists() and LOG.stat().st_size > 1_000_000:
            LOG.write_text("")
        with LOG.open("a", encoding="utf-8") as f:
            f.write(line + "\n")
    except Exception:
        pass


def jload(p, default):
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except Exception:
        return default


def jsave(p, data):
    with LOCK:
        p.write_text(json.dumps(data, indent=2), encoding="utf-8")


def cfg():
    c = dict(DEFAULT_CONFIG)
    c.update(jload(CONFIG, {}))
    return c


def allowed():
    return set(jload(ALLOW, []))


def is_owner(user):
    return user.get("id") in set(cfg()["owners"])


def who_of(user):
    return user.get("username") or user.get("first_name", "")


# ---------- Telegram API ----------
def call(method, data=None, files=None, timeout=70):
    if files:
        boundary = uuid.uuid4().hex
        body = b""
        for k, v in (data or {}).items():
            if v is None:
                continue
            body += f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n'.encode() + str(v).encode("utf-8") + b"\r\n"
        for k, p in files.items():
            body += (f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"; filename="{Path(p).name}"\r\n'
                     f"Content-Type: application/octet-stream\r\n\r\n").encode() + Path(p).read_bytes() + b"\r\n"
        body += f"--{boundary}--\r\n".encode()
        req = urllib.request.Request(API + method, data=body,
                                     headers={"Content-Type": f"multipart/form-data; boundary={boundary}"})
    else:
        data = {k: v for k, v in (data or {}).items() if v is not None}
        req = urllib.request.Request(API + method, data=json.dumps(data).encode(),
                                     headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf-8", "replace")[:300]
        if "query is too old" not in detail:
            log("[warn]", method, e.code, detail)
        return {"ok": False}


def send(chat, text, thread=None, **kw):
    out = None
    for i in range(0, max(len(text), 1), 4000):  # split long text
        out = call("sendMessage", {"chat_id": chat, "text": text[i:i + 4000], "message_thread_id": thread,
                                   "disable_web_page_preview": True, **(kw if i == 0 else {})})
    return out


def tg_html(md):
    """Claude's Markdown -> Telegram HTML: **bold**, `code`, ```blocks```, # headings, - bullets, tables, links."""
    out, code = [], False
    for line in md.splitlines():
        if line.strip().startswith("```"):
            out.append("</pre>" if code else "<pre>")
            code = not code
            continue
        line = line.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        if code:
            out.append(line)
            continue
        s = line.strip()
        if re.fullmatch(r"\|?[\s:|-]+\|?", s) and "-" in s and "|" in s:
            continue  # table separator row
        if s.startswith("|") and s.endswith("|"):
            line = " · ".join(c.strip() for c in s.strip("|").split("|"))
        m = re.match(r"^\s*#{1,6}\s+(.*)", line)
        if m:
            line = f"<b>{m.group(1).strip('*')}</b>"
        line = re.sub(r"^(\s*)[-*]\s+", r"\1• ", line)
        if "**" not in line and not m:
            # safety net (11 Dec): plain "Label:" lines become bold titles, "Label: value" gets a bold label
            if re.fullmatch(r"[A-Z][^.!?:]{1,58}:", s):
                line = f"<b>{s[:-1]}</b>"
            else:
                line = re.sub(r"^([A-Z][A-Za-z0-9 ()/'&;-]{1,28}):\s+(?=\S)", r"<b>\1:</b> ", line)
        line = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", line)
        line = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<i>\1</i>", line)
        line = re.sub(r"`([^`]+)`", r"<code>\1</code>", line)
        line = re.sub(r"\[([^\]]+)\]\((https?://[^)\s]+)\)", r'<a href="\2">\1</a>', line)
        out.append(line)
    if code:
        out.append("</pre>")
    return tg_space(out)


def tg_space(lines):
    """Team rule (9 Dec): even, moderate spacing. Exactly one blank line before each bold section
    title, none between a title and its content, never two blank lines in a row. Telegram already
    sets <pre> blocks apart, so no extra gap around them."""
    title = re.compile(r"<b>[^<]+</b>:?")
    res, in_pre = [], False
    for ln in lines:
        s = ln.strip()
        if in_pre:
            res.append(ln)
            in_pre = s != "</pre>"
            continue
        if s == "":
            if res and res[-1].strip() != "" and not title.fullmatch(res[-1].strip()) and res[-1].strip() != "</pre>":
                res.append("")
            continue
        if title.fullmatch(s) and res and res[-1].strip() not in ("", "</pre>"):
            res.append("")
        if s == "<pre>":
            while res and res[-1].strip() == "":
                res.pop()
            in_pre = True
        res.append(ln)
    return "\n".join(res).strip("\n")


def send_rich(chat, text, thread=None, **kw):
    """Send long Claude output: split on paragraph breaks (never inside a block), send as HTML, fall back to plain."""
    parts, cur = [], ""
    for para in re.split(r"\n(?=\n)", text):
        if len(cur) + len(para) > 3300 and cur and cur.count("```") % 2 == 0:
            parts.append(cur)
            cur = ""
        cur += para
    if cur.strip():
        parts.append(cur)
    out = None
    for i, p in enumerate(parts):
        extra = kw if i == 0 else {}
        r = call("sendMessage", {"chat_id": chat, "text": tg_html(p.strip())[:4096], "message_thread_id": thread,
                                 "parse_mode": "HTML", "disable_web_page_preview": True, **extra})
        if not r.get("ok"):
            r = send(chat, p.strip(), thread, **extra)
        out = r
    return out


def answer(cb, text=""):
    call("answerCallbackQuery", {"callback_query_id": cb["id"], "text": text})


def aliases():
    a = dict(DEFAULT_ALIASES)
    a.update(cfg().get("aliases") or {})
    return a


def canon(key):
    """Canonical topic key for a name or an old alias ('review' -> 'ig_review')."""
    k = (key or "").strip().lower()
    return aliases().get(k, k)


def topic_entry(kind):
    """Config entry {chat, thread} for a topic key or alias; also finds it under an old alias key."""
    c, k = cfg(), canon(kind)
    t = c["topics"].get(k)
    if not t:
        for a, target in aliases().items():
            if target == k and c["topics"].get(a):
                return c["topics"][a]
    return t


def topic_key(chat, thread):
    """Canonical key of the topic at (chat, thread), or None."""
    for k, v in cfg()["topics"].items():
        if v.get("chat") == chat and v.get("thread") == thread:
            return canon(k)
    return None


FALLBACK = {"control": ["reports"], "threads_review": ["ig_review"], "x_review": ["ig_review"],
            "linkedin_review": ["ig_review"], "video": ["ig_review"], "planner": ["control"]}


def dest(kind):
    """Where to push something without a message to reply to: its topic, else a fallback topic, else the group,
    else the owner."""
    c = cfg()
    for k in [kind] + FALLBACK.get(canon(kind), []):
        t = topic_entry(k)
        if t:
            return t["chat"], t["thread"]
    if c["group"]:
        return c["group"], None
    return c["owners"][0], None


def download(file_id, to):
    info = call("getFile", {"file_id": file_id})
    if not info.get("ok"):
        return None  # most often: file over Telegram's 20 MB bot limit
    to.parent.mkdir(parents=True, exist_ok=True)
    urllib.request.urlretrieve(FILE_API + info["result"]["file_path"], to)
    return to


# ---------- data ----------
def section(title):
    if not STATUS.exists():
        return f"{title}\n\nNo status file yet."
    text = STATUS.read_text(encoding="utf-8")
    m = re.search(rf"## {re.escape(title)}\n(.*?)(?=\n## |\Z)", text, re.S)
    body = (m.group(1).strip() if m else "") or "Nothing here."
    body = re.sub(r"\*\*(.*?)\*\*", r"\1", body).replace("`", "")
    body = body.replace("VIDEO/DealDock/_Content/2 Ready to Post/", "")
    return f"{title}\n\n{body}"


TEXT_KEYS = ("post-pack*.md", "post.md", "posts.md", "caption.txt")


def piece_key_file(folder):
    """The file that stands for a piece: sheet.png for image pieces, else its post text (X / LinkedIn / Threads)."""
    s = folder / "sheet.png"
    if s.exists():
        return s
    for pat in TEXT_KEYS:
        f = next(iter(sorted(folder.glob(pat))), None)
        if f:
            return f
    return None


def pieces():
    out = []
    if READY.exists():
        for plat in READY.iterdir():
            if not plat.is_dir() or plat.name.startswith("_"):
                continue
            for folder in plat.iterdir():
                if folder.is_dir():
                    f = piece_key_file(folder)
                    if f:
                        out.append(f)
    return sorted(out, key=lambda p: p.stat().st_mtime, reverse=True)


def find_piece(name, platform=None):
    ps = [p for p in pieces() if not platform or p.parent.parent.name.lower() == platform.lower()]
    hit = next((p for p in ps if p.parent.name == name), None)
    if not hit and len(name) >= 30:   # callback data is cut at 64 bytes: accept a unique prefix of a long name
        cand = [p for p in ps if p.parent.name.startswith(name)]
        hit = cand[0] if len(cand) == 1 else None
    return hit


def piece_platform(sheet):
    """'instagram' | 'threads' | 'x' | 'linkedin' (the platform folder the piece sits in)."""
    return sheet.parent.parent.name.lower()


def review_dest(platform):
    return dest(PLATFORM_TOPIC.get((platform or "").lower(), "ig_review"))


def cover_platform(piece):
    """Platform of a cover set: where the piece lives, else the options.json 'platform', else Instagram."""
    for p in pieces():
        if p.parent.name == piece:
            return piece_platform(p)
    opts = cover_options(piece)
    plat = (opts[0].get("platform") if opts and isinstance(opts[0], dict) else "") or ""
    return plat.lower() if plat.lower() in PLATFORM_TOPIC else "instagram"


def verdicts():
    if not FEEDBACK.exists():
        return []
    with FEEDBACK.open(encoding="utf-8", newline="") as f:
        rows = list(csv.reader(f))
    return [r + [""] * (5 - len(r)) for r in rows[1:]]


def last_verdict(name):
    v = [r for r in verdicts() if r[1] == name and r[2] in ("approved", "needs changes", "posted")]
    return v[-1][2] if v else ""


def log_row(piece, verdict, who, note=""):
    with LOCK:
        rows = []
        if FEEDBACK.exists():
            with FEEDBACK.open(encoding="utf-8", newline="") as f:
                rows = list(csv.reader(f))
        if not rows or rows[0] != HEADER:
            rows = [HEADER] + [r + [""] * (5 - len(r)) for r in rows[1:]]
        rows.append([datetime.datetime.now().isoformat(timespec="seconds"), piece, verdict, who, note])
        with FEEDBACK.open("w", encoding="utf-8", newline="") as f:
            csv.writer(f).writerows(rows)
    desk_db.add_event(verdict, piece, who, note)


def note_inbox(line):
    with LOCK:
        new = not NOTES.exists()
        with NOTES.open("a", encoding="utf-8") as f:
            if new:
                f.write("# Telegram inbox\n\nNotes, voice-note transcripts and links sent to the bot. Claude reads this.\n\n")
            f.write(f"- {datetime.datetime.now():%Y-%m-%d %H:%M} {line}\n")


def caption_of(name):
    """Post text for a piece: brands/dealdock/pieces/<name>/post.md (## Caption, ## First comment) or caption.txt."""
    out = []
    for f in [B / "pieces" / name / "post.md", B / "pieces" / re.sub(r"-v\d+$", "", name) / "post.md"]:
        if f.exists():
            t = f.read_text(encoding="utf-8")
            for title in ("Caption", "First comment", "Alt text", "Research brief", "Account improvement"):
                m = re.search(rf"## {title}[^\n]*\n(.*?)(?=\n## |\Z)", t, re.S)
                if m and m.group(1).strip():
                    out.append((title, m.group(1).strip()))
            break
    p = find_piece(name)
    if not out and p:  # the post pack next to the slides: "## Post text" / "## Caption" and "## First comment"
        for f in sorted(p.parent.glob("post-pack*.md")) + sorted(p.parent.glob("post.md")) + sorted(p.parent.glob("posts.md")):
            t = f.read_text(encoding="utf-8")
            for title, heads in (("Caption", ("Post text", "Caption")), ("First comment", ("First comment",)),
                                 ("Alt text", ("Alt text",))):
                for h in heads:
                    m = re.search(rf"^## {h}[^\n]*\n(.*?)(?=\n## |\Z)", t, re.S | re.M)
                    if m:
                        body = m.group(1)
                        fence = re.search(r"```[^\n]*\n(.*?)```", body, re.S)
                        body = (fence.group(1) if fence else body).strip()
                        if body:
                            out.append((title, body))
                            break
            if out:
                break
    if not out and p and (p.parent / "caption.txt").exists():
        out.append(("Caption", (p.parent / "caption.txt").read_text(encoding="utf-8").strip()))
    if not out and p:   # text pieces (X / LinkedIn / Threads): the post file itself is the text
        for fn in ("post.md", "posts.md"):
            if (p.parent / fn).exists():
                body = (p.parent / fn).read_text(encoding="utf-8").strip()
                if body:
                    out.append(("Caption", body))
                    break
    return out


def idea_vote_text(i):
    """/ideas card in plain words (team ask 10 Dec): uses plan/idea-cards.json when the idea has an entry."""
    try:
        info = json.loads((ROOT / "brands/dealdock/plan/idea-cards.json").read_text(encoding="utf-8")).get(i["id"]) or {}
    except (OSError, ValueError):
        info = {}
    if not info:
        return f"**{i['id']} · {i['platform']}**\n💡 {i['title']}\n📝 {i['format']} · {i['pillar']}"
    s = int(info.get("score") or 0)
    tag = "🟢 Strong" if s >= 12 else "🟡 Good" if s >= 10 else "⚪ OK"
    lines = [f"**{i['id']} · {i['platform']} · {tag} ({s}/14)**" + (" · 📣 Promo" if info.get("promo") else ""),
             f"💡 {info.get('hook') or i['title']}", f"📝 *{info.get('format', i['format'])}.* {info.get('what', '')}",
             f"👥 {info.get('why', '')}", f"📊 Proof: {info.get('proof', '')}"]
    if info.get("flag"):
        lines.append(f"⚠️ {info['flag']}")
    return "\n".join(x for x in lines if x.strip() not in ("👥", "📊 Proof:"))


def open_ideas():
    if not IDEAS.exists():
        return []
    rows = []
    for line in IDEAS.read_text(encoding="utf-8").splitlines():
        c = [x.strip() for x in line.strip().strip("|").split("|")]
        if len(c) >= 11 and re.match(r"^[A-Z]+\d+$", c[0]) and c[9].lower() == "idea":
            rows.append({"id": c[0], "title": c[1], "platform": c[2], "pillar": c[3], "format": c[4]})
    voted = {r[1] for r in verdicts() if r[2].startswith("idea ")}
    return [r for r in rows if r["id"] not in voted]


# ---------- review cards ----------
def card_keyboard(sheet):
    """Buttons for a review card, by the platform folder the piece sits in. IG / Threads keep Post now;
    X / LinkedIn get Copy text + Mark posted (a person posts those by hand)."""
    name, plat = sheet.parent.name, piece_platform(sheet)
    slides = sorted(sheet.parent.glob("slide-*.png"))
    kb = [[{"text": "Approve", "callback_data": f"ok|{name}"[:64]},
           {"text": "Needs changes", "callback_data": f"fix|{name}"[:64]}]]
    if plat in ("x", "linkedin"):
        row = [{"text": "Copy text", "callback_data": f"ct|{name}"[:64]}]
        if slides:
            row.append({"text": f"All {len(slides)} slides", "callback_data": f"all|{name}"[:64]})
        row.append({"text": "Mark posted", "callback_data": f"posted|{name}"[:64]})
        kb.append(row)
        return kb
    row = []
    if slides:
        row.append({"text": f"All {len(slides)} slides", "callback_data": f"all|{name}"[:64]})
    row += [{"text": "Post pack", "callback_data": f"pack|{name}"[:64]},
            {"text": "Posted", "callback_data": f"posted|{name}"[:64]}]
    kb.append(row)
    kb.append([{"text": "Post now (Threads)" if plat == "threads" else "Post now (Instagram / Threads)",
                "callback_data": f"pn|{name}"[:64]}])
    return kb


def card(chat, sheet, thread=None):
    name, plat = sheet.parent.name, piece_platform(sheet)
    slides = sorted(sheet.parent.glob("slide-*.png"))
    v = last_verdict(name)
    first = f"{sheet.parent.parent.name} - {name}\n" + (f"{len(slides)} slides" if slides else "text post")
    cap = first + (f" - last: {v}" if v else "") + ("\nReview preview. Full-size images follow." if slides else "")
    markup = json.dumps({"inline_keyboard": card_keyboard(sheet)})
    if sheet.suffix.lower() == ".png":
        call("sendPhoto", {"chat_id": chat, "message_thread_id": thread, "caption": cap, "reply_markup": markup},
             {"photo": sheet})
        return
    body = dict(caption_of(name)).get("Caption", "")
    shown = body[:2800] + ("..." if len(body) > 2800 else "")
    send(chat, f"{cap}\n\n{shown or '(no text found)'}", thread, reply_markup=json.loads(markup))


def review_piece(sheet, intro="New piece ready for review:"):
    """Send a piece's card to its platform's Review topic and move its plan slot to in_review."""
    chat, thread = review_dest(piece_platform(sheet))
    send(chat, intro, thread)
    card(chat, sheet, thread)
    plan_week.sync_piece(sheet.parent.name, "in_review")
    return chat, thread


def copy_text(chat, name, thread=None):
    """X / LinkedIn: the post text as plain messages (tap and hold to copy)."""
    parts = dict(caption_of(name))
    body = parts.get("Caption")
    if not body:
        send(chat, f"No post text found for {name}. Ask Claude for the post pack.", thread)
        return
    send(chat, body, thread)
    if parts.get("First comment"):
        send(chat, "First comment / reply:\n\n" + parts["First comment"], thread)
    send(chat, "Post it by hand, then tap Mark posted on the card and paste the link.", thread)


def all_slides(chat, sheet, thread=None):
    slides = sorted(sheet.parent.glob("slide-*.png"))[:10]
    if not slides:
        send(chat, "No separate slides for this piece.", thread)
        return
    if len(slides) == 1:
        call("sendPhoto", {"chat_id": chat, "message_thread_id": thread,
                           "caption": f"{sheet.parent.name}: full size, ready to save and post"},
             {"photo": slides[0]})
        return
    media = [{"type": "photo", "media": f"attach://f{i}"} for i in range(len(slides))]
    media[0]["caption"] = f"{sheet.parent.name}: full size, ready to save and post"
    call("sendMediaGroup", {"chat_id": chat, "message_thread_id": thread, "media": json.dumps(media)},
         {f"f{i}": p for i, p in enumerate(slides)})


def post_pack(chat, name, thread=None):
    parts = caption_of(name)
    if not parts:
        send(chat, f"No caption file yet for {name}. Ask Claude for the post pack.", thread)
        return
    send(chat, f"Post pack: {name}\nTap a block to copy it. You post; the bot never does.", thread)
    for title, text in parts:
        call("sendMessage", {"chat_id": chat, "message_thread_id": thread, "parse_mode": "HTML",
                             "text": f"<b>{title}</b>\n<pre>{text.replace('&', '&amp;').replace('<', '&lt;')[:3800]}</pre>"})


# ---------- cover picks: 5-6 first-slide mockups, the team picks one, then Claude builds the rest ----------
def cover_sets():
    return sorted(COVERS.glob("*/sheet.png"), key=lambda p: p.stat().st_mtime, reverse=True) if COVERS.exists() else []


def cover_options(piece):
    f = COVERS / piece / "options.json"
    return jload(f, []) if f.exists() else []


def cover_card(chat, sheet, thread=None):
    piece = sheet.parent.name
    opts = cover_options(piece)
    lines = [f"Cover options for {piece} (mockups only, not postable). Tap a number to select the style for the full post."]
    for o in opts:
        lines.append(f"{o.get('n')}. {o.get('style_name', '')} - {o.get('hook', '')}"[:160])
    covers = sorted(sheet.parent.glob("cover-*.png"))
    n = len(opts) or len(covers)
    row = [{"text": str(i), "callback_data": f"cp|{i}|{piece}"[:64]} for i in range(1, n + 1)]
    kb = [row[:2], row[2:4]] if n == 4 else ([row[:3], row[3:6]] if n > 3 else [row])
    kb.append([{"text": "See them full size", "callback_data": f"cf|{piece}"[:64]},
               {"text": "None of these, try again", "callback_data": f"cn|{piece}"[:64]}])
    call("sendPhoto", {"chat_id": chat, "message_thread_id": thread, "caption": "\n".join(lines)[:1000],
                       "reply_markup": json.dumps({"inline_keyboard": [r for r in kb if r]})}, {"photo": sheet})


def cover_full(chat, piece, thread=None):
    covers = sorted((COVERS / piece).glob("cover-*.png"))[:10]
    if not covers:
        send(chat, f"No cover files for {piece}.", thread)
        return
    media = [{"type": "photo", "media": f"attach://f{i}", "caption": f"Option {i + 1}"} for i in range(len(covers))]
    call("sendMediaGroup", {"chat_id": chat, "message_thread_id": thread, "media": json.dumps(media)},
         {f"f{i}": p for i, p in enumerate(covers)})


# ---------- Codex ImageGen dispatch (this DealDock chat only) ----------
def queue_codex_art(kind, piece, details, chat, thread):
    from codex_imagegen_bridge import enqueue
    try:
        job = enqueue(kind, piece, details, cfg().get("codex_imagegen_thread"), executable_path=cfg().get("codex_imagegen_cli"))
        if job.get("chat_busy"):
            send(chat, "Choice queued for Codex ImageGen in the existing chat. That chat is currently busy.", thread)
        elif job.get("resume_warning"):
            send(chat, "Choice saved for Codex ImageGen. The chat could not be resumed automatically; it will check the saved request on its next run.", thread)
        else:
            send(chat, f"Queued in the DealDock Codex chat: {piece}. ImageGen will create the artwork in the selected style.", thread)
    except Exception as e:
        log("[codex imagegen]", type(e).__name__)
        send(chat, f"Choice saved, but Codex could not be started: {e}", thread)


def build_from_cover(piece, n, chat, thread):
    if cfg().get("codex_imagegen_thread"):
        o = next((x for x in cover_options(piece) if str(x.get("n")) == str(n)), None)
        if not o:
            send(chat, "That option could not be found. Please reopen the latest cover card.", thread)
            return
        queue_codex_art("cover pick", piece, {"option": n, "selected": o}, chat, thread)
        return
    o = next((x for x in cover_options(piece) if str(x.get("n")) == str(n)), {})
    queue_job(f"build {piece} cover {n}",
              f"The team picked cover option {n} for the DealDock piece '{piece}': {json.dumps(o)[:800]}. "
              f"The mockups and options.json are in VIDEO/DealDock/_Content/1b Cover Picks/{piece}/. Build the full carousel "
              "with the dealdock-image-post routine, Step 4 onward, in exactly that style and with that hook as slide 1 "
              "(copy from the piece's post.md in brands/dealdock/pieces/). Run the anti-AI-slop self-check "
              "(content-head/playbooks/anti-ai-slop.md) on the copy first. Render 1080x1350 with the image-kit text checks, "
              f"copy to VIDEO/DealDock/_Content/2 Ready to Post/Instagram/{piece}/, mark that style Done in the style log, "
              "and run content-head/tools/status.py dealdock. Reply with what was built.", chat, thread)


def retry_covers(piece, chat, thread):
    if cfg().get("codex_imagegen_thread"):
        queue_codex_art("new cover options", piece, {"reason": "owner rejected the previous set"}, chat, thread)
        return
    used = [x.get("style_no") for x in cover_options(piece)]
    queue_job(f"new covers {piece}",
              f"The team rejected all cover options for '{piece}' (styles {used}). Run the cover-mockups step of the "
              "dealdock-image-post routine again with content-head/tools/style_select.py, excluding those styles, and "
              "read any 'cover feedback' notes for this piece in VIDEO/DealDock/_Content/telegram-feedback.csv. "
              f"Write the new set to VIDEO/DealDock/_Content/1b Cover Picks/{piece}-r2/ (or the next -rN). "
              "Reply with the options.", chat, thread)


# ---------- style picks (videos): numbered Style / Motion / Video-mix buttons; build starts when an owner set all ----------
STYLEPICKS = VIDEO / "_Content" / "1b Style Picks"   # <piece>/pick-board/sheet.png (or sheet.png) + options.json
PICKSTATE = HERE / "telegram_style_picks.json"


def style_sets():
    if not STYLEPICKS.exists():
        return []
    return sorted([p for p in STYLEPICKS.glob("*/options.json")], key=lambda p: p.stat().st_mtime, reverse=True)


def style_opts(piece):
    return jload(STYLEPICKS / piece / "options.json", {})


def style_card(chat, piece, thread=None, step=0):
    """One question per card, like the cover picks: an image, the numbered list, and buttons 1..N."""
    opts = style_opts(piece)
    groups = opts.get("groups", [])
    if step >= len(groups):
        return
    g = groups[step]
    d = STYLEPICKS / piece
    title = opts.get("title", piece)
    q = g.get("question") or f"Pick the {g['label'].lower()}"
    lines = [f"{title}: {q} (step {step + 1} of {len(groups)}, options only, not postable)"]
    for o in g["options"]:
        lines.append(f"{o['n']}. {o['name']}" + (" (Claude's pick)" if o.get("rec") else ""))
    row = [{"text": str(o["n"]), "callback_data": f"sp|{step}|{o['n']}|{piece}"[:64]} for o in g["options"]]
    kb = [row[i:i + 3] for i in range(0, len(row), 3)]
    extra = []
    if g.get("full"):
        extra.append({"text": "See them full size", "callback_data": f"sf|{step}|{piece}"[:64]})
    if step == 0:
        extra.append({"text": "None of these, try again", "callback_data": f"sn|{piece}"[:64]})
    if extra:
        kb.append(extra)
    markup = json.dumps({"inline_keyboard": kb})
    img = d / g["image"] if g.get("image") else None
    if img and img.exists():
        call("sendPhoto", {"chat_id": chat, "message_thread_id": thread, "caption": "\n".join(lines)[:1000],
                           "reply_markup": markup}, {"photo": img})
    else:
        send(chat, "\n".join(lines), thread, reply_markup=markup)


def style_full(chat, piece, step, thread=None):
    groups = style_opts(piece).get("groups", [])
    files = groups[step].get("full", []) if step < len(groups) else []
    imgs = [STYLEPICKS / piece / f for f in files if (STYLEPICKS / piece / f).exists()][:10]
    if not imgs:
        send(chat, f"No full-size images for {piece}.", thread)
        return
    media = [{"type": "photo", "media": f"attach://f{i}", "caption": f"Option {i + 1}"} for i in range(len(imgs))]
    call("sendMediaGroup", {"chat_id": chat, "message_thread_id": thread, "media": json.dumps(media)},
         {f"f{i}": p for i, p in enumerate(imgs)})


def build_from_style(piece, chosen, chat, thread):
    names = {}
    for g in style_opts(piece).get("groups", []):
        names[g["key"]] = next((x for x in g["options"] if str(x["n"]) == str(chosen.get(g["key"]))), {})
    queue_job(f"build video {piece}",
              f"The team picked the look for the DealDock video '{piece}': {json.dumps(names)[:1200]}. "
              f"The option frames and options.json are in VIDEO/DealDock/_Content/1b Style Picks/{piece}/ and the frames "
              f"HTML in brands/dealdock/pieces/{piece}/. Now (and only now) mark the chosen video style In progress in the "
              "sheet's Video Styles tab if the Google Sheets connector is available (otherwise say it could not). Then write "
              "the reel script with the dealdock-script-writer rules (text on screen, no voice-over unless asked) and "
              "storyboard it with the dealdock-make-video routine in that style, motion level and media mix. Send the "
              "storyboard for approval before rendering. Reply with the plan.", chat, thread)


def handle_style_cb(cb, msg, chat, thread, action, rest, who, owner):
    if action == "sf":
        step, piece = rest.split("|", 1)
        answer(cb, "Sending full size...")
        style_full(chat, piece, int(step) if step.isdigit() else 0, thread)
        return
    if action == "sn":
        if not owner:
            log_row(rest, "style vote", who, "none of these")
            answer(cb, "Vote saved. An owner confirms.")
            return
        log_row(rest, "style reject", who)
        answer(cb, "New options coming")
        edit_keyboard(msg, {"inline_keyboard": []})
        queue_job(f"new styles {rest}", f"The team rejected all video style options for '{rest}'. Make a new numbered "
                  f"set (4 styles, 3 key frames each) in VIDEO/DealDock/_Content/1b Style Picks/{rest}-r2/ with an "
                  "options.json like the last one (same motion and video-mix steps). Read any notes for this piece in "
                  "VIDEO/DealDock/_Content/telegram-feedback.csv. Reply when ready.", chat, thread)
        return
    g, n, piece = rest.split("|", 2)
    groups = style_opts(piece).get("groups", [])
    if not groups:
        answer(cb, "This pick set is gone.")
        return
    step = int(g) if g.isdigit() and int(g) < len(groups) else 0
    key, label = groups[step]["key"], groups[step]["label"]
    if not owner:
        log_row(piece, "style vote", who, f"{label} {n}")
        answer(cb, f"Vote saved: {label} {n}. An owner confirms.")
        return
    st = jload(PICKSTATE, {})   # jsave takes LOCK itself; don't hold it here
    chosen = st.setdefault(piece, {})
    chosen[key] = n
    jsave(PICKSTATE, st)
    log_row(piece, "style pick", who, f"{label} {n}")
    answer(cb, f"Picked {label.lower()} {n}")
    edit_keyboard(msg, {"inline_keyboard": []})
    name = next((o["name"] for o in groups[step]["options"] if str(o["n"]) == str(n)), "")
    send(chat, f"{who} picked {label.lower()} {n}: {name}.", thread)
    nxt = next((i for i, x in enumerate(groups) if x["key"] not in chosen), None)
    if nxt is not None:
        style_card(chat, piece, thread, nxt)
        return
    summary = ", ".join(f"{x['label']} {chosen[x['key']]}" for x in groups)
    send(chat, f"All set for {piece}: {summary}. Claude is planning the video.", thread)
    build_from_style(piece, chosen, chat, thread)


# ---------- Meta: Post now + insights ----------
def threads_text(name):
    for f in [B / "pieces" / name / "post.md", B / "pieces" / re.sub(r"-v\d+$", "", name) / "post.md"]:
        if f.exists():
            m = re.search(r"## Threads[^\n]*\n(.*?)(?=\n## |\Z)", f.read_text(encoding="utf-8"), re.S)
            if m and m.group(1).strip():
                return m.group(1).strip()
    cap = dict(caption_of(name)).get("Caption", "")
    return cap if len(cap) <= 500 else cap[:497].rsplit(" ", 1)[0] + "..."


PLAT_CODE = {"ig": "instagram", "th": "threads"}   # callback code -> desk_db platform name
PLAT_LABEL = {"ig": "Instagram", "th": "Threads", "both": "Instagram + Threads"}


def targets_of(sheet):
    """Platforms Post now can reach for this piece: an Instagram piece -> ig / th / both; a Threads piece -> th."""
    return ["th"] if piece_platform(sheet) == "threads" else ["ig", "th"] if piece_platform(sheet) == "instagram" else []


def text_for(name, plat):
    parts = dict(caption_of(name))
    return parts.get("Caption", "") if plat == "ig" else threads_text(name)


def content_hash(name, where):
    """Hash of exactly what would go out: the platform text(s) + every slide file. A changed caption or a re-rendered
    slide changes it, which cancels earlier approvals."""
    import hashlib
    sheet = find_piece(name)
    h = hashlib.sha256()
    plats = ["ig", "th"] if where == "both" else [where]
    for plat in plats:
        h.update(f"[{plat}]".encode() + text_for(name, plat).encode("utf-8"))
    if sheet:
        for s in (sorted(sheet.parent.glob("slide-*.png")) or ([sheet] if sheet.suffix.lower() == ".png" else [])):
            h.update(s.name.encode() + hashlib.sha256(s.read_bytes()).digest())
    return h.hexdigest()


def approve_piece(name, who):
    """Record one approval row per platform version this piece can be posted to (72 h)."""
    sheet = find_piece(name)
    if not sheet:
        return
    for plat in targets_of(sheet):
        desk_db.approve(name, PLAT_CODE[plat], content_hash(name, plat), who)


def approval_problem(name, where):
    """None when every platform version has a live approval for the current files, else a short reason."""
    for plat in (["ig", "th"] if where == "both" else [where]):
        state, row = desk_db.approval_state(name, PLAT_CODE[plat], content_hash(name, plat))
        if state != "ok":
            return {"none": "it has no approval for " + PLAT_LABEL[plat],
                    "changed": f"the caption or slides changed since it was approved for {PLAT_LABEL[plat]}",
                    "expired": f"its {PLAT_LABEL[plat]} approval is older than 72 hours"}[state]
    return None


def reapprove_prompt(chat, name, thread, reason):
    send(chat, f"{name} can't be posted yet: {reason}. Approve it again to continue.", thread,
         reply_markup={"inline_keyboard": [[{"text": "Approve again", "callback_data": f"pa|{name}"[:64]},
                                            {"text": "Cancel", "callback_data": f"pc|{name}"[:64]}]]})


def post_now_menu(chat, name, thread, who):
    sheet = find_piece(name)
    if not sheet:
        send(chat, f"{name} isn't in Ready to Post any more.", thread)
        return
    plat = piece_platform(sheet)
    if plat not in ("instagram", "threads"):
        send(chat, f"{name} is a {sheet.parent.parent.name} piece. Post it by hand: tap Copy text, post, then Mark posted.", thread)
        return
    if last_verdict(name) not in ("approved",):
        send(chat, f"{name} isn't approved yet. Approve it to continue to Post now.", thread,
             reply_markup={"inline_keyboard": [[{"text": "Approve and continue", "callback_data": f"pa|{name}"[:64]},
                                                {"text": "Cancel", "callback_data": f"pc|{name}"[:64]}]]})
        return
    if not meta_api or not meta_api.meta_token():
        send(chat, "Meta isn't connected on this PC (DEALDOCK_META_TOKEN missing).", thread)
        return
    if not dict(caption_of(name)).get("Caption", ""):
        send(chat, f"No caption for {name} yet. Ask Claude for the post pack first.", thread)
        return
    n = len(sorted(sheet.parent.glob("slide-*.png"))[:10])
    if plat == "threads":   # a Threads piece goes to Threads only
        post_preview(chat, "th", name, thread)
        return
    kb = [[{"text": "Instagram", "callback_data": f"px|ig|{name}"[:64]},
           {"text": "Threads", "callback_data": f"px|th|{name}"[:64]},
           {"text": "Both", "callback_data": f"px|both|{name}"[:64]}],
          [{"text": "Cancel", "callback_data": f"pc|{name}"[:64]}]]
    send(chat, f"{who}, where should {name} go? ({n} slide{'s' if n != 1 else ''})\n"
               "Pick a platform. You'll see the full caption before anything is posted.",
         thread, reply_markup={"inline_keyboard": kb})


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def post_preview(chat, where, name, thread):
    """Step 2 of Post now: show exactly what will go out, then ask to confirm. The confirm button carries the
    content hash, so it only works while the files are exactly what was previewed and approved."""
    problem = approval_problem(name, where)
    if problem:
        reapprove_prompt(chat, name, thread, problem)
        return
    parts = dict(caption_of(name))
    label = PLAT_LABEL[where]
    sheet = find_piece(name)
    n = len(sorted(sheet.parent.glob("slide-*.png"))[:10]) if sheet else 0
    send(chat, f"Preview for {label}: {name} ({n} slide{'s' if n != 1 else ''}). This is exactly what will be posted.",
         thread)
    if where in ("ig", "both"):
        call("sendMessage", {"chat_id": chat, "message_thread_id": thread, "parse_mode": "HTML",
                             "text": f"<b>Instagram caption</b>\n<pre>{esc(parts.get('Caption', ''))[:3900]}</pre>"})
    if where in ("th", "both"):
        call("sendMessage", {"chat_id": chat, "message_thread_id": thread, "parse_mode": "HTML",
                             "text": f"<b>Threads post</b>\n<pre>{esc(threads_text(name))[:3900]}</pre>"})
    if parts.get("First comment") and where in ("ig", "both"):
        call("sendMessage", {"chat_id": chat, "message_thread_id": thread, "parse_mode": "HTML",
                             "text": f"<b>First comment</b> (you paste this after it's live)\n"
                                     f"<pre>{esc(parts['First comment'])[:3500]}</pre>"})
    h8 = content_hash(name, where)[:8]
    back = [{"text": "Change platform", "callback_data": f"pn|{name}"[:64]}] if targets_of(sheet) == ["ig", "th"] else []
    kb = [[{"text": f"Post to {label} now", "callback_data": f"pg|{where}|{h8}|{name}"[:64]}],
          back + [{"text": "Cancel", "callback_data": f"pc|{name}"[:64]}]]
    send(chat, f"Post it to {label}? This goes live publicly.", thread, reply_markup={"inline_keyboard": kb})


def do_publish(where, name, chat, thread, who):
    """Posts after the safety checks. Order for each platform: approval row valid -> publish_attempts row written
    -> API call -> attempt closed with the remote link. A second tap or a restart never posts the same content twice."""
    sheet = find_piece(name)
    slides = sorted(sheet.parent.glob("slide-*.png")) or [sheet]
    parts = dict(caption_of(name))
    links = []
    for plat in (["ig", "th"] if where == "both" else [where]):
        label = PLAT_LABEL[plat]
        h = content_hash(name, plat)
        prior = desk_db.attempt_find(name, PLAT_CODE[plat], h)
        if prior:
            if prior["status"] == "done":
                send(chat, f"Already live on {label}: {prior['remote_id']}\nNot posting it again.", thread)
            else:
                send(chat, f"An earlier attempt for {label} ({prior['status']}, {prior['started'][:16]}) never finished, so "
                           "I won't post again blind. Check the account. If it isn't there, tap retry; if it is, tap Mark posted.",
                     thread, reply_markup={"inline_keyboard": [[
                         {"text": "It's not there, retry", "callback_data": f"pr|{plat}|{h[:8]}|{name}"[:64]},
                         {"text": "Mark posted", "callback_data": f"posted|{name}"[:64]}]]})
            continue
        state, _ = desk_db.approval_state(name, PLAT_CODE[plat], h)
        if state != "ok":
            reapprove_prompt(chat, name, thread, f"the approval for {label} is {state}")
            continue
        aid = desk_db.attempt_begin(name, PLAT_CODE[plat], h, who)   # written BEFORE the API call
        if aid is None:
            send(chat, f"{label} is already being posted for {name}. Not posting twice.", thread)
            continue
        try:
            send(chat, f"Posting to {label}...", thread)
            if plat == "ig":
                link = meta_api.ig_publish(slides[:10], parts.get("Caption", ""))
            else:
                link = meta_api.threads_publish(threads_text(name), slides[:20] if sheet.suffix.lower() == ".png" else [])
            desk_db.attempt_end(aid, "done", link)
            desk_db.approval_use(name, PLAT_CODE[plat])
            links.append(f"{label}: {link}")
            log_row(name, "posted", who, f"{label} {link} (via bot)")
            plan_week.sync_piece(name, "posted", link)
            send(chat, f"Live on {label}: {link}", thread)
        except Exception as e:
            desk_db.attempt_end(aid, "failed", "", f"{type(e).__name__}: {e}")
            log("[warn] publish", plat, name, type(e).__name__, e)
            send(chat, f"{label} failed: {e}\nNothing else was changed. You can post it by hand from Post pack.", thread)
    if links and parts.get("First comment"):
        send(chat, "First comment (paste it under the post):\n\n" + parts["First comment"][:3500], thread)


def insights_text():
    s = meta_api.ig_summary(7)
    a, t = s["account"], s["totals"]
    lines = [f"Instagram @{a['username']} - last 7 days",
             f"Followers {a['followers_count']} | Reach {t.get('reach', '-')} | Views {t.get('views', '-')}",
             f"Profile visits {t.get('profile_views', '-')} | Engaged {t.get('accounts_engaged', '-')} | "
             f"Interactions {t.get('total_interactions', '-')}", "", "Latest posts:"]
    for p in s["posts"][:6]:
        lines.append(f"{p['date']} {p['type'].lower()}: reach {p.get('reach', '-')}, views {p.get('views', '-')}, "
                     f"likes {p['likes']}, saves {p.get('saved', '-')}, shares {p.get('shares', '-')}, "
                     f"comments {p['comments']}\n  {p['link']}")
    try:
        th = meta_api.threads_summary(7)
        tt = th["totals"]
        lines += ["", f"Threads @{th['account']['username']} - last 7 days",
                  f"Views {tt.get('views', 0)} | Likes {tt.get('likes', 0)} | Replies {tt.get('replies', 0)} | "
                  f"Reposts {tt.get('reposts', 0)} | Followers {tt.get('followers_count', 0)}"]
    except Exception as e:
        lines += ["", f"Threads: {e}"]
    return "\n".join(lines)


def ads_text():
    rows = meta_api.ads_summary(7)
    if not rows:
        return "No ad account in the DealDock business yet, so there are no ads numbers. (Read-only: the bot never runs ads.)"
    out = ["Ads - last 7 days (read-only)"]
    for r in rows:
        i = r["insights"]
        out.append(f"{r['account'].get('name', r['account']['id'])}: spend {i.get('spend', 0)} {r['account'].get('currency', '')}, "
                   f"reach {i.get('reach', 0)}, clicks {i.get('clicks', 0)}, CTR {i.get('ctr', '-')}" +
                   (f" ({i['error']})" if "error" in i else ""))
    return "\n".join(out)


# ---------- Claude jobs (auto analysis / redo / research) ----------
def claude_cmd():
    c = cfg()["claude_cmd"]
    if c and not Path(c).exists():  # the desktop app updated and moved it: take the newest copy
        found = sorted((Path(os.environ.get("APPDATA", "")) / "Claude" / "claude-code").glob("*/*/claude.exe"),
                       key=lambda p: p.stat().st_mtime, reverse=True)
        c = str(found[0]) if found else ""
    c = c or shutil.which("claude")
    if not c:
        for p in [Path.home() / ".local/bin/claude.exe", Path(os.environ.get("APPDATA", "")) / "npm/claude.cmd"]:
            if p.exists():
                return str(p)
    return c


def queue_job(title, prompt, chat, thread):
    if not cfg()["auto_claude"] or not claude_cmd():
        send(chat, f"Saved. Claude will do this next session: {title}\n(Auto mode is off or the Claude CLI isn't found.)", thread)
        return
    JOBS.append((title, prompt, chat, thread))
    send(chat, f"Queued for Claude: {title}" + (f" ({len(JOBS)} in line)" if len(JOBS) > 1 else ""), thread)


# ---------- models, usage limits, desk memory ----------
STARTED = time.time()
PAUSE = {"until": 0.0, "told": 0.0}   # Claude usage limit: workers wait until this time
LIMIT_RE = re.compile(r"hit your [^\n]{0,40}limit|usage limit|rate_limit|HTTP 429", re.I)
RESET_RE = re.compile(r"resets\s+(?:at\s+)?(\d{1,2})(?::(\d\d))?\s*([ap]m)", re.I)
CTX_RESET = 150_000      # start a fresh chat session past this many context tokens
IDLE_RESET = 6 * 3600    # ... or after 6 h without messages
DAY_RESET_HOUR = 5       # ... or once a day at 05:00


def model_for(kind):
    """chat = the orchestrator (Opus); job = button jobs (Sonnet); subagent = helpers (Sonnet). Override in
    telegram_config.json: "models": {"chat": "opus", "job": "sonnet", "subagent": "sonnet"}."""
    return (cfg().get("models") or {}).get(kind) or {"chat": "opus", "job": "sonnet", "subagent": "sonnet"}[kind]


def claude_env():
    env = os.environ.copy()
    env["CLAUDE_CODE_SUBAGENT_MODEL"] = model_for("subagent")
    return env


def limit_hit(text):
    return bool(LIMIT_RE.search(text or ""))


def reset_at(text):
    """Epoch time the usage limit resets, from 'resets 3:30pm'. Default: 30 minutes from now."""
    m = RESET_RE.search(text or "")
    now = datetime.datetime.now()
    if not m:
        return time.time() + 1800
    h = int(m.group(1)) % 12 + (12 if m.group(3).lower() == "pm" else 0)
    t = now.replace(hour=h, minute=int(m.group(2) or 0), second=0, microsecond=0)
    if t <= now:
        t += datetime.timedelta(days=1)
    return t.timestamp() + 120


def pause_for_limit(text, chat=None, thread=None):
    PAUSE["until"] = max(PAUSE["until"], reset_at(text))
    when = datetime.datetime.fromtimestamp(PAUSE["until"]).strftime("%H:%M")
    log("[limit] Claude usage limit hit, paused until", when)
    desk_db.add_event("usage limit", "", "bot", f"paused until {when}")
    if time.time() - PAUSE["told"] > 600:
        PAUSE["told"] = time.time()
        msg = f"Claude hit its usage limit. Everything waiting is kept and resumes automatically at about {when}."
        c, t = dest("control")
        send(c, msg, t)
        if chat is not None and (chat, thread) != (c, t):
            send(chat, msg, thread)


def paused():
    return time.time() < PAUSE["until"]


def topic_of_thread(chat, thread):
    return topic_key(chat, thread) or ("private" if chat > 0 else "group")


def session_fresh_needed(s):
    """True when a chat session should start over (daily at 05:00, idle 6 h, or context too big)."""
    if not isinstance(s, dict) or not s.get("sid"):
        return True
    now = datetime.datetime.now()
    boundary = now.replace(hour=DAY_RESET_HOUR, minute=0, second=0, microsecond=0)
    if now < boundary:
        boundary -= datetime.timedelta(days=1)
    return (s.get("started", 0) < boundary.timestamp() or time.time() - s.get("last", 0) > IDLE_RESET
            or s.get("ctx", 0) > CTX_RESET)


def usage_of(j):
    """(average context tokens per turn, total tokens, cost) from claude -p JSON output."""
    u = j.get("usage") or {}
    total = sum(int(u.get(k) or 0) for k in ("input_tokens", "cache_read_input_tokens", "cache_creation_input_tokens"))
    return total // max(int(j.get("num_turns") or 1), 1), total + int(u.get("output_tokens") or 0), \
        float(j.get("total_cost_usd") or 0)


TG_FORMAT = ("Telegram formatting (team rule 11 Dec, every message in every topic): plain words, short lines. "
             "Start with one short summary line. Then sections, each with a **bold title** on its own line, "
             "one blank line between sections, and '-' bullets or '1.' lists under it (one item per line, "
             "one idea per item, no long paragraphs). Put the piece name and file names in `code`. "
             "Numbered options get their number and a bold short name, then a few words. Never tables or # headings. "
             "End with a **Next** section saying what the team does now (e.g. tap a number in IG Review).")
RULES = ("You are working in the DealDock content manager at " + str(ROOT) + ". Follow its CLAUDE.md. "
         "DealDock only. Claude prepares files; never post, send, schedule, create accounts or spend money. "
         "No paid APIs. Keep the final answer under 1200 characters, for a Telegram message. " + TG_FORMAT)


JOB_HOOKS = {}   # job title -> {"start": fn(), "done": fn(output)}  (planner slots, scheduled jobs)


def job_worker():
    while True:
        if not JOBS:
            time.sleep(3)
            continue
        if paused():
            time.sleep(20)
            continue
        process_job(JOBS.pop(0))


def process_job(item):
    title, prompt, chat, thread = item
    if True:
        RUNNING["job"] = title
        model = model_for("job")
        log("[job] start", title, model)
        jid = desk_db.job_start(title, model)
        status, tokens, cost = "error", 0, 0.0
        hooks = JOB_HOOKS.get(title) or {}
        if hooks.get("start"):
            try:
                hooks["start"]()
            except Exception as e:
                log("[warn] job start hook", type(e).__name__, e)
        out = ""
        try:
            r = subprocess.run([claude_cmd(), "-p", RULES + "\n\n" + prompt, "--model", model,
                                "--output-format", "json", "--permission-mode", "acceptEdits",
                                "--allowedTools", "Read,Write,Edit,Glob,Grep,Skill,Agent,WebSearch,WebFetch,"
                                "Bash(python:*),Bash(node:*),Bash(ffmpeg:*),Bash(ffprobe:*)"],
                               cwd=ROOT, capture_output=True, text=True, encoding="utf-8", timeout=3600,
                               env=claude_env())
            is_err = False
            try:
                j = json.loads(r.stdout)
                out, is_err = (j.get("result") or "").strip(), bool(j.get("is_error"))
                _, tokens, cost = usage_of(j)
            except ValueError:
                out, is_err = (r.stdout or r.stderr or "").strip(), True
            if limit_hit(out + " " + (r.stderr or "")) and (is_err or len(out) < 300):
                JOBS.insert(0, (title, prompt, chat, thread))   # keep it; retry after the reset
                pause_for_limit(out + " " + (r.stderr or ""), chat, thread)
                status = "parked (usage limit)"
            else:
                m = re.match(r"plan idea (\w+)", title)
                kb = {"inline_keyboard": [[{"text": "Design the slides", "callback_data": f"ds|{m.group(1)}"}]]} if m else None
                send_rich(chat, f"**Done: {title}**\n\n{(out or 'No output.')[-3500:]}", thread,
                          **({"reply_markup": kb} if kb else {}))
                status = "done"
                JOB_HOOKS.pop(title, None)
                if hooks.get("done"):
                    try:
                        hooks["done"](out)
                    except Exception as e:
                        log("[warn] job done hook", type(e).__name__, e)
        except subprocess.TimeoutExpired:
            send(chat, f"Stopped after 1 hour: {title}. Finish it in a Claude session.", thread)
            status = "timeout"
        except Exception as e:
            send(chat, f"Couldn't run Claude for: {title} ({type(e).__name__}).", thread)
        desk_db.job_end(jid, status, tokens, cost)
        log("[job] end", title, status, tokens)
        if status not in ("done", "parked (usage limit)"):
            h = JOB_HOOKS.pop(title, None) or {}
            if h.get("fail"):
                try:
                    h["fail"](status)
                except Exception as e:
                    log("[warn] job fail hook", type(e).__name__, e)
        RUNNING["job"] = None


def design_job(idea, chat, thread):
    if cfg().get("codex_imagegen_thread"):
        queue_codex_art("new cover options", idea, {"idea_id": idea}, chat, thread)
        return
    queue_job(f"design slides {idea}",
              f"Idea {idea} in brands/dealdock/plan/ideas-log.md already has checked copy (its status column names the "
              "piece folder in brands/dealdock/pieces/). Run the dealdock-image-post routine up to its "
              "cover-mockups step: pick 5-6 styles with content-head/tools/style_select.py, render ONLY slide 1 in each, "
              "and write them to VIDEO/DealDock/_Content/1b Cover Picks/<piece name>/ (cover-01.png..., sheet.png, "
              "options.json). Do not build the other slides; the team picks a cover in the Review topic first. "
              "Run content-head/tools/status.py dealdock. Reply with the options.", chat, thread)


# ---------- chat with Claude (Chat topic and owners' private chats) ----------
CHATQ = []
CHAT_RULES = ("You are Claude, chatting with the DealDock team inside their Telegram content desk. Work in the DealDock "
              "content manager and follow its CLAUDE.md and the dealdock- skills, exactly as in a normal Claude session: "
              "plan, research, write, design, render, check status, answer questions. You CAN create and edit files. "
              "You never post, send, schedule, create accounts or spend money yourself: posting happens only when an "
              "owner taps Post now on a review card. New pieces copied to VIDEO/DealDock/_Content/2 Ready to Post/"
              "<Platform>/<name>/ (slide-NN.png + sheet.png) appear in the Review topic by themselves. Reply "
              "short and clear, as a chat message. " + TG_FORMAT + " Keep long copy (captions, slides) in clearly "
              "labelled blocks. "
              "If a choice is needed, ask one question. "
              "MEMORY: chat sessions restart daily, so long history is not in your context. When you need something "
              "from earlier, search the desk database: python content-head/tools/desk_db.py search \"<words>\" "
              "(also: recent <topic> 20, decisions 20, jobs 10). When the team decides something lasting (a style, a "
              "rule, a pick, a preference), save it: python content-head/tools/desk_db.py decide \"<who>: <decision>\" "
              "and also put lasting brand rules in the usual files. "
              "MODELS: you are the orchestrator; delegate research, ideation, fact-checks and reviews to the Sonnet "
              "dealdock- subagents instead of doing long searches yourself, and run at most 3 subagents at once. "
              "To show images or files in this chat, put one line per file in your reply: [[send: <absolute path>]] "
              "(files inside the DealDock content manager only, up to 10 images per message). The bot attaches them. "
              "Cover mockups go to VIDEO/DealDock/_Content/1b Cover Picks/<piece>/ (cover-NN.png, sheet.png, "
              "options.json) and appear in Review with pick buttons; they are never postable. Video style picks go to "
              "VIDEO/DealDock/_Content/1b Style Picks/<piece>/ (style.png, motion.png, mix.png, options.json). "
              "TOPICS: IG Review, Threads Review, X Review, LinkedIn Review (each piece goes to the Review topic of the platform "
              "folder it sits in), Video (style picks), Planner (weekly plan cards), Research, Reports, Control, Chat. The weekly "
              "plan lives in brands/dealdock/plan/weeks/<YYYY-Www>.json (python content-head/tools/plan_week.py list|set|add). "
              "TEAM RULE: whenever the team asks for something you made (pieces, cover options, style options, "
              "redesigns), post it to the Review topic with buttons straight away by running "
              "python content-head/tools/post_review.py piece|covers|styles <name>, then reply in chat: "
              "\"I have sent it in Review, please check.\" plus one short line on what it is. Never ask them to type "
              "a choice in chat when buttons can do it.")


MENTION_RE = re.compile(r"@claude\b", re.I)


def mention_only(chat):
    """Groups other than the content desk (e.g. the founders' chat): Claude answers only when tagged @claude.
    Override with "mention_chats": [ids] in telegram_config.json."""
    c = cfg()
    if "mention_chats" in c:
        return chat in c["mention_chats"]
    return chat < 0 and chat != c.get("group")


def replied_bot(msg):
    """The bot message this message replies to, or None. Telegram puts a forum topic's opening message in
    reply_to_message too, so that one (forum_topic_created) doesn't count as a reply."""
    r = (msg or {}).get("reply_to_message") or {}
    if r.get("from", {}).get("is_bot") and "forum_topic_created" not in r:
        return r
    return None


def reply_context(msg):
    """Text added to Claude's prompt when someone replies to a bot message, so Claude knows what they mean."""
    r = replied_bot(msg)
    if not r:
        return ""
    body = (r.get("text") or r.get("caption") or "").strip()
    kind = "photo" if r.get("photo") else "file" if r.get("document") else "media group" if r.get("media_group_id") else ""
    btns = [b.get("text", "") for row in (r.get("reply_markup") or {}).get("inline_keyboard", []) for b in row]
    note = f"\n\n[They are replying to this earlier DealDock bot message{f' (a {kind})' if kind else ''}:]\n"
    note += (body[:1500] + ("..." if len(body) > 1500 else "")) if body else "(no text)"
    if btns:
        note += "\n[It had these buttons: " + ", ".join(btns[:12]) + "]"
    return note


def is_chat_place(chat, thread, topic_of, text="", msg=None):
    if mention_only(chat):
        return bool(MENTION_RE.search(text or "")) or bool(replied_bot(msg))
    # content desk: the Chat and Control topics (Control replaces Inbox), private chats, and any reply to a bot message
    return topic_of in ("chat", "control") or chat > 0 or bool(replied_bot(msg))


SEND_RE = re.compile(r"\[\[send:\s*(.+?)\]\]")


def send_files(chat, thread, paths):
    """Send files Claude named with [[send: <path>]] in its reply. Only files inside the DealDock folder."""
    ok = []
    for p in paths:
        f = Path(p.strip().strip('"'))
        f = f if f.is_absolute() else ROOT / f
        try:
            f = f.resolve()
            if f.is_file() and ROOT.resolve() in f.parents:
                ok.append(f)
        except OSError:
            pass
    imgs = [f for f in ok if f.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp") and f.stat().st_size < 10_000_000]
    docs = [f for f in ok if f not in imgs]
    for i in range(0, len(imgs), 10):
        batch = imgs[i:i + 10]
        if len(batch) == 1:
            call("sendPhoto", {"chat_id": chat, "message_thread_id": thread, "caption": batch[0].name}, {"photo": batch[0]})
        else:
            media = [{"type": "photo", "media": f"attach://f{j}", "caption": b.name} for j, b in enumerate(batch)]
            call("sendMediaGroup", {"chat_id": chat, "message_thread_id": thread, "media": json.dumps(media)},
                 {f"f{j}": b for j, b in enumerate(batch)})
    for d in docs[:10]:
        if d.stat().st_size < 45_000_000:
            call("sendDocument", {"chat_id": chat, "message_thread_id": thread}, {"document": d})
    missing = len(paths) - len(ok)
    if missing:
        send(chat, f"({missing} file(s) couldn't be sent: not found or outside the DealDock folder.)", thread)


REFLECTED = set()   # old session ids already handed to reflect.py in this run


def reflect_enqueue(old_sid, topic, reason="bot reset"):
    """Hand an ended Claude session to the learning job (reflect.py). Silent if reflect.py isn't installed yet."""
    if not old_sid:
        return False
    try:
        import reflect
        reflect.enqueue(old_sid, None, reason, topic)
        return True
    except ImportError:
        return False
    except Exception as e:
        log("[warn] reflect.enqueue", type(e).__name__, e)
        return False


def chat_worker():
    while True:
        if not CHATQ:
            time.sleep(1)
            continue
        if paused():
            time.sleep(20)
            continue
        process_chat(CHATQ.pop(0))


def process_chat(item):
    if True:
        chat, thread, who, text, reply_id = item
        # answer as a Telegram reply to the user's message, so the thread is clear (still sends if it was deleted)
        rp = {"reply_parameters": {"message_id": reply_id, "allow_sending_without_reply": True}} if reply_id else {}
        RUNNING["chat"] = True
        key = f"{chat}:{thread or 0}"
        topic = topic_of_thread(chat, thread)
        st = jload(STATE, {})
        sess = st.get("chat_sessions", {}).get(key)
        fresh = session_fresh_needed(sess)
        sid = None if fresh else sess["sid"]
        if fresh and isinstance(sess, dict) and sess.get("sid") and sess["sid"] not in REFLECTED:
            REFLECTED.add(sess["sid"])   # the old session ended: let the learning job read it
            reflect_enqueue(sess["sid"], topic)
        # fresh session: a short brief from the desk database instead of the whole old conversation
        prompt = f"[{who}]: {text}"
        if fresh:
            prompt = desk_db.brief(chat, thread) + "\n\n[New message]\n" + prompt
        desk_db.add_message(chat, thread, topic, who, "user", text)
        stop = threading.Event()

        def typing():
            while not stop.is_set():
                call("sendChatAction", {"chat_id": chat, "message_thread_id": thread, "action": "typing"})
                stop.wait(4)
        threading.Thread(target=typing, daemon=True).start()
        args = [claude_cmd(), "-p", prompt, "--model", model_for("chat"), "--output-format", "json",
                "--append-system-prompt", CHAT_RULES, "--permission-mode", "acceptEdits",
                "--allowedTools", "Read,Write,Edit,Glob,Grep,Skill,Agent,WebSearch,WebFetch,TodoWrite,"
                "Bash(python:*),Bash(node:*),Bash(ffmpeg:*),Bash(ffprobe:*),Bash(npx:*)"]
        if sid:
            args += ["--resume", sid]
        limited = False
        try:
            r = subprocess.run(args, cwd=ROOT, capture_output=True, text=True, encoding="utf-8", timeout=3600,
                               env=claude_env())
            is_err, ctx = False, 0
            try:
                j = json.loads(r.stdout)
                out, new_sid, is_err = (j.get("result") or "").strip(), j.get("session_id"), bool(j.get("is_error"))
                ctx, _, _ = usage_of(j)
            except ValueError:
                out, new_sid, is_err = (r.stdout or r.stderr).strip(), None, True
            if limit_hit(out + " " + (r.stderr or "")) and (is_err or len(out) < 300):
                limited = True
                CHATQ.insert(0, item)  # keep the message; answer it after the reset
                pause_for_limit(out + " " + (r.stderr or ""), chat, thread)
            else:
                def upd(st):
                    ss = st.setdefault("chat_sessions", {})
                    if new_sid:
                        old = ss.get(key) if isinstance(ss.get(key), dict) and not fresh else {}
                        ss[key] = {"sid": new_sid, "started": old.get("started", time.time()) if old else time.time(),
                                   "last": time.time(), "ctx": ctx}
                    elif sid:
                        ss.pop(key, None)  # old session gone: start fresh next time
                state_update(upd)
            out = out or "(No reply. Try again, or /new to start a fresh chat.)"
        except subprocess.TimeoutExpired:
            out = "That took over an hour, so I stopped. Ask me to continue."
        except Exception as e:
            out = f"Couldn't reach Claude ({type(e).__name__}: {e})."
        stop.set()
        if limited:
            RUNNING["chat"] = False
            return
        desk_db.add_message(chat, thread, topic, "Claude", "claude", out)
        files = SEND_RE.findall(out)
        out = SEND_RE.sub("", out).strip() or "Here you go:"
        send_rich(chat, out, thread, **rp)
        if files:
            try:
                send_files(chat, thread, files)
            except Exception as e:
                log("[warn] send_files", type(e).__name__, e)
                send(chat, f"Couldn't attach the files ({type(e).__name__}).", thread)
        RUNNING["chat"] = False


# ---------- self-restart: picks up code changes without anyone touching the PC ----------
CODE_MTIME = Path(__file__).stat().st_mtime
RESTART_VBS = HERE / "restart_bot.vbs"


def idle():
    return not RUNNING.get("job") and not JOBS and not RUNNING.get("chat") and not CHATQ


def restart_self(reason):
    log("restarting:", reason)
    subprocess.Popen(["wscript.exe", str(RESTART_VBS), "3"], creationflags=getattr(subprocess, "DETACHED_PROCESS", 0))


def code_changed():
    try:
        return Path(__file__).stat().st_mtime != CODE_MTIME
    except OSError:
        return False


def ask_claude(chat, thread, user, text, msg=None):
    """Queue a chat turn for Claude. If msg replies to a bot message, the quoted original goes with it and
    Claude's answer is sent as a reply to msg."""
    reply_id = (msg or {}).get("message_id")
    rp = {"reply_parameters": {"message_id": reply_id, "allow_sending_without_reply": True}} if reply_id else {}
    if not is_owner(user):
        send(chat, "Only the owners can chat with Claude here.", thread, **rp)
        return
    if not claude_cmd():
        send(chat, "Claude isn't available on the PC right now.", thread, **rp)
        return
    CHATQ.append((chat, thread, who_of(user), text + reply_context(msg), reply_id))
    if paused():
        send(chat, f"Got it. Claude is paused for its usage limit until about "
                   f"{datetime.datetime.fromtimestamp(PAUSE['until']):%H:%M}; I'll answer then.", thread, **rp)
    elif len(CHATQ) > 1:
        send(chat, f"Got it ({len(CHATQ)} in line).", thread, **rp)


# ---------- reels, voice, insights ----------
def save_reel(msg, chat, thread):
    user = msg.get("from", {})
    note = (msg.get("caption") or msg.get("text") or "").strip()
    folder = REELS / f"{datetime.datetime.now():%Y-%m-%d_%H%M%S}"
    folder.mkdir(parents=True, exist_ok=True)
    media = msg.get("video") or (msg.get("document") if "video" in (msg.get("document") or {}).get("mime_type", "") else None)
    got = None
    if media:
        got = download(media["file_id"], folder / "reel.mp4")
        if not got:
            send(chat, "That video is over Telegram's 20 MB bot limit. Send a link to it instead.", thread)
            shutil.rmtree(folder, ignore_errors=True)
            return
    links = LINK_RE.findall(note)
    if links:
        (folder / "link.txt").write_text("\n".join(links), encoding="utf-8")
        if not got:
            try:  # free, no Instagram API; public posts only; for study, never reposted
                subprocess.run([sys.executable, "-m", "yt_dlp", "-q", "-f", "mp4/best", "--max-filesize", "100M",
                                "-o", str(folder / "reel.%(ext)s"), links[0]], timeout=300, capture_output=True)
                got = next(folder.glob("reel.*"), None)
            except Exception as e:
                log("[warn] yt-dlp", e)
    (folder / "note.txt").write_text(f"From: {who_of(user)}\nNote: {LINK_RE.sub('', note).strip() or '-'}\n"
                                     f"Links: {', '.join(links) or '-'}\n", encoding="utf-8")
    rel = folder.relative_to(ROOT)
    note_inbox(f"Reel saved: `{rel}` ({'video' if got else 'link only'}) from {who_of(user)}")
    if not got:
        send(chat, f"Saved the link (couldn't download the video, maybe private). Claude can still look at it.\n{rel}", thread)
    else:
        send(chat, f"Reel saved.\n{rel}", thread)
    send(chat, "Saved on the PC (no Claude used). Want Claude to study it?", thread,
         reply_markup={"inline_keyboard": [[{"text": "Analyse with Claude", "callback_data": f"ar|{folder.name}"}]]})


def analyse_reel(name, chat, thread):
    folder = REELS / name
    note = (folder / "note.txt").read_text(encoding="utf-8") if (folder / "note.txt").exists() else "-"
    queue_job(f"analyse reel {name}",
              f"Analyse the reel in {folder} for DealDock (use the watch-video skill on the video if present, "
              f"else open the link). Team note: {note}. Write {folder}/analysis.md with: hook in "
              "the first 3 s, structure, pacing, on-screen text, sound, why it works, and 3 things DealDock could "
              "borrow (never copy). Then reply with a short summary.", chat, thread)


def voice_note(msg, chat, thread):
    user = msg.get("from", {})
    folder = REELS.parent / "Voice notes"
    f = download((msg.get("voice") or msg.get("audio"))["file_id"],
                 folder / f"{datetime.datetime.now():%Y-%m-%d_%H%M%S}.ogg")
    if not f:
        send(chat, "Couldn't download that voice note.", thread)
        return
    send(chat, "Got it, transcribing...", thread)

    def work():
        try:
            from faster_whisper import WhisperModel
            import numpy as np
            # decode with ffmpeg ourselves: faster-whisper's own decoder breaks on PyAV 14+ ("metadata_errors")
            pcm = subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-i", str(f), "-f", "s16le",
                                  "-ac", "1", "-ar", "16000", "-"], capture_output=True, timeout=300).stdout
            audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768.0
            model = WhisperModel("base", device="cpu", compute_type="int8")
            segs, _ = model.transcribe(audio)
            text = " ".join(s.text.strip() for s in segs).strip()
        except Exception as e:
            log("[warn] whisper", e)
            text = ""
        if not text:
            send(chat, "Couldn't transcribe it. The file is saved for Claude.", thread)
            return
        f.with_suffix(".txt").write_text(text, encoding="utf-8")
        key = (chat, user.get("id"))
        topic_of = topic_key(chat, thread)
        if key not in WAITING and is_chat_place(chat, thread, topic_of, msg=msg):
            send(chat, f'You said: "{text[:500]}"', thread,
                 reply_parameters={"message_id": msg["message_id"], "allow_sending_without_reply": True})
            ask_claude(chat, thread, user, text, msg)
            return
        if key in WAITING and WAITING[key][0] == "own":
            _, piece, _ = WAITING.pop(key)
            log_row(piece, "change request", who_of(user), text)
            send(chat, f'Saved change request for {piece}:\n"{text[:600]}"\nAdd more, or tap Done to send it all to Claude in one go.',
                 thread, reply_markup=fix_keyboard(piece))
        else:
            note_inbox(f"Voice note from {who_of(user)}: {text}")
            send(chat, f'Transcribed and saved for Claude:\n"{text[:1500]}"', thread)
    threading.Thread(target=work, daemon=True).start()


def insights_photo(msg, chat, thread):
    INSIGHTS.mkdir(parents=True, exist_ok=True)
    ph = msg["photo"][-1]
    f = download(ph["file_id"], INSIGHTS / f"telegram_{datetime.datetime.now():%Y-%m-%d_%H%M%S}.jpg")
    send(chat, "Insights screenshot saved." if f else "Couldn't save that photo.", thread)
    if f:
        note_inbox(f"Insights screenshot: `{f.relative_to(ROOT)}`")


ALBUMS = {}   # media_group_id -> {"paths": [...], "caption": str, ...}


def chat_image(msg, chat, thread, user, change_for=None):
    """Save a photo locally, then pass its path to Claude (chat) or to a piece's change list.
    Albums (several photos at once) are collected for 3 s and sent as one Claude run."""
    folder = ROOT / "VIDEO" / "DealDock" / "_Content" / "Chat images"
    folder.mkdir(parents=True, exist_ok=True)
    fid = msg["photo"][-1]["file_id"] if msg.get("photo") else msg["document"]["file_id"]
    ext = ".jpg" if msg.get("photo") else (Path(msg["document"].get("file_name") or "x.png").suffix or ".png")
    f = download(fid, folder / f"{datetime.datetime.now():%Y-%m-%d_%H%M%S}_{msg['message_id']}{ext}")
    if not f:
        send(chat, "Couldn't save that image (Telegram bots can't fetch files over 20 MB).", thread)
        return
    cap = (msg.get("caption") or "").strip()
    gid = msg.get("media_group_id")
    if gid:
        with LOCK:
            new = gid not in ALBUMS
            a = ALBUMS.setdefault(gid, {"paths": [], "caption": ""})
            a["paths"].append(str(f))
            a["caption"] = a["caption"] or cap
        if not new:
            return
        time.sleep(3)  # wait for the rest of the album
        with LOCK:
            a = ALBUMS.pop(gid)
        paths, cap = a["paths"], a["caption"]
    else:
        paths = [str(f)]
    listing = "\n".join(f"- {p}" for p in paths)
    if change_for:
        WAITING.pop((chat, user.get("id")), None)
        note = (cap + " " if cap else "") + "(see image: " + ", ".join(paths) + ")"
        log_row(change_for, "change request", who_of(user), note)
        send(chat, f"Image saved as a change request for {change_for}. Add more, or tap Done to send it all to Claude.",
             thread, reply_markup=fix_keyboard(change_for))
        return
    text = (cap or "Look at this image and tell me what you think.") + \
        f"\n\n[The user sent {len(paths)} image(s). Open each with the Read tool:]\n{listing}"
    ask_claude(chat, thread, user, text, msg)


def picked(name):
    """Change requests for a piece since its last 'needs changes', minus any removed."""
    rows = [r for r in verdicts() if r[1] == name]
    start = max([i for i, r in enumerate(rows) if r[2] == "needs changes"] or [-1])
    out = []
    for r in rows[start + 1:]:
        if r[2] == "change request" and r[4] and r[4] not in out:
            out.append(r[4])
        elif r[2] == "change removed" and r[4] in out:
            out.remove(r[4])
    return out


def fix_keyboard(name):
    sel = picked(name)
    kb = [[{"text": ("✅ " if label in sel else "") + label, "callback_data": f"q|{code}|{name}"[:64]}
           for code, label in QUICK[i:i + 2]] for i in range(0, len(QUICK), 2)]
    own = [x for x in sel if x not in dict(QUICK).values()]
    kb.append([{"text": "Type my own" + (f" ({len(own)} saved)" if own else ""), "callback_data": f"own|{name}"[:64]},
               {"text": f"Done, redo it ({len(sel)})" if sel else "Done, redo it", "callback_data": f"go|{name}"[:64]}])
    return {"inline_keyboard": kb}


def edit_keyboard(msg, markup):
    call("editMessageReplyMarkup", {"chat_id": msg["chat"]["id"], "message_id": msg["message_id"],
                                     "reply_markup": markup})


def queue_redo(piece, chat, thread):
    if cfg().get("codex_imagegen_thread"):
        requests = picked(piece)
        if not requests:
            send(chat, f"No changes picked for {piece} yet.", thread)
            return
        queue_codex_art("revision", piece, {"requests": requests}, chat, thread)
        return
    reqs = picked(piece)
    if not reqs:
        send(chat, f"No changes picked for {piece} yet.", thread)
        return
    queue_job(f"redo {piece}",
              f"The team asked for changes to the DealDock piece '{piece}' (in VIDEO/DealDock/_Content/2 Ready to Post). "
              f"Requests, newest last: {reqs[-6:]}. Find its source in brands/dealdock/pieces/, apply the requests "
              "following the dealdock-image-post rules (style rules, memory rules, text checks), re-render, and copy the "
              "publish folder to Ready to Post as a new folder with the next -vN suffix. Don't delete the old one. "
              "Run content-head/tools/status.py dealdock. Reply with what you changed.", chat, thread)


# ---------- handlers ----------
def end_chat_session(chat, thread):
    """/new: forget the topic's Claude session, and hand the old one to the learning job."""
    st = jload(STATE, {})
    old = st.get("chat_sessions", {}).pop(f"{chat}:{thread or 0}", None)
    jsave(STATE, st)
    if isinstance(old, dict) and old.get("sid") and old["sid"] not in REFLECTED:
        REFLECTED.add(old["sid"])
        reflect_enqueue(old["sid"], topic_of_thread(chat, thread))


def handle_message(msg):
    chat = msg["chat"]["id"]
    thread = msg.get("message_thread_id") if msg.get("is_topic_message") else None
    user = msg.get("from", {})
    text = (msg.get("text") or "").strip().replace("／", "/")
    cmd = text.split()[0].split("@")[0].lower() if text.startswith("/") else ""
    arg = text.split(maxsplit=1)[1].strip() if cmd and len(text.split()) > 1 else ""
    ok = chat in allowed()
    if cmd == "/start":
        send(chat, WELCOME + ("\n\n" + HELP if ok else ""), thread)
        if not ok:
            log(f"[info] /start from chat {chat} ({msg['chat'].get('type')}). Allow with: "
                f"python content-head/tools/telegram_bot.py allow {chat}")
        return
    if not ok:
        log(f"[info] message from not-allowed chat {chat} ({msg['chat'].get('type')})")
        return

    key = (chat, user.get("id"))
    topic_of = topic_key(chat, thread)

    # founders' chat and other side groups: stay silent unless someone tags @claude (or replies to the bot)
    if mention_only(chat):
        said = text or msg.get("caption") or ""
        if not is_chat_place(chat, thread, topic_of, said, msg):
            return
        if msg.get("photo") or (msg.get("document") and msg["document"].get("mime_type", "").startswith("image/")):
            msg["caption"] = MENTION_RE.sub("", msg.get("caption") or "").strip()
            threading.Thread(target=chat_image, args=(msg, chat, thread, user), daemon=True).start()
            return
        if cmd == "/new":
            end_chat_session(chat, thread)
            send(chat, "Fresh chat started.", thread)
            return
        q = MENTION_RE.sub("", text).strip()
        if q:
            ask_claude(chat, thread, user, q, msg)
        else:
            send(chat, "Yes? Tag me with your question, e.g. @claude what's pending today?", thread)
        return

    # media first
    if msg.get("voice") or msg.get("audio"):
        voice_note(msg, chat, thread)
        return
    cap = (msg.get("caption") or "").lower()
    if msg.get("video") or (msg.get("document") and "video" in msg["document"].get("mime_type", "")):
        save_reel(msg, chat, thread)
        return
    is_img_doc = msg.get("document") and msg["document"].get("mime_type", "").startswith("image/")
    if msg.get("photo") or is_img_doc:
        if topic_of == "reports" or "insight" in cap:
            insights_photo(msg, chat, thread)
        elif key in WAITING and WAITING[key][0] == "own":
            threading.Thread(target=chat_image, args=(msg, chat, thread, user, WAITING[key][1]), daemon=True).start()
        elif is_chat_place(chat, thread, topic_of, msg=msg):
            threading.Thread(target=chat_image, args=(msg, chat, thread, user), daemon=True).start()
        return
    if not cmd and LINK_RE.search(text) and key not in WAITING:
        save_reel(msg, chat, thread)
        return

    if cmd == "/cancel":
        send(chat, "Cancelled." if WAITING.pop(key, None) else "Nothing to cancel.", thread)
        return
    if not cmd and text and key in WAITING:
        mode, piece, _ = WAITING.pop(key)
        if mode == "own":
            log_row(piece, "change request", who_of(user), text)
            send(chat, f'Saved: "{text[:300]}" ({piece}). Add more, or tap Done to send it all to Claude in one go.',
                 thread, reply_markup=fix_keyboard(piece))
        elif mode == "posted":
            link = (LINK_RE.search(text) or re.search(r"https?://\S+", text))
            log_row(piece, "posted", who_of(user), text)
            slot = plan_week.sync_piece(piece, "posted", link.group(0) if link else None)
            send(chat, f"Marked as posted: {piece}\n{text[:200]}\nClaude will log it in the calendar and track results."
                 + (f"\nPlan slot {slot['id']} is now posted." if slot else ""), thread)
            note_inbox(f"posted {piece} {text}")
        return
    if cmd == "/new" and is_chat_place(chat, thread, topic_of):
        end_chat_session(chat, thread)
        send(chat, "Fresh chat started. What do you want to work on?", thread)
        return
    if not cmd and text and is_chat_place(chat, thread, topic_of, msg=msg):
        ask_claude(chat, thread, user, text, msg)
        return
    if not cmd:
        return

    if cmd == "/help":
        send(chat, HELP, thread)
    elif cmd == "/status":
        send(chat, section("Waiting on you") + "\n\n" + section("Ready to post"), thread)
    elif cmd in ("/pending", "/ready"):
        send(chat, section("Waiting on you" if cmd == "/pending" else "Ready to post"), thread)
    elif cmd == "/summary":
        send_rich(chat, daily_summary(), thread)
    elif cmd == "/latest":
        ps = pieces()
        card(chat, ps[0], thread) if ps else send(chat, "Nothing in Ready to Post yet.", thread)
    elif cmd == "/pieces":
        ps = pieces()[:12]
        if not ps:
            send(chat, "Nothing in Ready to Post yet.", thread)
            return
        mark = {"approved": "OK ", "needs changes": "FIX ", "posted": "LIVE "}
        kb = [[{"text": f"{mark.get(last_verdict(p.parent.name), '')}{p.parent.parent.name}: {p.parent.name}"[:60],
                "callback_data": f"v|{p.parent.name}"[:64]}] for p in ps]
        send(chat, "Ready to post. Tap one to review it:", thread, reply_markup={"inline_keyboard": kb})
    elif cmd == "/ideas":
        ideas = open_ideas()
        if not ideas:
            send(chat, "No open ideas to vote on. Ask Claude for new ones.", thread)
            return
        for i in random.sample(ideas, min(5, len(ideas))):
            kb = [[{"text": "👍", "callback_data": f"iu|{i['id']}"}, {"text": "👎", "callback_data": f"id|{i['id']}"},
                   {"text": "Make this", "callback_data": f"im|{i['id']}"}]]
            send_rich(chat, idea_vote_text(i), thread, reply_markup={"inline_keyboard": kb})
    elif cmd == "/feedback":
        rows = verdicts()[-10:]
        if not rows:
            send(chat, "No feedback yet.", thread)
            return
        lines = [f"{r[0][5:16].replace('T', ' ')}  {r[2]}  {r[1]}" + (f'\n   "{r[4][:120]}"' if r[4] else "")
                 + (f"  ({r[3]})" if r[3] else "") for r in rows]
        send(chat, "Latest feedback:\n\n" + "\n".join(lines), thread)
    elif cmd in ("/insights", "/ads"):
        if not meta_api or not meta_api.meta_token():
            send(chat, "Meta isn't connected on this PC.", thread)
            return
        send(chat, "Fetching from Meta...", thread)

        def work():
            try:
                send(chat, insights_text() if cmd == "/insights" else ads_text(), thread)
            except Exception as e:
                send(chat, f"Couldn't fetch: {e}", thread)
        threading.Thread(target=work, daemon=True).start()
    elif cmd == "/jobs":
        send(chat, (f"Working on: {RUNNING['job']}\n" if RUNNING["job"] else "Nothing running.\n") +
             (f"In line: {', '.join(j[0] for j in JOBS)}" if JOBS else ""), thread)
    elif cmd == "/health":
        send_rich(chat, health_text(), thread)
    elif cmd == "/roadmap":
        send(chat, roadmap_text(), thread)
    elif cmd == "/plan":
        if not is_owner(user):
            send(chat, "Only the owners can plan the week.", thread)
            return
        plan_command(chat, thread, arg)
    elif cmd == "/restart":
        if not is_owner(user):
            send(chat, "Only the owners can restart the bot.", thread)
            return
        if not idle():
            send(chat, "Claude is busy with a job or chat. Try /restart again when it's done.", thread)
            return
        send(chat, "Restarting the bot. Back in about 10 seconds.", thread)
        restart_self(f"/restart by {who_of(user)}")
    elif cmd == "/settopic":
        if not is_owner(user):
            send(chat, "Only the owner can set topics.", thread)
            return
        key = canon(arg)
        if key not in CANON_TOPICS or not thread:
            send(chat, "Use this inside a topic: /settopic " + " | ".join(CANON_TOPICS), thread)
            return
        c = jload(CONFIG, {})
        tp = c.setdefault("topics", {})
        for a, target in aliases().items():   # drop an old alias entry so one topic key has one place
            if target == key:
                tp.pop(a, None)
        tp[key] = {"chat": chat, "thread": thread}
        c["group"] = chat
        jsave(CONFIG, c)
        send(chat, f"This topic is now: {key}" + (f" (also answers to {arg})" if arg.lower() != key else ""), thread)
    else:
        send(chat, "I don't know that one.\n\n" + HELP, thread)


def handle_callback(cb):
    msg = cb["message"]
    chat = msg["chat"]["id"]
    thread = msg.get("message_thread_id") if msg.get("is_topic_message") else None
    if chat not in allowed():
        answer(cb)
        return
    action, name = cb["data"].split("|", 1)
    user = cb["from"]
    who = who_of(user)
    owner = is_owner(user)
    if action in ("iu", "id", "im"):
        verdict = {"iu": "idea up", "id": "idea down", "im": "idea make"}[action]
        log_row(name, verdict, who)
        answer(cb, {"iu": "Liked", "id": "Noted: skip it", "im": "Queued for making"}[action])
        if action == "im":
            queue_job(f"plan idea {name}", f"The team picked idea {name} from brands/dealdock/plan/ideas-log.md. "
                      "Write its script or carousel copy with the dealdock-script-writer rules (3 hooks, checks). "
                      "Save it in the usual place and reply with the hook options.", chat, thread)
        return
    if action in ("ar", "cw"):
        if not owner:
            answer(cb, "Only the owners can start Claude jobs.")
            return
        answer(cb, "Queued for Claude")
        edit_keyboard(msg, {"inline_keyboard": []})
        if action == "ar":
            analyse_reel(name, chat, thread)
        else:
            queue_job("weekly competitor watch", "Run the dealdock-competitor-watch routine for Instagram "
                      "(brand=dealdock). Update competitors.md. Reply with the 5 most useful findings.", chat, thread)
        return
    if action in ("sp", "sf", "sn"):
        handle_style_cb(cb, msg, chat, thread, action, name, who, owner)
        return
    if action == "ct":
        answer(cb, "Sending the text")
        copy_text(chat, name, thread)
        return
    if action == "pl":
        handle_plan_cb(cb, msg, chat, thread, name, who, owner)
        return
    if action == "rp":
        handle_proposal_cb(cb, msg, chat, thread, name, who, owner)
        return
    if action == "pr":   # owner: "it's not on the account, let me retry" after an unfinished attempt
        if not owner:
            answer(cb, "Only the owners can post.")
            return
        plat, h8, name = name.split("|", 2)
        rows = desk_db.q("SELECT content_hash FROM publish_attempts WHERE piece=? AND platform=? AND content_hash LIKE ? "
                         "AND status!='abandoned'", (name, PLAT_CODE.get(plat, plat), h8 + "%"))
        for (h,) in rows:
            desk_db.attempt_abandon(name, PLAT_CODE.get(plat, plat), h)
        log_row(name, "post retry allowed", who, plat)
        answer(cb, "OK, you can post again")
        edit_keyboard(msg, {"inline_keyboard": []})
        send(chat, f"Retry allowed for {name} on {PLAT_LABEL.get(plat, plat)}. Open Post now again.", thread)
        return
    if action in ("cp", "cf", "cn"):
        if action == "cf":
            answer(cb, "Sending the covers...")
            cover_full(chat, name, thread)
            return
        if action == "cp":
            n, name = name.split("|", 1)
            if not owner:
                log_row(name, "cover vote", who, f"option {n}")
                answer(cb, f"Vote saved: option {n}. An owner confirms the pick.")
                return
            log_row(name, "cover pick", who, f"option {n}")
            answer(cb, f"Picked option {n}")
            edit_keyboard(msg, {"inline_keyboard": []})
            send(chat, f"{who} picked cover {n} for {name}. Sending the selected design to the artwork builder.", thread)
            build_from_cover(name, n, chat, thread)
            return
        if not owner:
            log_row(name, "cover vote", who, "none of these")
            answer(cb, "Vote saved. An owner confirms.")
            return
        log_row(name, "cover reject", who)
        answer(cb, "New options coming")
        edit_keyboard(msg, {"inline_keyboard": []})
        retry_covers(name, chat, thread)
        return
    if action == "ds":
        if not owner:
            answer(cb, "Only the owners can start a design.")
            return
        answer(cb, "Designing")
        design_job(name, chat, thread)
        return
    if action in ("pn", "px", "pc", "pa", "pg"):
        if not owner:
            answer(cb, "Only the owners can post.")
            return
        if action == "pc":
            answer(cb, "Cancelled")
            edit_keyboard(msg, {"inline_keyboard": []})
            send(chat, f"Not posted: {name}", thread)
        elif action == "pa":
            if not find_piece(name):
                answer(cb, "Not in Ready to Post any more.")
                return
            log_row(name, "approved", who)
            approve_piece(name, who)
            answer(cb, "Approved")
            edit_keyboard(msg, {"inline_keyboard": []})
            send(chat, f"Approved by {who}: {name}", thread)
            post_now_menu(chat, name, thread, who)
        elif action == "pn":
            answer(cb)
            post_now_menu(chat, name, thread, who)
        elif action == "px":
            where, name = name.split("|", 1)
            if not find_piece(name) or last_verdict(name) != "approved" or where not in PLAT_LABEL:
                answer(cb, "Not approved or not in Ready to Post.")
                return
            answer(cb)
            edit_keyboard(msg, {"inline_keyboard": []})
            post_preview(chat, where, name, thread)
        else:  # pg: confirmed after seeing the caption. Callback: where | hash prefix | piece
            bits = name.split("|", 2)
            if len(bits) < 3 or bits[0] not in PLAT_LABEL or not re.fullmatch(r"[0-9a-f]{8}", bits[1]):
                answer(cb, "Old button. Open Post now again.")
                edit_keyboard(msg, {"inline_keyboard": []})
                return
            where, h8, name = bits
            if not find_piece(name) or last_verdict(name) != "approved":
                answer(cb, "Not approved or not in Ready to Post.")
                return
            if content_hash(name, where)[:8] != h8:
                answer(cb, "The files changed. Approve again.")
                edit_keyboard(msg, {"inline_keyboard": []})
                reapprove_prompt(chat, name, thread, "its caption or slides changed after you previewed it")
                return
            problem = approval_problem(name, where)
            if problem:
                answer(cb, "Approval needed.")
                edit_keyboard(msg, {"inline_keyboard": []})
                reapprove_prompt(chat, name, thread, problem)
                return
            answer(cb, "Posting...")
            edit_keyboard(msg, {"inline_keyboard": []})
            threading.Thread(target=do_publish, args=(where, name, chat, thread, who), daemon=True).start()
        return
    sheet = find_piece(name) if action not in ("q",) else None
    if action in ("v", "all", "pack") and not sheet and action != "pack":
        answer(cb, "That piece isn't in Ready to Post any more.")
        return
    if action == "v":
        answer(cb)
        card(chat, sheet, thread)
    elif action == "all":
        answer(cb, "Sending the slides...")
        all_slides(chat, sheet, thread)
    elif action == "pack":
        answer(cb)
        post_pack(chat, name, thread)
    elif action == "ok":
        if not owner:
            log_row(name, "suggest approve", who)
            answer(cb, "Thanks! Only the owner can approve; your vote is saved.")
            return
        log_row(name, "approved", who)
        approve_piece(name, who)
        WAITING.pop((chat, user["id"]), None)
        answer(cb, "Approved")
        send(chat, f"Approved by {who}: {name}", thread)
        post_pack(chat, name, thread)
    elif action == "posted":
        if not owner:
            answer(cb, "Only the owner can mark posts as live.")
            return
        WAITING[(chat, user["id"])] = ("posted", name, thread)
        answer(cb)
        send(chat, f"Paste the live link for {name}. /cancel to skip.", thread,
             reply_markup={"force_reply": True, "selective": True})
    elif action == "fix":
        log_row(name, "needs changes", who)
        answer(cb, "What should change?")
        send(chat, f"{who}, what should change in {name}?\nTap one or more (a tick shows it's saved), or type your own "
                   "(text or voice note). Then tap Done, redo it.", thread, reply_markup=fix_keyboard(name))
    elif action == "q":
        code, name = name.split("|", 1)
        label = dict(QUICK).get(code, code)
        if label in picked(name):
            log_row(name, "change removed", who, label)
            answer(cb, f"Removed: {label}")
        else:
            log_row(name, "change request", who, label)
            answer(cb, f"Saved: {label}")
        edit_keyboard(msg, fix_keyboard(name))
    elif action == "own":
        WAITING[(chat, user["id"])] = ("own", name, thread)
        answer(cb)
        send(chat, f"{who}, type or say (voice note) what should change in {name}. /cancel to skip.", thread,
             reply_markup={"force_reply": True, "selective": True})
    elif action == "go":
        reqs = picked(name)
        if not reqs:
            answer(cb, "Pick at least one change first (or Type my own).")
            return
        answer(cb, "Sending to Claude")
        edit_keyboard(msg, {"inline_keyboard": []})
        send(chat, f"Redo requested by {who} for {name}:\n- " + "\n- ".join(reqs), thread)
        queue_redo(name, chat, thread)


# ---------- schedule: ready pings, morning summary, reminders, weekly research ----------
def daily_summary():
    """Morning brief in Markdown (send with send_rich). Calm layout: few words per line, air between blocks,
    details live in /pending, /pieces and /health instead of here."""
    ps = pieces()
    now = time.time()
    unreviewed = [p.parent.name for p in ps if not last_verdict(p.parent.name)]
    stale = [p.parent.name for p in ps if not last_verdict(p.parent.name) and now - p.stat().st_mtime > 2 * 86400]
    approved = [p.parent.name for p in ps if last_verdict(p.parent.name) == "approved"]
    gap = ["", "⠀", ""]  # blank-looking line (Braille blank) so Telegram keeps a double gap between sections
    lines = [f"☀️ **Good morning · {datetime.date.today():%a %d %b}**"] + gap
    today = plan_today_lines()
    if today:
        lines += today + gap
    todo = waiting_lines()
    lines += [f"**Your to-do ({len(todo)})**" if todo else "**Your to-do**", ""]
    lines += [f"{i}. {t}" for i, t in enumerate(todo, 1)] or ["Nothing. You're clear."]
    lines += gap + ["**Review**", ""]
    if unreviewed:
        old = f", {len(stale)} older than 2 days" if stale else ""
        lines.append(f"{len(unreviewed)} pieces waiting{old}")
        lines.append("Open /pieces to check them")
    else:
        lines.append("All checked ✓")
    if approved:
        lines += gap + [f"**Ready to post ({len(approved)})**", ""] + [f"- `{n}`" for n in approved[:5]]
    if paused():
        lines += gap + [f"*Claude is paused for the usage limit until "
                      f"{datetime.datetime.fromtimestamp(PAUSE['until']):%H:%M}*"]
    return "\n".join(lines)


def waiting_lines():
    """'Waiting on you' from the status file as short to-do lines (full steps stay in /pending)."""
    body = section("Waiting on you").split("\n\n", 1)[-1]
    items = [l[2:].strip() for l in body.splitlines() if l.startswith("- ")]
    voices, out = [], []
    for it in items:
        m = re.match(r"Record the voice-over for (\S+?):", it)
        if m:
            voices.append(m.group(1))
            continue
        m = re.match(r"Review (.+?): ", it)
        if m:
            out.append(f"Watch the video \"{m.group(1)}\"")
            continue
        if it.startswith("LinkedIn account:"):
            out.append("Create the LinkedIn page")
            continue
        line = re.sub(r"\s*\(.*", "", it.split(". ")[0])
        out.append(line if len(line) <= 70 else line[:70].rsplit(" ", 1)[0] + "…")
    if voices:
        out.insert(0, f"Record {len(voices)} voice-over{'s' if len(voices) > 1 else ''} (see /pending)")
    return out


def recent_warnings(hours=24):
    cut = (datetime.datetime.now() - datetime.timedelta(hours=hours)).strftime("%Y-%m-%d %H:%M:%S")
    try:
        lines = LOG.read_text(encoding="utf-8", errors="replace").splitlines()[-3000:]
    except OSError:
        return 0, 0
    w = [l for l in lines if l[:19] >= cut and "[warn" in l]
    net = sum(1 for l in w if "network" in l or "URLError" in l)
    return net, len(w) - net


def health_line():
    net, other = recent_warnings()
    lim = f" | paused for usage limit until {datetime.datetime.fromtimestamp(PAUSE['until']):%H:%M}" if paused() else ""
    return (f"Health: bot up {(time.time() - STARTED) / 3600:.0f} h | jobs waiting {len(JOBS)} | chats waiting "
            f"{len(CHATQ)} | last 24 h: {net} network drops, {other} other warnings{lim}")


def health_text():
    net, other = recent_warnings()
    up = time.time() - STARTED
    out = [f"**Bot health** ({datetime.datetime.now():%d %b %H:%M})",
           f"- Up for {int(up // 3600)} h {int(up % 3600 // 60)} min (since {datetime.datetime.fromtimestamp(STARTED):%d %b %H:%M})",
           f"- Claude: chat on {model_for('chat')}, jobs on {model_for('job')}, helpers on {model_for('subagent')}",
           f"- Running: {RUNNING.get('job') or 'no job'}{' + a chat reply' if RUNNING.get('chat') else ''}",
           f"- Waiting: {len(JOBS)} job(s), {len(CHATQ)} chat message(s)"]
    if paused():
        out.append(f"- **Paused**: usage limit, resumes about {datetime.datetime.fromtimestamp(PAUSE['until']):%H:%M}")
    out.append(f"- Last 24 h: {net} network drops (PC asleep/offline), {other} other warnings")
    try:
        rows = desk_db.jobs(5)
        if rows:
            out.append("**Last jobs**")
            out += [f"- {r[1]} ({r[2]}): {r[3]}, {r[6] or 0:,} tokens" for r in rows]
    except Exception:
        pass
    st = jload(STATE, {})
    sess = st.get("chat_sessions", {})
    if sess:
        out.append("**Chat sessions**")
        for k, s in sess.items():
            c, t = k.split(":")
            name = topic_of_thread(int(c), int(t) or None)
            if isinstance(s, dict):
                out.append(f"- {name}: {s.get('ctx', 0) // 1000}K context, "
                           f"{'resets on next message' if session_fresh_needed(s) else 'active'}")
            else:
                out.append(f"- {name}: old style, resets on next message")
    tr = st.get("threads_refresh")
    if tr:
        out.append(f"- Threads token last renewed {tr} (60-day token, renewed weekly)")
    picks = [s.parent.name for s in style_sets() if not jload(PICKSTATE, {}).get(s.parent.name)]
    if picks:
        out.append("- Video style picks waiting: " + ", ".join(picks))
    try:
        rows = desk_db.sched_all()
        if rows:
            out.append("**Schedule** (next run, last result)")
            out += [f"- {n}: {nr[5:16].replace('T', ' ')} ({s}" + (f", {a} retries" if a else "") + ")" for n, s, a, lr, nr, le in rows]
    except Exception:
        pass
    return "\n".join(out)


# ---------- /roadmap: the Overview table of BUILD-TRACKER.md as Telegram rows ----------
ROAD_MARK = {"[x]": "✅", "[~]": "🔶", "[!]": "⛔", "[ ]": "⬜"}


def roadmap_text():
    if not TRACKER.exists():
        return "No BUILD-TRACKER.md yet."
    text = TRACKER.read_text(encoding="utf-8")
    m = re.search(r"^## Overview\s*\n(.*?)(?=^---|^## )", text, re.S | re.M)
    if not m:
        return "The tracker has no Overview table."
    rows, counts = [], {}
    for line in m.group(1).splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) >= 3 and cells[0].isdigit():
            st = cells[2]
            mark = next((v for k, v in ROAD_MARK.items() if k in st), "⬜")
            counts[mark] = counts.get(mark, 0) + 1
            rows.append(f"{mark} Phase {cells[0]}: {cells[1]}")
    upd = re.search(r"^Last updated:\s*(.+)$", text, re.M)
    head = ["DealDock content desk: build plan",
            f"{counts.get('✅', 0)} done, {counts.get('🔶', 0)} in progress, {counts.get('⛔', 0)} blocked, "
            f"{counts.get('⬜', 0)} to do"]
    if upd:
        head.append(upd.group(1).strip())
    return "\n".join(head + [""] + rows + ["", "Details: brands/dealdock/plan/BUILD-TRACKER.md"])


# ---------- shared state helper (read-modify-write, so the scheduler never overwrites a chat session) ----------
STATE_LOCK = threading.RLock()


def state_update(fn):
    with STATE_LOCK:
        st = jload(STATE, {})
        fn(st)
        jsave(STATE, st)
        return st


# ---------- planner: weekly plan cards in the Planner topic ----------
SLOT_ICON = {"planned": "•", "approved": "✅", "making": "🛠", "in_review": "👀", "posted": "🚀", "skipped": "⏭"}
PLAT_ICON = {"Instagram": "📸", "Threads": "🧵", "X": "𝕏", "LinkedIn": "💼"}
DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]


def slot_when(s):
    try:
        d = datetime.date.fromisoformat(s.get("date", ""))
        return f"{DAYS[d.weekday()]} {d.day} {d:%b}" + (f" {s['time']}" if s.get("time") else "")
    except ValueError:
        return s.get("date", "") or "no date"


SLOT_WORD = {"planned": "⏳ needs your decision", "approved": "✅ approved", "making": "🛠 being made",
             "in_review": "👀 in Review", "posted": "🚀 posted", "skipped": "⏭ skipped"}


def split_idea(idea):
    """'Title (note, note)' -> ('Title', 'note, note'); the plain headline reads first, notes go small."""
    idea = (idea or "").strip()
    m = re.match(r"^(.*?)\s*\((.*)\)\s*$", idea, re.S)
    if m and m.group(1):
        return m.group(1).strip(), m.group(2).strip()
    return idea, ""


def plan_card_text(week, platform):
    """HTML card: one clear block per post (when, format, idea, note, status). Sent with parse_mode HTML."""
    slots = [s for s in plan_week.load(week)["slots"] if s["platform"] == platform]
    waiting = sum(1 for s in slots if s["status"] == "planned")
    lines = [f"<b>{PLAT_ICON.get(platform, '')} {platform} - plan {week}</b>",
             f"{len(slots)} post{'s' if len(slots) != 1 else ''}, {waiting} waiting for you", ""]
    for s in slots:
        fmt = (s.get("format") or "post").capitalize()
        tags = " · ".join(x for x in (s.get("pillar"), s.get("hook_type")) if x)
        head, note = split_idea(s.get("idea", ""))
        lines.append(f"<b>{s['id'].upper()} · {esc(slot_when(s))}</b>")
        lines.append(f"{esc(fmt)}" + (f" · {esc(tags)}" if tags else "") + (f" · style {esc(s['style'])}" if s.get("style") and not str(s["style"]).upper().startswith("TBD") else ""))
        lines.append(f"💡 {esc(head)}")
        if note:
            lines.append(f"<i>Note: {esc(note)}</i>")
        lines.append(SLOT_WORD.get(s["status"], s["status"].replace("_", " "))
                     + (f" · <code>{esc(s['piece'])}</code>" if s.get("piece") else ""))
        lines.append("")
    lines.append("<b>Buttons</b>: ✅ approve and make · 🔄 swap idea · ⏭ skip · ⚡ make now")
    return "\n".join(lines)[:4000]


def plan_card_markup(week, platform):
    kb = []
    slots = [s for s in plan_week.load(week)["slots"] if s["platform"] == platform]
    for s in slots:
        sid = s["id"]
        lab = sid.upper()
        if s["status"] == "planned":
            kb.append([{"text": f"✅ {lab}", "callback_data": f"pl|a|{week}|{sid}"},
                       {"text": f"🔄 {lab}", "callback_data": f"pl|s|{week}|{sid}"},
                       {"text": f"⏭ {lab}", "callback_data": f"pl|k|{week}|{sid}"},
                       {"text": f"⚡ {lab}", "callback_data": f"pl|m|{week}|{sid}"}])
        elif s["status"] == "approved":
            kb.append([{"text": f"⚡ Make now {lab}", "callback_data": f"pl|m|{week}|{sid}"},
                       {"text": f"⏭ {lab}", "callback_data": f"pl|k|{week}|{sid}"}])
    if sum(1 for s in slots if s["status"] == "planned") > 1:
        kb.append([{"text": f"Approve all {platform}", "callback_data": f"pl|A|{week}|{platform}"}])
    return {"inline_keyboard": kb}


def plan_cards(week, chat=None, thread=None):
    """One card per platform with slots, in the Planner topic, then a whole-week button."""
    if chat is None:
        chat, thread = dest("planner")
    plan = plan_week.load(week)
    if not plan["slots"]:
        send(chat, f"There is no plan for {week} yet. /plan creates one.", thread)
        return
    for plat in plan_week.PLATFORMS:
        if any(s["platform"] == plat for s in plan["slots"]):
            r = send(chat, plan_card_text(week, plat), thread, parse_mode="HTML", reply_markup=plan_card_markup(week, plat))
            mid = ((r or {}).get("result") or {}).get("message_id")
            if mid:
                state_update(lambda s, k=f"{week}|{plat}", v=[chat, mid]: s.setdefault("plan_msgs", {}).__setitem__(k, v))
    n = sum(1 for s in plan["slots"] if s["status"] == "planned")
    if n:
        per = ", ".join(f"{PLAT_ICON.get(p, '')} {p} {sum(1 for s in plan['slots'] if s['platform'] == p)}"
                        for p in plan_week.PLATFORMS if any(s["platform"] == p for s in plan["slots"]))
        send(chat, f"<b>Week {week} summary</b>\n{len(plan['slots'])} posts planned: {per}\n"
                   f"{n} waiting for your decision.\n\nHappy with all of them? Tap below. "
                   "Or decide one by one on the cards above.", thread, parse_mode="HTML",
             reply_markup={"inline_keyboard": [[{"text": "Approve the whole week", "callback_data": f"pl|W|{week}|*"}]]})


def refresh_plan_card(chat, mid, week, platform):
    call("editMessageText", {"chat_id": chat, "message_id": mid, "text": plan_card_text(week, platform),
                             "parse_mode": "HTML", "reply_markup": plan_card_markup(week, platform)})


def make_prompt(week, slot):
    sid, plat, fmt = slot["id"], slot["platform"], (slot.get("format") or "").lower()
    head = (f"Weekly plan {week}, slot {sid}, approved by the team: {json.dumps(slot, ensure_ascii=False)[:1200]}. "
            "FIRST pick the piece folder name '<date>_<short-slug>' and link it to the slot by running: "
            f"python content-head/tools/plan_week.py set {week} {sid} piece=<name>. ")
    tail = (" When the piece reaches its Review card the bot moves the slot to in_review by itself. "
            "Run content-head/tools/status.py dealdock at the end.")
    if plat == "Instagram" and any(k in fmt for k in ("reel", "video")):
        return (head + "Make it with the dealdock-make-video routine: strategy, script with 3 hooks and the voice-over block, "
                "fact-checker + audience panel (Sonnet subagents), then STOP at the voice step and reply asking for the MP3 "
                "in VIDEO/DealDock/_Content/0 Record Voice/<piece>/." + tail)
    if plat == "Instagram":
        return (head + "Make it with the dealdock-image-post routine, covers-first: dealdock-script-writer copy (benchmark scout, "
                "3 cover hooks, slide copy, caption), fact-checker + audience panel, then style_select.py picks and ONLY "
                "slide 1 in each style into VIDEO/DealDock/_Content/1b Cover Picks/<piece>/ (cover-NN.png, sheet.png, "
                "options.json). Then run: python content-head/tools/post_review.py covers <piece>. Stop there; the team picks "
                "a number in IG Review." + tail)
    folder = {"Threads": "Threads", "X": "X", "LinkedIn": "LinkedIn"}.get(plat, plat)
    return (head + f"It is a {plat} {fmt or 'post'}. Write it natively for {plat} with the dealdock-script-writer rules (never a "
            "copy-paste of another platform), run the fact-checker and audience panel, then save the final text as "
            f"VIDEO/DealDock/_Content/2 Ready to Post/{folder}/<piece>/post.md (a '## Caption' section, plus '## First comment' "
            "if useful; for a LinkedIn document add the slide PNGs and sheet.png via dealdock-image-post). Then run: "
            "python content-head/tools/post_review.py piece <piece>." + tail)


def queue_make(week, slot, chat, thread, front=False):
    """Queue the existing make flow for an approved slot (idempotent). front=True jumps the queue."""
    sid = slot["id"]
    title = f"make {slot['platform']} {sid} {week}"
    existing = next((j for j in JOBS if j[0] == title), None)
    if existing:
        if front:
            JOBS.remove(existing)
            JOBS.insert(0, existing)
        return False
    if RUNNING.get("job") == title:
        return False
    JOB_HOOKS[title] = {
        "start": lambda: _slot_status(week, sid, "making"),
        "fail": lambda why: (_slot_status(week, sid, "approved"),
                             send(chat, f"Making {sid} ({slot['platform']}) stopped: {why}. The slot is back to approved; tap Make now to retry.", thread)),
    }
    if not cfg()["auto_claude"] or not claude_cmd():
        send(chat, f"Slot {sid} approved. Auto mode is off or the Claude CLI isn't found, so it waits for a Claude session.", thread)
        return False
    JOBS.insert(0, (title, make_prompt(week, slot), chat, thread)) if front else JOBS.append((title, make_prompt(week, slot), chat, thread))
    return True


def _slot_status(week, sid, status):
    cur = plan_week.get_slot(week, sid)
    if cur and cur["status"] in ("posted", "skipped", "in_review") and status in ("making", "approved"):
        return
    plan_week.set_slot(week, sid, status=status)


def plan_swap(week, slot, chat, thread, mid):
    title = f"swap idea {slot['id']} {week}"
    plat = slot["platform"]
    JOB_HOOKS[title] = {"done": lambda out: refresh_plan_card(chat, mid, week, plat)}
    queue_job(title,
              f"In weekly plan {week} (brands/dealdock/plan/weeks/{week}.json) slot {slot['id']} is {json.dumps(slot, ensure_ascii=False)[:800]}. "
              "The team wants a different idea for that slot. Pick one fresh idea for the same platform and pillar (or the "
              "closest) from THAT platform's own pool (brands/dealdock/platforms/<platform>/ideas-pool.md, highest rubric score "
              "first) or its radar (brands/dealdock/plan/radar/<platform>/), never another platform's ideas, one that "
              "is not already planned this week, is not on the rejected list and keeps the promo cap "
              "(strategy/idea-rubric.md). Update only that slot with: "
              f"python content-head/tools/plan_week.py set {week} {slot['id']} idea=\"...\" hook_type=\"...\" format=\"...\" style=\"...\". "
              "Reply with one line: the new idea and why.", chat, thread)


def handle_plan_cb(cb, msg, chat, thread, data, who, owner):
    if not owner:
        answer(cb, "Only the owners can change the plan.")
        return
    act, week, ref = data.split("|", 2)
    mid = msg["message_id"]
    if act in ("A", "W"):
        slots = [s for s in plan_week.load(week)["slots"] if s["status"] == "planned" and (act == "W" or s["platform"] == ref)]
        for s in slots:
            plan_week.set_slot(week, s["id"], status="approved")
            queue_make(week, plan_week.get_slot(week, s["id"]), chat, thread)
            log_row(f"{week}/{s['id']}", "plan approve", who, s.get("idea", "")[:100])
        answer(cb, f"Approved {len(slots)} slot(s)")
        if act == "A":
            refresh_plan_card(chat, mid, week, ref)
        else:
            for k, (c2, m2) in jload(STATE, {}).get("plan_msgs", {}).items():
                if k.startswith(week + "|"):
                    refresh_plan_card(c2, m2, week, k.split("|", 1)[1])
            edit_keyboard(msg, {"inline_keyboard": []})
            send(chat, f"{who} approved the whole week ({len(slots)} slots). Claude starts making them in order; "
                       "pieces land in their Review topic.", thread)
        return
    slot = plan_week.get_slot(week, ref)
    if not slot:
        answer(cb, "That slot is gone.")
        return
    plat = slot["platform"]
    if act == "k":
        plan_week.set_slot(week, ref, status="skipped")
        log_row(f"{week}/{ref}", "plan skip", who, slot.get("idea", "")[:100])
        answer(cb, "Skipped")
    elif act == "s":
        if slot["status"] != "planned":
            answer(cb, "Only a planned slot can be swapped.")
            return
        answer(cb, "Finding another idea...")
        plan_swap(week, slot, chat, thread, mid)
        return
    elif act in ("a", "m"):
        if slot["status"] not in ("planned", "approved"):
            answer(cb, f"Already {slot['status'].replace('_', ' ')}.")
            return
        if slot["status"] == "planned":
            plan_week.set_slot(week, ref, status="approved")
        log_row(f"{week}/{ref}", "plan approve" if act == "a" else "plan make now", who, slot.get("idea", "")[:100])
        queued = queue_make(week, plan_week.get_slot(week, ref), chat, thread, front=(act == "m"))
        answer(cb, "Approved, making it" if queued else "Approved")
    refresh_plan_card(chat, mid, week, plat)


def run_planner(week, chat=None, thread=None):
    """Queue the planning job (Sonnet + the dealdock-content-planner agent). When it finishes the cards are posted."""
    if chat is None:
        chat, thread = dest("planner")
    mon = plan_week.week_monday(week)
    title = f"plan week {week}"
    JOB_HOOKS[title] = {"done": lambda out: plan_cards(week, chat, thread)}
    queue_job(title,
              f"Plan the DealDock content week {week} ({mon:%a %d %b} to {mon + datetime.timedelta(days=6):%a %d %b}). "
              "Use the dealdock-content-planner agent (Agent tool, subagent_type dealdock-content-planner) if it exists; it "
              "fills each platform's slots ONLY from that platform's own pool (brands/dealdock/platforms/<p>/ideas-pool.md) and "
              "radar (plan/radar/<p>/), applies the promo caps in strategy/idea-rubric.md (Instagram 1 promo a week, set "
              "promo=yes on promo slots) and rotates each platform's series. The pools hold several rounds of ideas (team "
              "rule 10 Dec): pick the HIGHEST-scoring ideas per platform (ties: stronger proof, a named winning pattern, "
              "then a different lens/series from the other slots), and leave the rest in the pool for later weeks; it also "
              "reads the research radar, ideas-log.md, content-dna.csv weights, each platform's playbook and mix, "
              "moments-calendar, last week's numbers, what is already in Review or pending, and the caps and rejected list. "
              f"Write brands/dealdock/plan/weeks/{week}.json as {{\"week\": \"{week}\", \"slots\": [...]}} where each slot has: "
              "id (s01, s02...), date (YYYY-MM-DD), time (HH:MM), platform (Instagram | Threads | X | LinkedIn), pillar, "
              "format (carousel | image | reel | post | thread | document), hook_type, idea (one line, with the ideas-log id "
              "if there is one), style, status \"planned\". Then run: python content-head/tools/plan_week.py check " + week +
              " and fix any problem. If the file already exists keep every slot whose status is not planned. Do not write "
              "scripts or make any content now. Reply in 3 lines: slots per platform and the week's theme.", chat, thread)


def plan_command(chat, thread, arg):
    arg = (arg or "").strip().lower()
    today = datetime.date.today()
    nxt = arg == "next" or (arg in ("", "redo") and today.weekday() >= 4)   # Fri-Sun = planning days for next week
    week = plan_week.week_id(today + datetime.timedelta(days=7)) if nxt else \
        (arg.upper() if re.fullmatch(r"\d{4}-w\d\d", arg) else plan_week.week_id(today))
    existing = plan_week.load(week)["slots"]
    pc, pt = dest("planner")
    if existing and arg != "redo":
        send(chat, f"Plan {week} exists ({len(existing)} slots). Posting its cards in Planner. Use /plan redo to plan again.", thread)
        plan_cards(week, pc, pt)
        return
    send(chat, f"Planning {week}. The cards appear in Planner when Claude is done.", thread)
    run_planner(week, pc, pt)


def plan_today_lines(today=None):
    today = today or datetime.date.today()
    try:
        slots = [s for s in plan_week.slots_on(today) if s["status"] != "skipped"]
    except Exception:
        return []
    if not slots:
        return []
    out = ["**Today in the plan**", ""]
    for s in slots:
        idea = re.sub(r"^[A-Z]\d+:\s*", "", (s.get("idea") or "").strip())
        idea = re.split(r"\s*(?:[:;]\s|\()", idea + " ")[0].strip()  # main claim only, drop the sub-points
        idea = idea if len(idea) <= 72 else idea[:69].rsplit(" ", 1)[0] + "..."
        idea = idea[:1].upper() + idea[1:]
        fmt = f"{s['platform']} {s.get('format', '')}".strip()
        state = "" if s["status"] == "planned" else f" · {s['status'].replace('_', ' ')}"
        out += [f"`{s.get('time') or '--:--'}`  **{fmt}**{state}", idea, ""]
    return out[:-1]


# ---------- learning-job proposals -> Control, with Apply / Reject ----------
def proposal_card(f):
    d = jload(f, {})
    pid = str(d.get("id") or f.stem)
    title = d.get("title") or d.get("lesson") or d.get("summary") or d.get("text") or f.stem
    body = d.get("summary") or d.get("detail") or d.get("change") or d.get("text") or ""
    target = d.get("target") or d.get("file") or d.get("where") or ""
    text = (f"Learning proposal: {str(title)[:200]}\n" + (f"Goes to: {target}\n" if target else "") +
            (f"\n{str(body)[:1500]}\n" if body and body != title else "") + "\nBrand rules and CLAUDE.md only change when an owner taps Apply.")
    return pid, text


def check_proposals():
    """Post new proposal files (brands/dealdock/notes/lessons/proposals/*.json) to Control once each."""
    if not PROPOSALS.exists():
        return 0
    seen = set(jload(STATE, {}).get("proposals_seen", []))
    new = []
    for f in sorted(PROPOSALS.glob("*.json")):
        d = jload(f, {})
        if str(d.get("status", "pending")).lower() != "pending":   # reflect.py: pending | applied | rejected
            continue
        pid, text = proposal_card(f)
        if pid in seen or not re.fullmatch(r"[\w.\-]{1,50}", pid):
            continue
        chat, thread = dest("control")
        send(chat, text, thread, reply_markup={"inline_keyboard": [[
            {"text": "Apply", "callback_data": f"rp|a|{pid}"}, {"text": "Reject", "callback_data": f"rp|r|{pid}"}]]})
        new.append(pid)
    if new:
        state_update(lambda st: st.setdefault("proposals_seen", []).extend(new))
    return len(new)


def handle_proposal_cb(cb, msg, chat, thread, data, who, owner):
    if not owner:
        answer(cb, "Only the owners can apply or reject lessons.")
        return
    act, pid = data.split("|", 1)
    script = HERE / "reflect.py"
    if not re.fullmatch(r"[\w.\-]{1,50}", pid) or act not in ("a", "r"):
        answer(cb, "Bad proposal id.")
        return
    if not script.exists():
        answer(cb, "reflect.py isn't installed yet.")
        return
    verb = "apply" if act == "a" else "reject"
    answer(cb, "Applying..." if act == "a" else "Rejected")
    edit_keyboard(msg, {"inline_keyboard": []})

    def work():
        try:
            r = subprocess.run([sys.executable, str(script), verb, pid], cwd=ROOT, capture_output=True, text=True,
                               encoding="utf-8", timeout=300)
            tail = ((r.stdout or "") + (r.stderr or "")).strip()[-600:]
            ok = r.returncode == 0
        except Exception as e:
            tail, ok = f"{type(e).__name__}: {e}", False
        log_row(pid, f"lesson {verb}" + ("" if ok else " failed"), who, tail[:200])
        send(chat, f"{who} {'applied' if verb == 'apply' else 'rejected'} lesson {pid}." if ok else
             f"reflect.py {verb} {pid} failed:\n{tail}", thread)
    threading.Thread(target=work, daemon=True).start()


# ---------- schedule: jobs table in desk.db (status, attempts, next_run) ----------
def schedule_specs():
    """(name, when, function). when = ('daily', 'HH:MM') or ('weekly', 'Mon', 'HH:MM')."""
    hour = int(cfg().get("summary_hour", 9))
    return [
        # Team rules (9 Dec): plan on Friday for NEXT week; the team finalises Fri-Sun.
        # Per-platform engine: Wed research per platform -> Thu ideas per platform -> Fri plan from each platform's pool.
        ("research", ("weekly", "Wed", "10:00"), job_research),
        ("ideas", ("weekly", "Thu", "10:00"), job_ideas),
        ("plan", ("weekly", "Fri", "10:00"), job_plan),
        ("plan_nudge", ("weekly", "Sun", "17:00"), job_plan_nudge),
        # Winners library (9 Dec): Tue nudge for the manual X/LinkedIn/Threads pass before Wed research;
        # founder interview every 2 weeks (Mon, even ISO weeks).
        ("winners_pass", ("weekly", "Tue", "17:00"), job_winners_pass),
        ("interview", ("weekly", "Mon", "11:00"), job_interview),
        ("brief", ("daily", f"{hour:02d}:00"), job_brief),
        ("insights", ("daily", "02:00"), job_insights),
        ("reflect", ("daily", "23:30"), job_reflect),
        ("report", ("weekly", "Sun", "18:00"), job_report),
        ("backup", ("daily", "03:00"), job_backup),
    ]


def next_run_after(when, after):
    hh, mm = map(int, when[-1].split(":"))
    for i in range(0, 9):
        d = after.date() + datetime.timedelta(days=i)
        cand = datetime.datetime.combine(d, datetime.time(hh, mm))
        if when[0] == "weekly" and DAYS[cand.weekday()] != when[1]:
            continue
        if cand > after:
            return cand
    return after + datetime.timedelta(days=1)


def when_matches(when, dt):
    """True if a stored next_run still fits the spec (so a changed schedule, e.g. Mon -> Fri, gets re-seeded)."""
    if dt.strftime("%H:%M") != when[-1]:
        return False
    return when[0] != "weekly" or DAYS[dt.weekday()] == when[1]


ENGINE_PLATFORMS = (("instagram", "Instagram"), ("threads", "Threads"), ("x", "X"), ("linkedin", "LinkedIn"))


def job_research():
    """Wednesday: one research job per platform (team rule 9 Dec). Jobs run one after another."""
    chat, thread = dest("research")
    # Winners library (team rule 9 Dec): Instagram posts come in through the official API; the other platforms
    # from the team's manual CSV drops. Then every platform is ranked (top 30% vs each account's normal).
    for args in (("inbox",), ("ig-pull",), ("rank", "all")):
        try:
            run_script("winners", *args, timeout=1800)
        except Exception as e:
            log("[warn] winners", *args, e)
    for p, name in ENGINE_PLATFORMS:
        queue_job(f"{name} research",
                  f"Weekly {name} research for DealDock (team rule 9 Dec: each platform has its own research). Use the "
                  f"dealdock-trend-scout agent in per-platform mode with platform={p} (one Sonnet subagent; at most 3 at once). "
                  f"It follows brands/dealdock/platforms/{p}/sources.md, adds to platforms/{p}/outliers.md and questions.md"
                  + (", and platforms/x/reply-targets.md" if p == "x" else "") +
                  f", and writes brands/dealdock/plan/radar/{p}/<today>.md. Winners library: read "
                  f"brands/dealdock/winners/{p}/top.csv (top 30% of watch-list posts vs each account's normal; may be "
                  f"empty for manual platforms) and update platforms/{p}/winning-patterns.md: hook shapes, structures, "
                  f"topics and formats that keep winning, each with 2+ example links and the x-normal; patterns only, "
                  f"never copied lines. Log 3x+ posts in outliers.md. {name} only: skip anything that matters only on "
                  "other platforms. Reply in this format: a bold title line, then 3 short bullets for the top findings "
                  "(each with its source), 1 line for the top audience question and its count, and 1 line for the best "
                  "outlier pattern. Keep it short, one blank line between sections.", chat, thread)


def job_plan():
    """Friday: plan NEXT week, so the team can review and approve over Fri, Sat and Sun."""
    week = plan_week.week_id(datetime.date.today() + datetime.timedelta(days=7))
    if plan_week.load(week)["slots"]:
        chat, thread = dest("planner")
        send(chat, f"Plan {week} already exists. Posting its cards for review this weekend.", thread)
        plan_cards(week, chat, thread)
        return
    run_planner(week)


def job_plan_nudge():
    """Sunday: remind the team about next week's slots still waiting for approval."""
    week = plan_week.week_id(datetime.date.today() + datetime.timedelta(days=1))
    waiting = [s for s in plan_week.load(week)["slots"] if s["status"] == "planned"]
    if not waiting:
        return "nothing waiting"
    chat, thread = dest("planner")
    send(chat, f"Reminder: {len(waiting)} slot(s) in next week's plan ({week}) still need Approve, Swap or Skip. "
               "The week starts tomorrow. Use the buttons on the plan cards above, or /plan next to see them again.", thread)
    return f"{len(waiting)} waiting"


def job_winners_pass():
    """Tuesday: remind the team of the 15-minute logged-in pass for platforms without a free API."""
    chat, thread = dest("control")
    send_rich(chat, "**Weekly winners pass (before Wednesday's research)**\n\n"
                    "About 15 minutes per platform, logged in, reading only. No likes, follows or replies from it.\n\n"
                    "1. **X:** search `from:handle min_faves:100 -filter:replies since:<7 days ago>` for the watch-list\n\n"
                    "2. **LinkedIn:** open each watch-list profile, Activity, Posts\n\n"
                    "3. **Threads:** open each watch-list profile\n\n"
                    "Log the best 5-10 posts per platform in the CSV template "
                    "(`brands/dealdock/winners/_template.csv`) and drop it in `VIDEO/_Inbox/` named x.csv, linkedin.csv "
                    "or threads.csv. Screenshots are fine too. Steps: `brands/dealdock/research/2026-12-09_safe-collection-methods.md`",
              thread)
    return "sent"


def job_interview():
    """Every 2 weeks (even ISO weeks): founder interview nudge with this session's questions file."""
    if datetime.date.today().isocalendar()[1] % 2:
        return "odd week, skipped"
    chat, thread = dest("control")
    send_rich(chat, "**Founder interview this week (45 min)**\n\n"
                    "1. Pick 5-10 questions from `brands/dealdock/founder/interview-questions.md` (start with the next "
                    "unused session)\n\n"
                    "2. Record the audio on a phone\n\n"
                    "3. Drop it in `VIDEO/DealDock/_Content/0 Record Voice/interviews/<date>/` and say \"interview is in\"\n\n"
                    "I transcribe it, pull the stories and turn each answer into native posts per platform.", thread)
    return "sent"


# Team rule 10 Dec (itsinfinity_1): several idea rounds per platform so the planner picks the best from a big pool.
# Each round looks through a different lens so rounds don't repeat each other. Rounds: telegram_config.json "idea_rounds".
IDEA_LENSES = (
    ("research", "the newest radar (plan/radar/<p>/) and sources.md: fresh news, rule changes, data"),
    ("patterns", "winning-patterns.md and outliers.md: reuse the hook shapes and formats that beat their account's "
                 "normal (name the pattern ID), never copy lines"),
    ("questions", "questions.md: the real audience questions with the most mentions, one idea per question"),
    ("series", "the series in sources.md that are least used in the pool, evergreen how-tos, myth busts and founder "
               "stories (brands/dealdock/founder/ if any answers exist)"),
    ("contrarian", "hot takes and either/or debates the audience argues about, plus timely moments in the next 2 weeks"),
)


def idea_rounds():
    return max(1, min(len(IDEA_LENSES), int(cfg().get("idea_rounds") or 4)))


def queue_idea_round(p, name, lens, k, n, chat, thread):
    key, focus = lens
    queue_job(f"{name} ideas {k}/{n}",
              f"Thursday {name} ideas for DealDock, round {k} of {n} (lens: {key}). Use the dealdock-idea-bank routine "
              f"in per-platform mode for {name} only: 5 NEW ideas born for {name}. This round, start from "
              f"{focus.replace('<p>', p)}; also read platforms/{p}/playbook.md. First read platforms/{p}/ideas-pool.md and "
              f"plan/ideas-log.md and skip anything already there or close to it (same angle = repeat). Score each with "
              f"brands/dealdock/strategy/idea-rubric.md and keep only 9+/14; respect the {name} promo cap (at most 1 promo "
              f"idea per round). Add each to platforms/{p}/ideas-pool.md and plan/ideas-log.md (Platform column) with "
              f"status idea and the lens '{key}' in the Series cell. Never reuse an idea from another platform's pool. "
              "Also add each idea to brands/dealdock/plan/idea-cards.json (keyed by ID; fields hook, what, why, proof, "
              "flag, promo, format, score; see existing entries) in plain everyday English. "
              # Team ask 10 Dec (itsinfinity_1): idea messages must be easy to understand, no shorthand.
              f"Reply in this exact layout, plain simple English, no shorthand: a bold '{name} ideas, round {k}/{n}' "
              "title, then for each idea a block separated by a blank line: line 1 bold 'ID · 🟢 Strong (12/14)' "
              "(🟢 Strong 12-14, 🟡 Good 10-11, ⚪ OK 9; add ' · 📣 Promo' if about DealDock); line 2 '💡 ' + the hook; "
              "line 3 '📝 ' + format + 1-2 sentences on what the post is; line 4 '👥 ' + who it is for; line 5 "
              "'📊 Proof: ' + who found it, what the number is a share of, and the date (never a bare percentage); "
              "line 6 '⚠️ ' + caveat only if there is one. End with: 'Score = our quality check out of 14, we keep 9+. "
              "Vote with /ideas.'", chat, thread)


def job_ideas():
    """Thursday: several idea rounds per platform, from that platform's own research (team rules 9 + 10 Dec)."""
    chat, thread = dest("planner")
    n = idea_rounds()
    for p, name in ENGINE_PLATFORMS:
        for k, lens in enumerate(IDEA_LENSES[:n], 1):
            queue_idea_round(p, name, lens, k, n, chat, thread)


def job_brief():
    chat, thread = dest("control")
    send_rich(chat, daily_summary(), thread)


def run_script(name, *args, timeout=3600):
    """Run content-head/tools/<name>.py if it exists. Returns 'not installed' or the output tail; raises on failure."""
    script = HERE / f"{name}.py"
    if not script.exists():
        return "not installed"
    r = subprocess.run([sys.executable, str(script), *args], cwd=ROOT, capture_output=True, text=True,
                       encoding="utf-8", timeout=timeout)
    out = ((r.stdout or "") + (r.stderr or "")).strip()
    if r.returncode != 0:
        raise RuntimeError(f"{name}.py exited {r.returncode}: {out[-300:]}")
    return out[-300:]


def job_insights():
    return run_script("insights_pull", "--run")   # insights_pull.py is a dry run unless --run is given


def job_reflect():
    if paused():
        raise RuntimeError("Claude usage limit active; retrying later")
    return run_script("reflect", "run")


def job_report():
    chat, thread = dest("reports")
    queue_job("weekly report",
              "Sunday report for DealDock. Run the dealdock-analytics-review routine with the dealdock-data-analyst "
              "subagent over brands/dealdock/analytics (metrics.csv and the Insights drops) for Instagram and Threads (read-only "
              "numbers; X and LinkedIn from any CSV drops). Reply with the week's numbers per platform, the best and worst "
              "post and why, and what to do more and less next week (max 900 characters).", chat, thread)


def prune_backups(root, keep=14):
    days = sorted(p for p in root.iterdir() if p.is_dir() and re.fullmatch(r"\d{4}-\d{2}-\d{2}", p.name))
    for old in days[:-keep] if keep else days:
        shutil.rmtree(old, ignore_errors=True)
    return len(days[:-keep]) if keep else len(days)


def backup_now(root=None, keep=14, day=None):
    """Copy desk.db (a consistent SQLite snapshot) and brands/dealdock to <root>/<date>/, keep the newest `keep` days."""
    import sqlite3
    root = Path(root or BACKUP_ROOT)
    day = day or datetime.date.today().isoformat()
    dst = root / day
    dst.mkdir(parents=True, exist_ok=True)
    src = sqlite3.connect(desk_db.DB)
    out = sqlite3.connect(dst / "desk.db")
    try:
        src.backup(out)
    finally:
        out.close()
        src.close()
    shutil.copytree(B, dst / "dealdock", dirs_exist_ok=True,
                    ignore=shutil.ignore_patterns("node_modules", "__pycache__", ".git"))
    for f in (CONFIG, STATE, ALLOW):
        if f.exists():
            shutil.copy2(f, dst / f.name)
    prune_backups(root, keep)
    return dst


def job_backup():
    dst = backup_now()
    return f"backup written to {dst}"


def write_heartbeat():
    try:
        HEARTBEAT.write_text(json.dumps({"ts": time.time(), "iso": datetime.datetime.now().isoformat(timespec="seconds"),
                                         "pid": os.getpid(), "last_poll": LAST_POLL["t"]}), encoding="utf-8")
    except OSError:
        pass


LAST_POLL = {"t": 0.0}
GRACE_H = 12   # a regular run missed by more than this is skipped, not run late (e.g. the PC was off)


def run_sched_job(name, fn, when, now=None):
    """Run one scheduled job and record the outcome in sched_jobs. Failures retry 3 times (10, 20 min), then alert Control."""
    now = now or datetime.datetime.now()
    desk_db.sched_set(name, status="running", last_run=now.isoformat(timespec="seconds"))
    try:
        res = fn()
        desk_db.sched_set(name, status="ok", attempts=0, last_error=str(res or "")[:300],
                          next_run=next_run_after(when, now).isoformat(timespec="seconds"))
        log("[sched]", name, "ok", str(res or "")[:80])
    except Exception as e:
        row = desk_db.sched_get(name) or {}
        n = int(row.get("attempts") or 0) + 1
        log("[warn] sched", name, type(e).__name__, e)
        if n < 3:
            retry = now + datetime.timedelta(minutes=10 * n)
            desk_db.sched_set(name, status="error", attempts=n, last_error=f"{type(e).__name__}: {e}",
                              next_run=retry.isoformat(timespec="seconds"))
        else:
            desk_db.sched_set(name, status="failed", attempts=0, last_error=f"{type(e).__name__}: {e}",
                              next_run=next_run_after(when, now).isoformat(timespec="seconds"))
            c, t = dest("control")
            send(c, f"Scheduled job '{name}' failed 3 times: {type(e).__name__}: {str(e)[:300]}. "
                    "It will try again at its next slot.", t)


def run_due_jobs(now=None, sync=False):
    """Check every scheduled job against the jobs table; start the ones that are due. Returns the names started."""
    now = now or datetime.datetime.now()
    started = []
    for name, when, fn in schedule_specs():
        row = desk_db.sched_get(name)
        if not row or not row.get("next_run"):
            desk_db.sched_set(name, status="idle", next_run=next_run_after(when, now).isoformat(timespec="seconds"))
            continue   # first sight: schedule from the next slot, never fire at install time
        due = datetime.datetime.fromisoformat(row["next_run"])
        if row["status"] != "running" and not row.get("attempts") and not when_matches(when, due):
            desk_db.sched_set(name, next_run=next_run_after(when, now).isoformat(timespec="seconds"))
            continue   # schedule changed since this row was saved: move to the new slot
        if row["status"] == "running":
            last = datetime.datetime.fromisoformat(row["last_run"]) if row.get("last_run") else now
            if (now - last).total_seconds() > 3 * 3600:   # a run that died with the bot
                desk_db.sched_set(name, status="error", last_error="run did not finish")
            continue
        if due > now:
            continue
        if not row.get("attempts") and (now - due).total_seconds() > GRACE_H * 3600:
            log("[sched] missed", name, "due", row["next_run"], "- skipping to the next slot")
            desk_db.sched_set(name, status="missed", next_run=next_run_after(when, now).isoformat(timespec="seconds"))
            continue
        started.append(name)
        desk_db.sched_set(name, status="running", last_run=now.isoformat(timespec="seconds"))
        if sync:
            run_sched_job(name, fn, when, now)
        else:
            threading.Thread(target=run_sched_job, args=(name, fn, when, now), daemon=True).start()
    return started


def seed_text_pieces():
    """One-time, after the upgrade that made X / LinkedIn / Threads text pieces reviewable: the text pieces that already
    sit in Ready to Post are marked seen, so the bot doesn't flood Review with old drafts."""
    def upd(s):
        if s.get("text_pieces_seeded"):
            return
        seen = s.setdefault("seen", [])
        seen += [p.parent.name for p in pieces() if p.suffix.lower() != ".png" and p.parent.name not in seen]
        s["text_pieces_seeded"] = True
    state_update(upd)


def scheduler():
    st = jload(STATE, {})
    if "seen" not in st:  # first run: don't ping old pieces
        state_update(lambda s: s.setdefault("seen", [p.parent.name for p in pieces()]))
    seed_text_pieces()
    while True:
        try:
            write_heartbeat()
            if code_changed() and idle():
                try:
                    compile(Path(__file__).read_text(encoding="utf-8"), "telegram_bot.py", "exec")
                    restart_self("code changed")
                    time.sleep(60)
                    continue
                except SyntaxError as e:
                    log("[warn] new code has a syntax error, not restarting:", e)
                    globals()["CODE_MTIME"] = Path(__file__).stat().st_mtime
            st = jload(STATE, {"seen": []})
            for p in pieces():
                if p.parent.name not in st.get("seen", []) and time.time() - p.stat().st_mtime > 60:
                    state_update(lambda s, n=p.parent.name: s.setdefault("seen", []).append(n))
                    review_piece(p)
            for s in cover_sets():
                if s.parent.name not in st.get("covers_seen", []) and time.time() - s.stat().st_mtime > 60:
                    state_update(lambda s2, n=s.parent.name: s2.setdefault("covers_seen", []).append(n))
                    chat, thread = review_dest(cover_platform(s.parent.name))
                    cover_card(chat, s, thread)
            for s in style_sets():
                if s.parent.name not in st.get("styles_seen", []) and time.time() - s.stat().st_mtime > 60:
                    state_update(lambda s2, n=s.parent.name: s2.setdefault("styles_seen", []).append(n))
                    chat, thread = dest("video")
                    style_card(chat, s.parent.name, thread, 0)
            check_proposals()
            run_due_jobs()
            now = datetime.datetime.now()
            today = now.date().isoformat()
            if meta_api and meta_api.threads_token() and st.get("threads_refresh", "") < (now - datetime.timedelta(days=7)).date().isoformat():
                try:
                    days = meta_api.refresh_threads()
                    log("threads token renewed, days left", days)
                except Exception as e:
                    log("[warn] threads refresh", e)
                    chat, thread = dest("reports")
                    send(chat, f"Threads token renewal failed: {e}. Ask Claude to make a new one.", thread)
                state_update(lambda s: s.__setitem__("threads_refresh", today))   # on failure: try again next week
        except Exception as e:
            log("[warn] scheduler", type(e).__name__, e)
        time.sleep(30)


def main():
    if len(sys.argv) == 3 and sys.argv[1] == "allow":
        ids = allowed() | {int(sys.argv[2])}
        ALLOW.write_text(json.dumps(sorted(ids)))
        print("Allowed chats:", sorted(ids))
        return
    if not TOKEN:
        log("Set DEALDOCK_TG_BOT_TOKEN first.")
        sys.exit(1)
    lock = socket.socket()
    try:
        lock.bind(("127.0.0.1", LOCK_PORT))
    except OSError:
        log("Another copy of the bot is already running. Exiting.")
        sys.exit(0)
    if not CONFIG.exists():
        jsave(CONFIG, DEFAULT_CONFIG)
    call("setMyCommands", {"commands": [{"command": c, "description": d} for c, d in COMMANDS]})
    try:
        n = desk_db.migrate_feedback()
        if n:
            log("desk.db: imported", n, "feedback rows")
    except Exception as e:
        log("[warn] desk.db", e)
    threading.Thread(target=scheduler, daemon=True).start()
    threading.Thread(target=job_worker, daemon=True).start()
    threading.Thread(target=chat_worker, daemon=True).start()
    log("DealDock bot running. Allowed:", sorted(allowed()), "| Claude CLI:", claude_cmd() or "not found (auto jobs off)")
    offset = 0
    while True:
        try:
            r = call("getUpdates", {"offset": offset, "timeout": 50, "allowed_updates": ["message", "callback_query"]})
            if r.get("ok"):
                LAST_POLL["t"] = time.time()
            for u in r.get("result", []):
                offset = u["update_id"] + 1
                try:
                    if "message" in u:
                        handle_message(u["message"])
                    elif "callback_query" in u:
                        handle_callback(u["callback_query"])
                except Exception as e:
                    log("[warn]", type(e).__name__, e)
            if not r.get("ok"):
                time.sleep(5)
        except KeyboardInterrupt:
            break
        except Exception as e:
            log("[warn] network:", type(e).__name__, e)
            time.sleep(5)


if __name__ == "__main__":
    main()
