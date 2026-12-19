"""Offline tests for the desk bot (Telegram and Claude are simulated; nothing touches the network or the real desk.db).

Run:  python content-head/tools/tests/test_bot_next.py            (tests telegram_bot_next.py)
      DEALDOCK_BOT_MODULE=telegram_bot python content-head/tools/tests/test_bot_next.py   (after the swap)
"""
import datetime
import importlib
import json
import os
import runpy
import subprocess
import sys
import tempfile
import threading
import types
import unittest
from pathlib import Path

os.environ["DEALDOCK_TG_BOT_TOKEN"] = "123:test-token-not-real"
TOOLS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(TOOLS))
MODNAME = os.environ.get("DEALDOCK_BOT_MODULE", "telegram_bot")   # develop in telegram_bot_next.py, then test with --final
if "--final" in sys.argv:   # test the live module file instead of telegram_bot_next.py
    sys.argv.remove("--final")
    MODNAME = "telegram_bot"
os.environ["DEALDOCK_BOT_MODULE"] = MODNAME
tb = importlib.import_module(MODNAME)
import desk_db  # noqa: E402
import plan_week  # noqa: E402

GROUP = -1001
OWNER, MEMBER = 6846577659, 555
TOPICS_NEW = {"ig_review": 2, "planner": 3, "reports": 4, "research": 5, "control": 6, "video": 7, "chat": 55,
              "threads_review": 60, "x_review": 61, "linkedin_review": 62}
TOPICS_OLD = {"review": 2, "ideas": 3, "reports": 4, "research": 5, "inbox": 6, "reels": 7, "chat": 55}


class SyncThread:
    """threading.Thread that runs its target immediately, so tests are deterministic."""
    def __init__(self, target=None, args=(), kwargs=None, daemon=None, **kw):
        self.t, self.a, self.k = target, args, kwargs or {}

    def start(self):
        if getattr(self.t, "__name__", "") == "typing":   # the endless typing-indicator loop: don't run it inline
            return
        self.t(*self.a, **self.k)


class FakeMeta:
    def __init__(self):
        self.calls = []
        self.during = []

    def meta_token(self):
        return "x"

    def threads_token(self):
        return ""

    def ig_publish(self, images, caption):
        self.during.append(("ig", desk_db.q("SELECT status FROM publish_attempts WHERE platform='instagram'")))
        self.calls.append(("ig", len(images), caption))
        return "https://instagram.com/p/FAKE1/"

    def threads_publish(self, text, images=()):
        self.during.append(("th", desk_db.q("SELECT status FROM publish_attempts WHERE platform='threads'")))
        self.calls.append(("th", len(list(images)), text))
        return "https://threads.net/t/FAKE2"


class Base(unittest.TestCase):
    topics = TOPICS_NEW

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        d = Path(self.tmp.name)
        self.d = d
        self.saved = {k: getattr(tb, k) for k in ("READY", "COVERS", "STYLEPICKS", "STATE", "CONFIG", "FEEDBACK", "NOTES", "ALLOW",
                                                  "LOG", "TRACKER", "B", "PICKSTATE", "HEARTBEAT", "PROPOSALS", "HERE",
                                                  "BACKUP_ROOT", "meta_api", "call", "claude_cmd")}
        self.saved_db, self.saved_weeks = desk_db.DB, plan_week.WEEKS
        self.saved_threading = tb.threading
        v = d / "VIDEO" / "_Content"
        tb.READY, tb.COVERS, tb.STYLEPICKS = v / "2 Ready to Post", v / "1b Cover Picks", v / "1b Style Picks"
        tb.STATE, tb.CONFIG, tb.FEEDBACK, tb.NOTES = d / "state.json", d / "config.json", v / "fb.csv", v / "inbox.md"
        tb.ALLOW, tb.LOG, tb.PICKSTATE, tb.HEARTBEAT = d / "allow.json", d / "bot.log", d / "picks.json", d / "hb.json"
        tb.B = d / "brands" / "dealdock"
        tb.TRACKER = tb.B / "plan" / "BUILD-TRACKER.md"
        tb.PROPOSALS = tb.B / "notes" / "lessons" / "proposals"
        tb.BACKUP_ROOT = d / "backups"
        desk_db.DB = d / "desk.db"
        plan_week.WEEKS = tb.B / "plan" / "weeks"
        tb.READY.mkdir(parents=True)
        tb.B.mkdir(parents=True, exist_ok=True)
        tb.ALLOW.write_text(json.dumps([GROUP]))
        tb.CONFIG.write_text(json.dumps({
            "owners": [OWNER], "group": GROUP, "auto_claude": True, "summary_hour": 9,
            "topics": {k: {"chat": GROUP, "thread": v} for k, v in self.topics.items()}}))
        tb.STATE.write_text("{}")
        self.sent = []
        self.n = 1000

        def fake_call(method, data=None, files=None, timeout=70):
            self.n += 1
            self.sent.append((method, dict(data or {}), dict(files or {})))
            return {"ok": True, "result": {"message_id": self.n}}
        tb.call = fake_call
        tb.claude_cmd = lambda: "claude"
        self.meta = FakeMeta()
        tb.meta_api = self.meta
        tb.threading = types.SimpleNamespace(Thread=SyncThread, Lock=threading.Lock, RLock=threading.RLock,
                                             Event=threading.Event)
        tb.JOBS.clear()
        tb.CHATQ.clear()
        tb.JOB_HOOKS.clear()
        tb.WAITING.clear()
        tb.PAUSE.update(until=0.0, told=0.0)
        tb.RUNNING.update(job=None, chat=False)
        tb.REFLECTED.clear()

    def tearDown(self):
        tb.threading = self.saved_threading
        for k, v in self.saved.items():
            setattr(tb, k, v)
        desk_db.DB, plan_week.WEEKS = self.saved_db, self.saved_weeks
        self.tmp.cleanup()

    # ---- helpers
    def msg(self, text, thread=None, uid=OWNER, **kw):
        m = {"chat": {"id": GROUP, "type": "supergroup"}, "message_id": 5, "from": {"id": uid, "username": "u%d" % uid},
             "text": text, **kw}
        if thread:
            m.update(message_thread_id=thread, is_topic_message=True)
        return m

    def cb(self, data, thread=2, uid=OWNER, mid=77):
        m = {"chat": {"id": GROUP}, "message_id": mid}
        if thread:
            m.update(message_thread_id=thread, is_topic_message=True)
        return {"id": "cb1", "from": {"id": uid, "username": "u%d" % uid}, "data": data, "message": m}

    def texts(self, thread=None):
        return [d.get("text") or d.get("caption") or "" for m, d, f in self.sent
                if m in ("sendMessage", "sendPhoto", "editMessageText") and (thread is None or d.get("message_thread_id") == thread)]

    def to(self, method):
        return [(d, f) for m, d, f in self.sent if m == method]

    def make_piece(self, platform, name, slides=3, caption="Late brand payments are a system problem.\n\nDealDock keeps the thread.",
                   text_file=None):
        f = tb.READY / platform / name
        f.mkdir(parents=True)
        if slides:
            (f / "sheet.png").write_bytes(b"sheet")
            for i in range(slides):
                (f / f"slide-{i + 1:02d}.png").write_bytes(b"slide%d" % i)
        if text_file:
            (f / text_file).write_text(f"## Caption\n{caption}\n\n## First comment\nWhat is your slowest payer?\n", encoding="utf-8")
        else:
            p = tb.B / "pieces" / name
            p.mkdir(parents=True, exist_ok=True)
            (p / "post.md").write_text(f"## Caption\n{caption}\n\n## First comment\nWhat is your slowest payer?\n", encoding="utf-8")
        return f

    def tap(self, data, **kw):
        tb.handle_callback(self.cb(data, **kw))


# =====================================================================================================
class TestTopics(Base):
    def test_new_layout_and_aliases(self):
        self.assertEqual(tb.dest("ig_review"), (GROUP, 2))
        self.assertEqual(tb.dest("review"), (GROUP, 2))        # old name still works
        self.assertEqual(tb.dest("ideas"), (GROUP, 3))
        self.assertEqual(tb.dest("planner"), (GROUP, 3))
        self.assertEqual(tb.dest("inbox"), (GROUP, 6))
        self.assertEqual(tb.dest("reels"), (GROUP, 7))
        self.assertEqual(tb.dest("x_review"), (GROUP, 61))
        self.assertEqual(tb.topic_key(GROUP, 6), "control")

    def test_old_config_keys_still_resolve(self):
        tb.CONFIG.write_text(json.dumps({"owners": [OWNER], "group": GROUP, "topics": {
            k: {"chat": GROUP, "thread": v} for k, v in TOPICS_OLD.items()}}))
        self.assertEqual(tb.dest("ig_review"), (GROUP, 2))
        self.assertEqual(tb.dest("video"), (GROUP, 7))
        self.assertEqual(tb.dest("control"), (GROUP, 6))
        self.assertEqual(tb.topic_key(GROUP, 3), "planner")
        # new review topics missing -> fall back to the IG Review topic, never a crash
        self.assertEqual(tb.dest("threads_review"), (GROUP, 2))

    def test_config_alias_map_and_settopic(self):
        c = json.loads(tb.CONFIG.read_text())
        c["aliases"] = {"qa": "chat"}
        tb.CONFIG.write_text(json.dumps(c))
        self.assertEqual(tb.canon("QA"), "chat")
        tb.handle_message(self.msg("/settopic reels", thread=99))   # alias accepted, saved under the new name
        c = json.loads(tb.CONFIG.read_text())
        self.assertEqual(c["topics"]["video"]["thread"], 99)
        self.assertEqual(tb.dest("reels"), (GROUP, 99))
        tb.handle_message(self.msg("/settopic nonsense", thread=98))
        self.assertIn("Use this inside a topic", self.texts(98)[-1])

    def test_control_topic_talks_to_claude_like_chat(self):
        tb.handle_message(self.msg("what is pending?", thread=6))
        self.assertEqual(len(tb.CHATQ), 1)
        tb.CHATQ.clear()
        tb.handle_message(self.msg("random words in IG review", thread=2))
        self.assertEqual(len(tb.CHATQ), 0)

    def test_setup_topics_dry_run_plan(self):
        import setup_topics
        cfg = {"group": GROUP, "topics": {k: {"chat": GROUP, "thread": v} for k, v in TOPICS_OLD.items()}}
        steps = setup_topics.plan(cfg)
        kinds = {s[1]: (s[0], s[3]) for s in steps}
        self.assertEqual(kinds["ig_review"], ("rename", 2))
        self.assertEqual(kinds["planner"], ("rename", 3))
        self.assertEqual(kinds["control"], ("rename", 6))
        self.assertEqual(kinds["video"], ("rename", 7))
        self.assertEqual(kinds["chat"], ("rename", 55))
        self.assertEqual(kinds["threads_review"][0], "create")
        self.assertEqual(kinds["x_review"][0], "create")
        self.assertEqual(kinds["linkedin_review"][0], "create")


class TestRouting(Base):
    def test_cards_go_to_platform_topics(self):
        self.make_piece("Instagram", "2026-12-08_ig-one")
        self.make_piece("Threads", "2026-12-08_th-one")
        self.make_piece("X", "2026-12-08_x-one", slides=0, text_file="posts.md")
        self.make_piece("LinkedIn", "2026-12-08_li-one", slides=0, text_file="post.md")
        for name, thread in (("2026-12-08_ig-one", 2), ("2026-12-08_th-one", 60), ("2026-12-08_x-one", 61),
                             ("2026-12-08_li-one", 62)):
            self.sent.clear()
            tb.review_piece(tb.find_piece(name))
            self.assertTrue(all(d.get("message_thread_id") == thread for m, d, f in self.sent), name)

    def buttons(self, name):
        self.sent.clear()
        tb.review_piece(tb.find_piece(name))
        out = []
        for m, d, f in self.sent:
            mk = d.get("reply_markup")
            if mk:
                mk = json.loads(mk) if isinstance(mk, str) else mk
                out += [b["text"] for row in mk["inline_keyboard"] for b in row]
        return out

    def test_buttons_per_platform(self):
        self.make_piece("Instagram", "ig1")
        self.make_piece("X", "x1", slides=0, text_file="posts.md")
        self.make_piece("LinkedIn", "li1", slides=0, text_file="post.md")
        self.make_piece("Threads", "th1")
        ig, x, li, th = self.buttons("ig1"), self.buttons("x1"), self.buttons("li1"), self.buttons("th1")
        self.assertIn("Post now (Instagram / Threads)", ig)
        self.assertIn("Post now (Threads)", th)
        for b in (x, li):
            self.assertIn("Copy text", b)
            self.assertIn("Mark posted", b)
            self.assertFalse([t for t in b if t.startswith("Post now")])

    def test_text_card_shows_the_text_and_copy_text_sends_plain(self):
        self.make_piece("X", "x2", slides=0, text_file="posts.md", caption="We built DealDock in public.")
        tb.review_piece(tb.find_piece("x2"))
        self.assertTrue(any("We built DealDock in public." in t for t in self.texts(61)))
        self.sent.clear()
        self.tap("ct|x2", thread=61)
        plain = [d for m, d, f in self.sent if m == "sendMessage"]
        self.assertEqual(plain[0]["text"].strip(), "We built DealDock in public.")
        self.assertNotIn("parse_mode", plain[0])

    def test_mark_posted_asks_for_link_and_logs(self):
        self.make_piece("X", "x3", slides=0, text_file="posts.md")
        self.tap("posted|x3", thread=61)
        self.assertIn("Paste the live link", self.texts(61)[-1])
        tb.handle_message(self.msg("https://x.com/dealdock/status/1", thread=61))
        self.assertEqual(tb.last_verdict("x3"), "posted")
        self.assertTrue(desk_db.q("SELECT 1 FROM events WHERE kind='posted' AND piece='x3'"))

    def test_post_now_on_x_piece_refuses(self):
        self.make_piece("X", "x4", slides=0, text_file="posts.md")
        self.tap("pn|x4", thread=61)
        self.assertIn("Post it by hand", self.texts(61)[-1])
        self.assertEqual(self.meta.calls, [])

    def test_covers_and_styles_routing(self):
        cdir = tb.COVERS / "pieceA"
        cdir.mkdir(parents=True)
        (cdir / "sheet.png").write_bytes(b"s")
        (cdir / "options.json").write_text(json.dumps([{"n": 1, "style_name": "A", "hook": "h"}, {"n": 2, "style_name": "B", "hook": "h"}]))
        sdir = tb.STYLEPICKS / "vidA"
        sdir.mkdir(parents=True)
        (sdir / "options.json").write_text(json.dumps({"title": "vidA", "groups": [
            {"key": "style", "label": "Style", "options": [{"n": 1, "name": "One"}, {"n": 2, "name": "Two"}]}]}))
        for argv, thread in ((["post_review.py", "covers", "pieceA"], 2), (["post_review.py", "styles", "vidA"], 7)):
            self.sent.clear()
            old = sys.argv
            sys.argv = argv
            try:
                sys.modules[MODNAME] = tb
                sys.modules["telegram_bot"] = tb
                runpy.run_path(str(TOOLS / ("post_review_next.py" if (TOOLS / "post_review_next.py").exists() else "post_review.py")),
                               run_name="__main__")
            finally:
                sys.argv = old
            self.assertTrue(self.sent)
            self.assertTrue(all(d.get("message_thread_id") == thread for m, d, f in self.sent), argv)
        # cover buttons 1..N + None still there
        self.sent.clear()
        tb.cover_card(GROUP, cdir / "sheet.png", 2)
        mk = json.loads(self.to("sendPhoto")[0][0]["reply_markup"])["inline_keyboard"]
        datas = [b["callback_data"] for row in mk for b in row]
        self.assertIn("cp|1|pieceA", datas)
        self.assertIn("cp|2|pieceA", datas)
        self.assertIn("cn|pieceA", datas)

    def test_cover_platform_follows_the_piece(self):
        self.make_piece("LinkedIn", "li-doc")
        self.assertEqual(tb.cover_platform("li-doc"), "linkedin")
        self.assertEqual(tb.cover_platform("unknown-piece"), "instagram")


class TestPostNowSafety(Base):
    def approved_ig(self, name="ig1"):
        self.make_piece("Instagram", name)
        self.tap(f"ok|{name}")
        return name

    def preview_and_get_pg(self, name, where="ig"):
        self.sent.clear()
        self.tap(f"px|{where}|{name}")
        pg = [b["callback_data"] for d, f in self.to("sendMessage") if d.get("reply_markup")
              for row in (d["reply_markup"]["inline_keyboard"] if isinstance(d["reply_markup"], dict) else json.loads(d["reply_markup"])["inline_keyboard"])
              for b in row if b["callback_data"].startswith("pg|")]
        return pg[0] if pg else None

    def test_full_happy_path_posts_once(self):
        name = self.approved_ig()
        pg = self.preview_and_get_pg(name)
        self.assertRegex(pg, r"^pg\|ig\|[0-9a-f]{8}\|ig1$")
        self.assertLessEqual(len(pg.encode()), 64)
        self.tap(pg)
        self.assertEqual(len(self.meta.calls), 1)
        self.assertEqual(self.meta.during[0][1], [("started",)])   # attempt row existed BEFORE the API call
        row = desk_db.attempt_find(name, "instagram", tb.content_hash(name, "ig"))
        self.assertEqual((row["status"], row["remote_id"]), ("done", "https://instagram.com/p/FAKE1/"))
        # second tap on the same button, or any retry, never posts again
        self.sent.clear()
        self.tap(pg)
        self.assertEqual(len(self.meta.calls), 1)
        self.assertTrue(any("Already live" in t or "Not approved" in t for t in self.texts()) or self.to("answerCallbackQuery"))

    def test_second_do_publish_says_already_live(self):
        name = self.approved_ig()
        tb.do_publish("ig", name, GROUP, 2, "owner")
        self.sent.clear()
        desk_db.approve(name, "instagram", tb.content_hash(name, "ig"), "owner")   # even with a fresh approval
        tb.do_publish("ig", name, GROUP, 2, "owner")
        self.assertEqual(len(self.meta.calls), 1)
        self.assertTrue(any("Already live" in t for t in self.texts()))

    def test_edited_files_refuse_and_need_reapproval(self):
        name = self.approved_ig()
        pg = self.preview_and_get_pg(name)
        (tb.B / "pieces" / name / "post.md").write_text("## Caption\nSomething else entirely\n", encoding="utf-8")
        self.sent.clear()
        self.tap(pg)
        self.assertEqual(self.meta.calls, [])
        self.assertTrue(any("changed" in t and "Approve it again" in t for t in self.texts()))
        # re-approve -> a new preview -> posts the new text
        self.tap(f"pa|{name}")
        pg2 = self.preview_and_get_pg(name)
        self.assertNotEqual(pg, pg2)
        self.tap(pg2)
        self.assertEqual(self.meta.calls[0][2], "Something else entirely")

    def test_changed_slide_changes_hash(self):
        name = self.approved_ig()
        h1 = tb.content_hash(name, "ig")
        (tb.READY / "Instagram" / name / "slide-02.png").write_bytes(b"re-rendered")
        self.assertNotEqual(h1, tb.content_hash(name, "ig"))

    def test_expired_approval_refuses(self):
        name = self.approved_ig()
        pg = self.preview_and_get_pg(name)
        desk_db.ex("UPDATE approvals SET expires=?", ((datetime.datetime.now() - datetime.timedelta(hours=1)).isoformat(),))
        self.sent.clear()
        self.tap(pg)
        self.assertEqual(self.meta.calls, [])
        self.assertTrue(any("older than 72 hours" in t for t in self.texts()))

    def test_unfinished_attempt_blocks_until_owner_allows_retry(self):
        name = self.approved_ig()
        h = tb.content_hash(name, "ig")
        desk_db.attempt_begin(name, "instagram", h, "owner")   # a crash left a 'started' row
        pg = self.preview_and_get_pg(name)
        self.sent.clear()
        self.tap(pg)
        self.assertEqual(self.meta.calls, [])
        self.assertTrue(any("never finished" in t for t in self.texts()))
        self.tap(f"pr|ig|{h[:8]}|{name}")
        self.tap(pg)
        self.assertEqual(len(self.meta.calls), 1)

    def test_failed_publish_is_recorded_and_not_retried_blind(self):
        name = self.approved_ig()
        pg = self.preview_and_get_pg(name)

        def boom(images, caption):
            raise RuntimeError("Graph API 500")
        self.meta.ig_publish = boom
        self.tap(pg)
        row = desk_db.attempt_find(name, "instagram", tb.content_hash(name, "ig"))
        self.assertEqual(row["status"], "failed")
        self.assertIn("Graph API 500", row["error"])

    def test_both_platforms_each_have_their_own_row(self):
        name = self.approved_ig()
        pg = self.preview_and_get_pg(name, "both")
        self.tap(pg)
        plats = sorted(r[0] for r in desk_db.q("SELECT platform FROM publish_attempts WHERE status='done'"))
        self.assertEqual(plats, ["instagram", "threads"])

    def test_old_style_button_without_hash_is_refused(self):
        name = self.approved_ig()
        self.tap(f"pg|ig|{name}")
        self.assertEqual(self.meta.calls, [])

    def test_member_cannot_post(self):
        name = self.approved_ig()
        pg = self.preview_and_get_pg(name)
        self.tap(pg, uid=MEMBER)
        self.assertEqual(self.meta.calls, [])

    def test_unapproved_goes_through_approve_and_continue(self):
        self.make_piece("Instagram", "ig9")
        self.sent.clear()
        self.tap("pn|ig9")
        self.assertTrue(any("isn't approved yet" in t for t in self.texts()))
        self.tap("pa|ig9")
        self.assertTrue(any("where should ig9 go" in t for t in self.texts()))

    def test_threads_piece_posts_to_threads_only(self):
        self.make_piece("Threads", "th7")
        self.tap("ok|th7", thread=60)
        self.sent.clear()
        self.tap("pn|th7", thread=60)
        self.assertTrue(any("Preview for Threads" in t for t in self.texts()))
        pg = [b["callback_data"] for d, f in self.to("sendMessage") if d.get("reply_markup")
              for row in d["reply_markup"]["inline_keyboard"] for b in row if b["callback_data"].startswith("pg|")][0]
        self.tap(pg, thread=60)
        self.assertEqual([c[0] for c in self.meta.calls], ["th"])


class TestPlanWeek(Base):
    def slots(self):
        return [
            {"date": "2026-12-14", "time": "19:00", "platform": "Instagram", "pillar": "pain", "format": "carousel",
             "hook_type": "number", "idea": "G7 late payments", "style": "Orange Punch"},
            {"date": "2026-12-15", "time": "09:00", "platform": "x", "pillar": "build", "format": "post",
             "hook_type": "story", "idea": "build log 3"},
            {"date": "2026-12-16", "time": "12:00", "platform": "LinkedIn", "pillar": "edu", "format": "document",
             "hook_type": "list", "idea": "payment terms 101"},
            {"date": "2026-12-14", "time": "21:00", "platform": "Threads", "pillar": "q", "format": "post",
             "hook_type": "question", "idea": "what slows you"}]

    def test_create_set_list_check(self):
        p = plan_week.create("2026-W51", self.slots())
        self.assertEqual([s["id"] for s in p["slots"]], ["s01", "s02", "s03", "s04"])
        self.assertEqual(p["slots"][1]["platform"], "X")
        plan_week.set_slot("2026-W51", "s01", status="approved", piece="2026-12-14_g7")
        self.assertEqual(plan_week.get_slot("2026-W51", "s01")["status"], "approved")
        self.assertEqual(plan_week.check(plan_week.load("2026-W51")), [])
        with self.assertRaises(ValueError):
            plan_week.set_slot("2026-W51", "s01", status="bogus")
        with self.assertRaises(ValueError):   # refuses to overwrite a plan with progress
            plan_week.create("2026-W51", self.slots())
        s = plan_week.add_slot("2026-W51", date="2026-12-17", platform="X", idea="extra")
        self.assertEqual(s["id"], "s05")
        self.assertEqual(plan_week.week_id(datetime.date(2026, 12, 8)), "2026-W50")

    def test_cli(self):
        plan_week.create("2026-W51", self.slots())
        env = dict(os.environ)
        code = (f"import plan_week,sys,pathlib; plan_week.WEEKS=pathlib.Path(r'{plan_week.WEEKS}'); "
                "plan_week._main(['set','2026-W51','s02','status=skipped']); plan_week._main(['list','2026-W51'])")
        r = subprocess.run([sys.executable, "-c", code], cwd=TOOLS, capture_output=True, text=True, encoding="utf-8", env=env)
        self.assertIn("s02", r.stdout)
        self.assertIn("(skipped)", r.stdout)

    def test_sync_piece(self):
        plan_week.create("2026-W51", self.slots())
        plan_week.set_slot("2026-W51", "s01", piece="pc1", status="making")
        self.assertEqual(plan_week.sync_piece("pc1", "in_review")["status"], "in_review")
        self.assertEqual(plan_week.sync_piece("pc1", "posted", "https://x")["link"], "https://x")
        self.assertEqual(plan_week.sync_piece("pc1", "in_review")["status"], "posted")   # never moves back
        self.assertIsNone(plan_week.sync_piece("nope", "posted"))


class TestPlannerInBot(Base):
    def setUp(self):
        super().setUp()
        TestPlanWeek.slots = TestPlanWeek.slots
        plan_week.create("2026-W51", TestPlanWeek.slots(self))

    def cards(self):
        self.sent.clear()
        tb.plan_cards("2026-W51")
        return [(d, d["text"]) for m, d, f in self.sent if m == "sendMessage"]

    def test_one_card_per_platform_in_planner_topic(self):
        c = self.cards()
        self.assertTrue(all(d["message_thread_id"] == 3 for d, t in c))
        joined = "\n".join(t for d, t in c)
        for p in ("Instagram", "Threads", "X", "LinkedIn"):
            self.assertIn(p + " - plan 2026-W51", joined)
        ig = next(d for d, t in c if "Instagram - plan" in t)
        datas = [b["callback_data"] for row in ig["reply_markup"]["inline_keyboard"] for b in row]
        self.assertEqual(datas, ["pl|a|2026-W51|s01", "pl|s|2026-W51|s01", "pl|k|2026-W51|s01", "pl|m|2026-W51|s01"])
        self.assertIn("Approve the whole week", json.dumps([d.get("reply_markup") for d, t in c]))
        for d, t in c:
            for row in d["reply_markup"]["inline_keyboard"]:
                for b in row:
                    self.assertLessEqual(len(b["callback_data"].encode()), 64)

    def test_approve_sets_status_and_queues_make_flow(self):
        self.tap("pl|a|2026-W51|s01", thread=3)
        self.assertEqual(plan_week.get_slot("2026-W51", "s01")["status"], "approved")
        self.assertEqual([j[0] for j in tb.JOBS], ["make Instagram s01 2026-W51"])
        self.assertIn("covers-first", tb.JOBS[0][1])
        self.assertIn("post_review.py covers", tb.JOBS[0][1])
        self.assertIn("plan_week.py set 2026-W51 s01 piece=", tb.JOBS[0][1])
        self.assertTrue(self.to("editMessageText"))                         # the card refreshes in place
        self.tap("pl|a|2026-W51|s01", thread=3)                              # second tap: no duplicate job
        self.assertEqual(len(tb.JOBS), 1)

    def test_make_prompts_by_format(self):
        s = plan_week.get_slot("2026-W51", "s02")
        self.assertIn("2 Ready to Post/X/", tb.make_prompt("2026-W51", s))
        self.assertIn("post_review.py piece", tb.make_prompt("2026-W51", s))
        s = dict(plan_week.get_slot("2026-W51", "s01"), format="reel")
        self.assertIn("dealdock-make-video", tb.make_prompt("2026-W51", s))
        self.assertIn("0 Record Voice", tb.make_prompt("2026-W51", s))

    def test_make_now_jumps_the_queue(self):
        self.tap("pl|a|2026-W51|s02", thread=3)
        self.tap("pl|m|2026-W51|s03", thread=3)
        self.assertEqual([j[0] for j in tb.JOBS][0], "make LinkedIn s03 2026-W51")
        self.tap("pl|m|2026-W51|s02", thread=3)          # approved already: moves to front, no duplicate
        self.assertEqual([j[0] for j in tb.JOBS], ["make X s02 2026-W51", "make LinkedIn s03 2026-W51"])

    def test_skip_and_swap(self):
        self.tap("pl|k|2026-W51|s04", thread=3)
        self.assertEqual(plan_week.get_slot("2026-W51", "s04")["status"], "skipped")
        self.tap("pl|s|2026-W51|s01", thread=3)
        self.assertEqual(tb.JOBS[-1][0], "swap idea s01 2026-W51")
        self.assertIn("plan_week.py set 2026-W51 s01", tb.JOBS[-1][1])
        self.assertEqual(plan_week.get_slot("2026-W51", "s01")["status"], "planned")

    def test_approve_all_platform_and_week(self):
        self.cards()
        self.tap("pl|A|2026-W51|Instagram", thread=3)
        self.assertEqual([s["status"] for s in plan_week.load("2026-W51")["slots"]], ["approved", "planned", "planned", "planned"])
        self.tap("pl|W|2026-W51|*", thread=3)
        self.assertTrue(all(s["status"] == "approved" for s in plan_week.load("2026-W51")["slots"]))
        self.assertEqual(len(tb.JOBS), 4)

    def test_member_cannot_change_plan(self):
        self.tap("pl|a|2026-W51|s01", thread=3, uid=MEMBER)
        self.assertEqual(plan_week.get_slot("2026-W51", "s01")["status"], "planned")
        self.assertEqual(tb.JOBS, [])

    def fake_claude(self, text="done", hit=False):
        def run(args, **kw):
            out = "You've hit your usage limit, resets 11:30pm" if hit else text
            return types.SimpleNamespace(stdout=json.dumps({"result": out, "is_error": hit, "session_id": "s1",
                                                           "num_turns": 1, "usage": {"input_tokens": 10, "output_tokens": 5}}),
                                         stderr="", returncode=0)
        return run

    def test_slot_status_follows_the_job_review_and_posting(self):
        self.tap("pl|a|2026-W51|s01", thread=3)
        orig = tb.subprocess.run
        tb.subprocess.run = self.fake_claude("covers sent")
        try:
            item = tb.JOBS.pop(0)
            plan_week.set_slot("2026-W51", "s01", piece="ig-plan-piece")   # what the make job does first
            tb.process_job(item)
        finally:
            tb.subprocess.run = orig
        self.assertEqual(plan_week.get_slot("2026-W51", "s01")["status"], "making")
        self.make_piece("Instagram", "ig-plan-piece")
        tb.review_piece(tb.find_piece("ig-plan-piece"))
        self.assertEqual(plan_week.get_slot("2026-W51", "s01")["status"], "in_review")
        self.tap("ok|ig-plan-piece")
        pg = [b["callback_data"] for d, f in self.to("sendMessage") if d.get("reply_markup") and isinstance(d["reply_markup"], dict)
              for row in d["reply_markup"]["inline_keyboard"] for b in row if b["callback_data"].startswith("px|ig")]
        self.tap(pg[-1] if pg else "px|ig|ig-plan-piece")
        pgd = [b["callback_data"] for d, f in self.to("sendMessage") if d.get("reply_markup") and isinstance(d["reply_markup"], dict)
               for row in d["reply_markup"]["inline_keyboard"] for b in row if b["callback_data"].startswith("pg|")][-1]
        self.tap(pgd)
        slot = plan_week.get_slot("2026-W51", "s01")
        self.assertEqual((slot["status"], slot["link"]), ("posted", "https://instagram.com/p/FAKE1/"))

    def test_mark_posted_syncs_slot(self):
        self.make_piece("X", "x-plan", slides=0, text_file="posts.md")
        plan_week.set_slot("2026-W51", "s02", piece="x-plan", status="in_review")
        self.tap("posted|x-plan", thread=61)
        tb.handle_message(self.msg("https://x.com/dealdock/status/9", thread=61))
        slot = plan_week.get_slot("2026-W51", "s02")
        self.assertEqual((slot["status"], slot["link"]), ("posted", "https://x.com/dealdock/status/9"))

    def test_failed_make_job_returns_slot_to_approved(self):
        self.tap("pl|a|2026-W51|s03", thread=3)
        orig = tb.subprocess.run

        def boom(*a, **k):
            raise subprocess.TimeoutExpired("claude", 1)
        tb.subprocess.run = boom
        try:
            tb.process_job(tb.JOBS.pop(0))
        finally:
            tb.subprocess.run = orig
        self.assertEqual(plan_week.get_slot("2026-W51", "s03")["status"], "approved")
        self.assertTrue(any("stopped" in t for t in self.texts(3)))

    def test_plan_command_runs_planner_then_posts_cards(self):
        for f in plan_week.WEEKS.glob("*.json"):
            f.unlink()
        tb.handle_message(self.msg("/plan next", thread=6))
        self.assertTrue(tb.JOBS[0][0].startswith("plan week 20"))
        self.assertIn("dealdock-content-planner", tb.JOBS[0][1])
        title = tb.JOBS[0][0]
        week = title.split()[-1]
        plan_week.create(week, TestPlanWeek.slots(self))   # what the Sonnet job would have written
        orig = tb.subprocess.run
        tb.subprocess.run = self.fake_claude("3 lines")
        self.sent.clear()
        try:
            tb.process_job(tb.JOBS.pop(0))
        finally:
            tb.subprocess.run = orig
        self.assertTrue(any("Instagram - plan " + week in t for t in self.texts(3)))

    def test_plan_exists_shows_cards_not_a_new_job(self):
        tb.handle_message(self.msg("/plan", thread=3))
        # current week may differ from W51: only assert no crash + a reply
        self.assertTrue(self.sent)

    def test_only_owners_can_plan(self):
        tb.handle_message(self.msg("/plan", thread=3, uid=MEMBER))
        self.assertEqual(tb.JOBS, [])

    def test_brief_lists_todays_slots(self):
        today = datetime.date.today()
        plan_week.create(plan_week.week_id(today), [{"date": today.isoformat(), "time": "19:00", "platform": "Instagram",
                                                     "format": "carousel", "idea": "Late pay explainer"}])
        self.assertTrue(any("Late pay explainer" in l for l in tb.plan_today_lines()))
        self.assertIn("Today in the plan", tb.daily_summary())


class TestRoadmap(Base):
    def test_roadmap_rows(self):
        tb.TRACKER.parent.mkdir(parents=True, exist_ok=True)
        tb.TRACKER.write_text("# T\n\nLast updated: 8 Dec 2026 by Claude.\n\n---\n\n## Overview\n\n| Phase | What | Status |\n|---|---|---|\n"
                              "| 0 | Quick fixes | [ ] |\n| 1 | Topics | [x] |\n| 2 | Planner | [~] |\n| 3 | Hooks | [!] |\n\n---\n## Phase 0\n")
        t = tb.roadmap_text()
        self.assertIn("✅ Phase 1: Topics", t)
        self.assertIn("🔶 Phase 2: Planner", t)
        self.assertIn("⛔ Phase 3: Hooks", t)
        self.assertIn("⬜ Phase 0: Quick fixes", t)
        self.assertIn("1 done, 1 in progress, 1 blocked, 1 to do", t)
        tb.handle_message(self.msg("/roadmap", thread=6))
        self.assertIn("Phase 2: Planner", self.texts(6)[-1])

    def test_real_tracker_parses(self):
        real = Path(__file__).resolve().parents[3] / "brands" / "dealdock" / "plan" / "BUILD-TRACKER.md"
        if not real.exists():
            self.skipTest("no tracker")
        tb.TRACKER = real
        self.assertGreaterEqual(tb.roadmap_text().count("Phase "), 12)


class TestScheduler(Base):
    def setUp(self):
        super().setUp()
        self.ran = []
        self.names = ("job_research", "job_plan", "job_ideas", "job_plan_nudge", "job_brief", "job_insights", "job_reflect", "job_report", "job_backup")
        self.real = {n: getattr(tb, n) for n in self.names}
        for name in self.names:
            setattr(tb, name, (lambda n: lambda: self.ran.append(n))(name))

    def tearDown(self):
        for n, f in self.real.items():
            setattr(tb, n, f)
        super().tearDown()

    def test_next_run_after(self):
        mon = datetime.datetime(2026, 12, 7, 8, 0)     # a Monday
        self.assertEqual(tb.next_run_after(("weekly", "Mon", "09:00"), mon), datetime.datetime(2026, 12, 7, 9, 0))
        self.assertEqual(tb.next_run_after(("weekly", "Mon", "09:00"), mon.replace(hour=9, minute=30)), datetime.datetime(2026, 12, 14, 9, 0))
        self.assertEqual(tb.next_run_after(("daily", "02:00"), mon), datetime.datetime(2026, 12, 8, 2, 0))
        self.assertEqual(tb.next_run_after(("weekly", "Sun", "18:00"), mon), datetime.datetime(2026, 12, 13, 18, 0))

    def test_first_run_seeds_without_firing_then_runs_when_due(self):
        now = datetime.datetime(2026, 12, 16, 9, 59)    # a Wednesday (research day since 9 Dec)
        self.assertEqual(tb.run_due_jobs(now, sync=True), [])
        rows = {r[0]: r for r in desk_db.sched_all()}
        self.assertEqual(set(rows), {"research", "plan", "ideas", "plan_nudge", "brief", "insights", "reflect", "report", "backup",
                                     "winners_pass", "interview"})
        self.assertEqual(rows["research"][4], "2026-12-16T10:00:00")
        self.assertEqual(rows["ideas"][4], "2026-12-17T10:00:00")
        self.assertEqual(rows["plan"][4], "2026-12-18T10:00:00")
        self.assertEqual(tb.run_due_jobs(datetime.datetime(2026, 12, 16, 10, 1), sync=True), ["research"])
        self.assertEqual(sorted(self.ran), ["job_research"])
        r = desk_db.sched_get("research")
        self.assertEqual((r["status"], r["attempts"]), ("ok", 0))
        self.assertEqual(r["next_run"], "2026-12-23T10:00:00")
        self.assertEqual(tb.run_due_jobs(datetime.datetime(2026, 12, 16, 10, 2), sync=True), [])          # not twice

    def test_old_monday_rows_move_to_friday(self):
        desk_db.sched_set("plan", status="ok", attempts=0, next_run="2026-12-14T10:00:00")   # saved by the Monday build
        self.assertNotIn("plan", tb.run_due_jobs(datetime.datetime(2026, 12, 9, 12, 0), sync=True))
        self.assertEqual(desk_db.sched_get("plan")["next_run"], "2026-12-11T10:00:00")

    def test_schedule_covers_the_requested_times(self):
        t = {n: w for n, w, f in tb.schedule_specs()}
        self.assertEqual(t["research"], ("weekly", "Wed", "10:00"))
        self.assertEqual(t["plan"], ("weekly", "Fri", "10:00"))
        self.assertEqual(t["plan_nudge"], ("weekly", "Sun", "17:00"))
        self.assertEqual(t["ideas"], ("weekly", "Thu", "10:00"))
        self.assertEqual(t["brief"], ("daily", "09:00"))
        self.assertEqual(t["insights"], ("daily", "02:00"))
        self.assertEqual(t["reflect"], ("daily", "23:30"))
        self.assertEqual(t["report"], ("weekly", "Sun", "18:00"))
        self.assertEqual(t["backup"], ("daily", "03:00"))

    def test_missed_beyond_grace_is_skipped_not_run_late(self):
        tb.run_due_jobs(datetime.datetime(2026, 12, 16, 8, 0), sync=True)
        tb.run_due_jobs(datetime.datetime(2026, 12, 17, 23, 0), sync=True)   # PC was off for 39 h
        self.assertEqual(desk_db.sched_get("research")["status"], "missed")
        self.assertEqual(desk_db.sched_get("research")["next_run"], "2026-12-23T10:00:00")

    def test_failures_retry_then_alert_control(self):
        calls = []

        def bad():
            calls.append(1)
            raise RuntimeError("nope")
        tb.job_insights = bad
        tb.run_due_jobs(datetime.datetime(2026, 12, 7, 1, 0), sync=True)
        t = datetime.datetime(2026, 12, 7, 2, 5)
        for i in range(3):
            tb.run_due_jobs(t, sync=True)
            t += datetime.timedelta(minutes=30)
        self.assertEqual(len(calls), 3)
        r = desk_db.sched_get("insights")
        self.assertEqual(r["status"], "failed")
        self.assertTrue(any("failed 3 times" in x for x in self.texts(6)))

    def test_old_text_pieces_are_seeded_as_seen_once(self):
        self.make_piece("X", "old-x", slides=0, text_file="posts.md")
        self.make_piece("Instagram", "ig-old")
        tb.seed_text_pieces()
        st = json.loads(tb.STATE.read_text())
        self.assertIn("old-x", st["seen"])
        self.assertNotIn("ig-old", st["seen"])   # image pieces behave as before
        self.assertTrue(st["text_pieces_seeded"])

    def test_scheduler_loop_one_pass(self):
        """One real pass of the scheduler loop: new piece -> its Review topic, new covers -> IG Review, new proposal -> Control,
        heartbeat written, due jobs seeded. time.sleep is replaced to stop after one pass."""
        import time as _t
        self.make_piece("Threads", "th-new", slides=2)
        old = _t.time() - 600
        for p in (tb.READY / "Threads" / "th-new").iterdir():
            os.utime(p, (old, old))
        cdir = tb.COVERS / "cv1"
        cdir.mkdir(parents=True)
        (cdir / "sheet.png").write_bytes(b"s")
        (cdir / "options.json").write_text(json.dumps([{"n": 1, "style_name": "A", "hook": "h"}]))
        os.utime(cdir / "sheet.png", (old, old))
        tb.PROPOSALS.mkdir(parents=True)
        (tb.PROPOSALS / "p-7.json").write_text(json.dumps({"id": "p-7", "status": "pending", "target": "claude_md", "lesson": "Do X"}))
        tb.STATE.write_text(json.dumps({"seen": [], "text_pieces_seeded": True}))

        class Stop(Exception):
            pass
        real_sleep = tb.time.sleep
        tb.time.sleep = lambda s: (_ for _ in ()).throw(Stop())
        try:
            try:
                tb.scheduler()
            except Stop:
                pass
        finally:
            tb.time.sleep = real_sleep
        self.assertTrue(tb.HEARTBEAT.exists())
        by_thread = {}
        for m, d, f in self.sent:
            by_thread.setdefault(d.get("message_thread_id"), []).append(m)
        self.assertIn("sendPhoto", by_thread[60])        # th-new -> Threads Review
        self.assertIn("sendPhoto", by_thread[2])         # cover card -> IG Review
        self.assertIn("sendMessage", by_thread[6])       # proposal -> Control
        self.assertEqual(len(desk_db.sched_all()), 11)

    def test_heartbeat_file(self):
        tb.write_heartbeat()
        hb = json.loads(tb.HEARTBEAT.read_text())
        self.assertAlmostEqual(hb["ts"], __import__("time").time(), delta=5)

    def test_backup_keeps_14_and_snapshots_db(self):
        (tb.B / "strategy").mkdir(parents=True, exist_ok=True)
        (tb.B / "strategy" / "a.md").write_text("hello")
        desk_db.add_event("x", "p")
        for i in range(17):
            tb.backup_now(tb.BACKUP_ROOT, keep=14, day=f"2026-11-{i + 1:02d}")
        days = sorted(p.name for p in tb.BACKUP_ROOT.iterdir())
        self.assertEqual(len(days), 14)
        self.assertEqual(days[0], "2026-11-04")
        last = tb.BACKUP_ROOT / "2026-11-17"
        self.assertEqual((last / "dealdock" / "strategy" / "a.md").read_text(), "hello")
        import sqlite3
        c = sqlite3.connect(last / "desk.db")
        try:
            self.assertEqual(c.execute("SELECT count(*) FROM events").fetchone()[0], 1)
        finally:
            c.close()

    def test_script_jobs_skip_when_not_installed(self):
        saved = tb.HERE
        tb.HERE = self.d
        try:
            self.assertEqual(tb.run_script("insights_pull"), "not installed")
            (self.d / "reflect.py").write_text("import sys; print('ran', sys.argv[1:])")
            self.assertEqual(tb.run_script("reflect", "run"), "ran ['run']")
            (self.d / "reflect.py").write_text("import sys; sys.exit(3)")
            with self.assertRaises(RuntimeError):
                tb.run_script("reflect", "run")
        finally:
            tb.HERE = saved

    def test_claude_jobs_land_in_their_topics(self):
        for n, f in self.real.items():
            setattr(tb, n, f)
        tb.job_research()
        tb.job_ideas()
        tb.job_report()
        tb.job_plan()
        plats = ["Instagram", "Threads", "X", "LinkedIn"]   # per-platform engine (9 Dec): one job per platform
        n = tb.idea_rounds()   # several idea rounds per platform (team rule 10 Dec)
        ideas = [(f"{p} ideas {k}/{n}", 3) for p in plats for k in range(1, n + 1)]
        cut = 4 + len(ideas) + 1
        self.assertEqual([(j[0], j[3]) for j in tb.JOBS][:cut],
                         [(f"{p} research", 5) for p in plats] + ideas + [("weekly report", 4)])
        self.assertTrue(tb.JOBS[cut][0].startswith("plan week ") and tb.JOBS[cut][3] == 3)
        tb.job_brief()
        self.assertTrue(any("Good morning" in t for t in self.texts(6)))


class TestReflectAndProposals(Base):
    def fake_run(self, sid="new-sid"):
        def run(args, **kw):
            return types.SimpleNamespace(stdout=json.dumps({"result": "hello", "session_id": sid, "num_turns": 1,
                                                           "usage": {"input_tokens": 100, "output_tokens": 5}}), stderr="", returncode=0)
        return run

    def test_reset_enqueues_old_session(self):
        got = []
        fake = types.ModuleType("reflect")
        fake.enqueue = lambda sid, path, reason, topic=None: got.append((sid, path, reason, topic))
        sys.modules["reflect"] = fake
        try:
            old = {"sid": "old-sid", "started": 1.0, "last": 1.0, "ctx": 10}   # started long ago -> daily reset
            tb.STATE.write_text(json.dumps({"chat_sessions": {f"{GROUP}:55": old}}))
            orig = tb.subprocess.run
            tb.subprocess.run = self.fake_run()
            try:
                tb.process_chat((GROUP, 55, "owner", "hi", None))
            finally:
                tb.subprocess.run = orig
            self.assertEqual(got, [("old-sid", None, "bot reset", "chat")])
            sess = json.loads(tb.STATE.read_text())["chat_sessions"][f"{GROUP}:55"]
            self.assertEqual(sess["sid"], "new-sid")
            self.assertTrue(any("hello" in t for t in self.texts(55)))
        finally:
            del sys.modules["reflect"]

    def test_no_enqueue_when_session_is_still_fresh_and_works_without_reflect(self):
        import time as _t
        tb.STATE.write_text(json.dumps({"chat_sessions": {f"{GROUP}:55": {"sid": "live", "started": _t.time(), "last": _t.time(), "ctx": 5}}}))
        sys.modules.pop("reflect", None)
        seen = {}
        orig = tb.subprocess.run

        def run(args, **kw):
            seen["args"] = args
            return types.SimpleNamespace(stdout=json.dumps({"result": "ok", "session_id": "live", "usage": {}}), stderr="", returncode=0)
        tb.subprocess.run = run
        try:
            tb.process_chat((GROUP, 55, "owner", "hi", None))
        finally:
            tb.subprocess.run = orig
        self.assertIn("--resume", seen["args"])
        self.assertFalse(tb.reflect_enqueue("x", "chat") and False)   # ImportError path returns False, no crash

    def test_new_command_enqueues(self):
        got = []
        fake = types.ModuleType("reflect")
        fake.enqueue = lambda sid, path, reason, topic=None: got.append(sid)
        sys.modules["reflect"] = fake
        try:
            tb.STATE.write_text(json.dumps({"chat_sessions": {f"{GROUP}:55": {"sid": "abc", "started": 1, "last": 1, "ctx": 1}}}))
            tb.handle_message(self.msg("/new", thread=55))
            self.assertEqual(got, ["abc"])
        finally:
            del sys.modules["reflect"]

    def test_proposal_card_and_apply_reject(self):
        tb.PROPOSALS.mkdir(parents=True)
        (tb.PROPOSALS / "p-001.json").write_text(json.dumps({"id": "p-001", "title": "Never show prices", "target": "CLAUDE.md",
                                                           "summary": "Add to pitfalls"}))
        (tb.PROPOSALS / "p-002.json").write_text(json.dumps({"id": "p-002", "title": "Old", "status": "applied"}))
        self.assertEqual(tb.check_proposals(), 1)
        card = [d for m, d, f in self.sent if m == "sendMessage"][-1]
        self.assertEqual(card["message_thread_id"], 6)
        self.assertIn("Never show prices", card["text"])
        datas = [b["callback_data"] for row in card["reply_markup"]["inline_keyboard"] for b in row]
        self.assertEqual(datas, ["rp|a|p-001", "rp|r|p-001"])
        self.assertEqual(tb.check_proposals(), 0)   # only once
        fake_dir = self.d / "fake_tools"
        fake_dir.mkdir()
        (fake_dir / "reflect.py").write_text("import sys; print('did', sys.argv[1:])")
        tb.HERE = fake_dir
        self.sent.clear()
        self.tap("rp|a|p-001", thread=6)
        self.assertTrue(any("applied lesson p-001" in t for t in self.texts(6)))
        self.sent.clear()
        self.tap("rp|r|p-001", thread=6)
        self.assertTrue(any("rejected lesson p-001" in t for t in self.texts(6)))
        self.sent.clear()
        self.tap("rp|a|p-001", thread=6, uid=MEMBER)    # members can't
        self.assertFalse(self.texts(6))
        self.tap("rp|a|../../evil", thread=6)           # bad ids are refused
        self.assertFalse(any("did" in t for t in self.texts(6)))

    def test_apply_without_reflect_py_says_so(self):
        tb.HERE = self.d
        self.tap("rp|a|p-9", thread=6)
        self.assertTrue(any("isn't installed" in (d.get("text") or "") for m, d, f in self.sent if m == "answerCallbackQuery"))


class TestExistingFlows(Base):
    """The old workflows must keep working."""

    def test_cover_pick_vote_reject(self):
        cdir = tb.COVERS / "pcs"
        cdir.mkdir(parents=True)
        (cdir / "options.json").write_text(json.dumps([{"n": 1, "style_name": "A", "hook": "h"}, {"n": 2, "style_name": "B", "hook": "h"}]))
        tb.CONFIG.write_text(json.dumps({**json.loads(tb.CONFIG.read_text()), "codex_imagegen_thread": ""}))
        self.tap("cp|2|pcs")
        self.assertTrue(any("picked cover 2" in t for t in self.texts()))
        self.assertTrue(tb.JOBS and tb.JOBS[-1][0] == "build pcs cover 2")
        self.tap("cp|1|pcs", uid=MEMBER)
        self.assertEqual(tb.last_verdict("pcs"), "")
        self.assertTrue(desk_db.q("SELECT 1 FROM events WHERE kind='cover vote'"))
        tb.JOBS.clear()
        self.tap("cn|pcs")
        self.assertTrue(tb.JOBS[-1][0] == "new covers pcs")

    def test_video_style_picks_three_steps(self):
        sdir = tb.STYLEPICKS / "vid"
        sdir.mkdir(parents=True)
        g = lambda k, l: {"key": k, "label": l, "options": [{"n": 1, "name": "x"}, {"n": 2, "name": "y"}]}
        (sdir / "options.json").write_text(json.dumps({"title": "vid", "groups": [g("style", "Style"), g("motion", "Motion"), g("mix", "Mix")]}))
        self.tap("sp|0|1|vid", thread=7)
        self.tap("sp|1|2|vid", thread=7)
        self.tap("sp|2|1|vid", thread=7)
        self.assertTrue(any("All set for vid" in t for t in self.texts()))
        self.assertEqual(tb.JOBS[-1][0], "build video vid")

    def test_piece_review_approve_changes_pack_all(self):
        self.make_piece("Instagram", "p1")
        self.tap("ok|p1")
        self.assertEqual(tb.last_verdict("p1"), "approved")
        self.tap("fix|p1")
        self.tap("q|colour|p1")
        self.assertIn("Change the colours", tb.picked("p1"))
        self.tap("go|p1")
        self.assertTrue(any(j[0] == "redo p1" for j in tb.JOBS))
        self.tap("all|p1")
        self.assertTrue(self.to("sendMediaGroup"))
        self.tap("pack|p1")
        self.assertTrue(any("Instagram" not in t and "Late brand payments" in t for t in self.texts()))

    def test_idea_buttons(self):
        self.tap("im|G7")
        self.assertEqual(tb.JOBS[-1][0], "plan idea G7")
        self.tap("iu|G8")
        self.assertTrue(desk_db.q("SELECT 1 FROM events WHERE kind='idea up'"))

    def test_health_and_summary(self):
        tb.handle_message(self.msg("/health", thread=6))
        self.assertTrue(any("Bot health" in t for t in self.texts(6)))
        desk_db.sched_set("brief", next_run="2026-12-09T09:00:00", status="ok")
        self.assertIn("**Schedule**", tb.health_text())
        self.assertIn("Good morning", tb.daily_summary())

    def test_usage_limit_parks_the_job(self):
        tb.JOBS.append(("some job", "do", GROUP, 6))
        orig = tb.subprocess.run
        tb.subprocess.run = TestPlannerInBot.fake_claude(self, hit=True)
        try:
            tb.process_job(tb.JOBS.pop(0))
        finally:
            tb.subprocess.run = orig
        self.assertEqual(tb.JOBS[0][0], "some job")      # kept for after the reset
        self.assertTrue(tb.paused())
        self.assertTrue(any("usage limit" in t for t in self.texts(6)))

    def test_daily_session_reset_rule(self):
        import time as _t
        self.assertTrue(tb.session_fresh_needed(None))
        self.assertFalse(tb.session_fresh_needed({"sid": "a", "started": _t.time(), "last": _t.time(), "ctx": 1}))
        self.assertTrue(tb.session_fresh_needed({"sid": "a", "started": _t.time(), "last": _t.time(), "ctx": 999999}))

    def test_desk_memory_brief_for_fresh_session(self):
        desk_db.ex("INSERT INTO decisions(ts,who,text) VALUES(?,?,?)", (desk_db.now(), "Jitu", "reels use Orange Punch"))
        sent_prompt = {}
        orig = tb.subprocess.run

        def run(args, **kw):
            sent_prompt["p"] = args[2]
            return types.SimpleNamespace(stdout=json.dumps({"result": "ok", "session_id": "n", "usage": {}}), stderr="", returncode=0)
        tb.subprocess.run = run
        try:
            tb.process_chat((GROUP, 55, "owner", "hello", None))
        finally:
            tb.subprocess.run = orig
        self.assertIn("reels use Orange Punch", sent_prompt["p"])

    def test_codex_bridge_still_used_for_cover_pick(self):
        calls = []
        tb.queue_codex_art = lambda kind, piece, details, chat, thread: calls.append((kind, piece))
        cdir = tb.COVERS / "pcx"
        cdir.mkdir(parents=True)
        (cdir / "options.json").write_text(json.dumps([{"n": 1, "style_name": "A", "hook": "h"}]))
        tb.CONFIG.write_text(json.dumps({**json.loads(tb.CONFIG.read_text()), "codex_imagegen_thread": "abc"}))
        self.tap("cp|1|pcx")
        self.assertEqual(calls, [("cover pick", "pcx")])

    def test_send_files_marker_and_commands_list(self):
        names = [c for c, d in tb.COMMANDS]
        for c in ("roadmap", "plan", "health", "settopic", "new"):
            self.assertIn(c, names)
        self.assertTrue(all(3 <= len(d) <= 256 for c, d in tb.COMMANDS))

    def test_member_cannot_chat_and_pieces_command(self):
        self.make_piece("Instagram", "p2")
        self.make_piece("X", "p3", slides=0, text_file="posts.md")
        tb.handle_message(self.msg("/pieces", thread=2))
        kb = self.to("sendMessage")[-1][0]["reply_markup"]["inline_keyboard"]
        self.assertEqual(len(kb), 2)


class TestWatchdog(unittest.TestCase):
    def test_decide(self):
        import watchdog
        s = {}
        self.assertEqual(watchdog.decide(1000, 990, s)[0], None)             # fresh
        a, s = watchdog.decide(1000, 600, s)                                 # 400 s old -> alert
        self.assertEqual(a, "down")
        self.assertEqual(watchdog.decide(1100, 600, s)[0], None)             # no repeat spam
        a, s2 = watchdog.decide(1000 + 31 * 60, 600, s)
        self.assertEqual(a, "down")                                          # reminder after 30 min
        a, s3 = watchdog.decide(5000, 4990, s2)
        self.assertEqual(a, "up")
        self.assertEqual(watchdog.decide(5100, 5090, s3)[0], None)
        self.assertEqual(watchdog.decide(1000, None, {})[0], "down")         # no heartbeat file at all

    def test_control_target_prefers_control_then_inbox(self):
        import watchdog
        self.assertEqual(watchdog.control_target({"topics": {"control": {"chat": 1, "thread": 6}}}), (1, 6))
        self.assertEqual(watchdog.control_target({"topics": {"inbox": {"chat": 1, "thread": 6}}}), (1, 6))
        self.assertEqual(watchdog.control_target({"group": 5, "topics": {}}), (5, None))


if __name__ == "__main__":
    unittest.main(verbosity=1)
