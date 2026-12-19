"""DealDock weekly plan files: brands/dealdock/plan/weeks/<YYYY-Www>.json (one row per planned post).

CLI (used by Claude jobs and the Telegram bot):
  python content-head/tools/plan_week.py create 2026-W51 --file slots.json   # slots.json = a list of slot objects
  python content-head/tools/plan_week.py create 2026-W51 --json '[{"date":"2026-12-14","platform":"Instagram",...}]'
  python content-head/tools/plan_week.py list [2026-W51]                      # default: this week
  python content-head/tools/plan_week.py set 2026-W51 s03 status=approved piece=2026-12-15_late-pay
  python content-head/tools/plan_week.py add 2026-W51 date=2026-12-16 time=19:00 platform=X format=post idea="..."
  python content-head/tools/plan_week.py check 2026-W51                       # validate the file
  python content-head/tools/plan_week.py today                                # today's slots (what the 9 am brief shows)

Slot fields: id (s01...), date (YYYY-MM-DD), time (HH:MM), platform (Instagram|Threads|X|LinkedIn), pillar, format
(carousel|image|reel|video|post|thread|text|document), hook_type, idea (one line or an ideas-log id), style, status
(planned|approved|making|in_review|posted|skipped), optional piece (the folder name once it exists), link, note,
promo (yes = a post about DealDock itself; capped per platform by check_promo, team rule 9 Dec).
"""
import datetime
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WEEKS = ROOT / "brands" / "dealdock" / "plan" / "weeks"
STATUSES = ("planned", "approved", "making", "in_review", "posted", "skipped")
PLATFORMS = ("Instagram", "Threads", "X", "LinkedIn")
FIELDS = ("id", "date", "time", "platform", "pillar", "format", "hook_type", "idea", "style", "status")


def week_id(d=None):
    d = d or datetime.date.today()
    y, w, _ = d.isocalendar()
    return f"{y}-W{w:02d}"


def week_monday(week):
    y, w = week.split("-W")
    return datetime.date.fromisocalendar(int(y), int(w), 1)


def norm_platform(p):
    low = str(p or "").strip().lower()
    return {"ig": "Instagram", "instagram": "Instagram", "threads": "Threads", "th": "Threads", "x": "X",
            "twitter": "X", "linkedin": "LinkedIn", "li": "LinkedIn"}.get(low, str(p or "").strip())


def path(week):
    return WEEKS / f"{week}.json"


def load(week):
    f = path(week)
    if not f.exists():
        return {"week": week, "slots": []}
    return json.loads(f.read_text(encoding="utf-8"))


def save(plan):
    WEEKS.mkdir(parents=True, exist_ok=True)
    plan["updated"] = datetime.datetime.now().isoformat(timespec="seconds")
    path(plan["week"]).write_text(json.dumps(plan, indent=2, ensure_ascii=False), encoding="utf-8")


def clean_slot(s, n):
    s = dict(s)
    s["id"] = s.get("id") or f"s{n:02d}"
    s["platform"] = norm_platform(s.get("platform"))
    s["status"] = s.get("status") or "planned"
    for k in FIELDS:
        s.setdefault(k, "")
    return s


def create(week, slots, overwrite=False):
    """Write a week file. Refuses to replace a file that already has progress unless overwrite=True."""
    if path(week).exists() and not overwrite:
        old = load(week)
        if any(x.get("status") not in ("planned",) for x in old["slots"]):
            raise ValueError(f"{week} already has approved or finished slots. Use set/add, or overwrite=True.")
    plan = {"week": week, "created": datetime.datetime.now().isoformat(timespec="seconds"),
            "slots": [clean_slot(s, i + 1) for i, s in enumerate(slots)]}
    problems = check(plan)
    if problems:
        raise ValueError("; ".join(problems))
    save(plan)
    return plan


def check(plan):
    out, seen = [], set()
    for s in plan.get("slots", []):
        sid = s.get("id", "?")
        if sid in seen:
            out.append(f"duplicate id {sid}")
        seen.add(sid)
        if s.get("status") not in STATUSES:
            out.append(f"{sid}: bad status {s.get('status')!r}")
        if s.get("platform") not in PLATFORMS:
            out.append(f"{sid}: bad platform {s.get('platform')!r}")
        try:
            datetime.date.fromisoformat(str(s.get("date")))
        except ValueError:
            out.append(f"{sid}: bad date {s.get('date')!r}")
    return out + check_promo(plan)


# Team rule 9 Dec 2026 (strategy/idea-rubric.md): value first, capped DealDock promo per platform.
PROMO_EVERY = {"Instagram": 5, "Threads": 10, "X": 7, "LinkedIn": 5}   # at most 1 promo per N posts
PROMO_MAX_WEEK = {"Instagram": 1}


def is_promo(s):
    return str(s.get("promo", "")).strip().lower() in ("yes", "true", "1", "y") or \
        str(s.get("pillar", "")).strip().lower() in ("dealdock", "product", "promo")


def check_promo(plan):
    out = []
    live = [s for s in plan.get("slots", []) if s.get("status") != "skipped"]
    for p, every in PROMO_EVERY.items():
        mine = sorted((s for s in live if s.get("platform") == p), key=lambda s: (str(s.get("date")), str(s.get("time"))))
        promos = [s for s in mine if is_promo(s)]
        if not promos:
            continue
        allowed = PROMO_MAX_WEEK.get(p) or max(1, len(mine) // every)
        if len(promos) > allowed:
            out.append(f"{p}: {len(promos)} promo slots, cap is {allowed} this week "
                       f"({', '.join(s.get('id', '?') for s in promos)})")
        if p == "Instagram" and mine and is_promo(mine[0]) and len(mine) > 1:
            out.append(f"Instagram: promo {mine[0].get('id')} is the week's first post; put value posts before it")
    return out


def get_slot(week, sid):
    return next((s for s in load(week)["slots"] if s["id"] == sid), None)


def set_slot(week, sid, **fields):
    plan = load(week)
    slot = next((s for s in plan["slots"] if s["id"] == sid), None)
    if not slot:
        raise KeyError(f"{week} has no slot {sid}")
    if "status" in fields and fields["status"] not in STATUSES:
        raise ValueError(f"status must be one of {STATUSES}")
    if "platform" in fields:
        fields["platform"] = norm_platform(fields["platform"])
    slot.update(fields)
    save(plan)
    return slot


def add_slot(week, **fields):
    plan = load(week)
    n = 1 + max([int(s["id"][1:]) for s in plan["slots"] if s["id"][1:].isdigit()] or [0])
    slot = clean_slot(fields, n)
    slot["id"] = fields.get("id") or f"s{n:02d}"
    plan["slots"].append(slot)
    problems = check(plan)
    if problems:
        raise ValueError("; ".join(problems))
    save(plan)
    return slot


def weeks():
    return sorted(p.stem for p in WEEKS.glob("*.json")) if WEEKS.exists() else []


def find_by_piece(piece):
    """(week, slot) for the slot linked to this piece folder name, newest week first."""
    for w in reversed(weeks()):
        for s in load(w)["slots"]:
            if s.get("piece") and s["piece"] == piece:
                return w, s
    return None, None


def sync_piece(piece, status, link=None):
    """Move the slot linked to `piece` to `status` (in_review, posted...). Returns the slot or None. Never raises."""
    try:
        w, s = find_by_piece(piece)
        if not s:
            return None
        if s["status"] == "posted" and status != "posted":
            return s  # never move a finished slot backwards
        fields = {"status": status}
        if link:
            fields["link"] = link
        return set_slot(w, s["id"], **fields)
    except Exception:
        return None


def slots_on(date, plans=None):
    d = date.isoformat() if hasattr(date, "isoformat") else str(date)
    out = []
    for w in (plans or weeks()):
        out += [s for s in load(w)["slots"] if s.get("date") == d]
    return sorted(out, key=lambda s: s.get("time") or "")


def describe(s):
    return (f"{s['id']} {s.get('date', '')} {s.get('time', '')} {s['platform']} {s.get('format', '')} "
            f"[{s.get('pillar', '')}] {s.get('idea', '')} ({s['status']})")


def _kv(args):
    out = {}
    for a in args:
        k, _, v = a.partition("=")
        if not _:
            raise SystemExit(f"expected key=value, got {a!r}")
        out[k.strip()] = v
    return out


def _main(a):
    sys.stdout.reconfigure(encoding="utf-8")
    cmd = a[0] if a else ""
    if cmd == "create" and len(a) >= 3:
        if a[2] == "--file":
            slots = json.loads(Path(a[3]).read_text(encoding="utf-8"))
        elif a[2] == "--json":
            slots = json.loads(a[3])
        else:
            raise SystemExit(__doc__)
        if isinstance(slots, dict):
            slots = slots.get("slots", [])
        plan = create(a[1], slots, overwrite="--overwrite" in a)
        print(f"created {a[1]} with {len(plan['slots'])} slots")
    elif cmd == "list":
        w = a[1] if len(a) > 1 else week_id()
        for s in load(w)["slots"]:
            print(describe(s))
    elif cmd == "set" and len(a) >= 4:
        print(describe(set_slot(a[1], a[2], **_kv(a[3:]))))
    elif cmd == "add" and len(a) >= 3:
        print(describe(add_slot(a[1], **_kv(a[2:]))))
    elif cmd == "check" and len(a) >= 2:
        problems = check(load(a[1]))
        print("OK" if not problems else "\n".join(problems))
        sys.exit(1 if problems else 0)
    elif cmd == "today":
        for s in slots_on(datetime.date.today()):
            print(describe(s))
    else:
        print(__doc__)


if __name__ == "__main__":
    _main(sys.argv[1:])
