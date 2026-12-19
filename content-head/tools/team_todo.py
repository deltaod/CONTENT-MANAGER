"""Team to-do: things only a person can do (approvals, logged-in passes, interviews).

The list lives in brands/dealdock/plan/team-todo.md as checkboxes. status.py adds the open items to
"Waiting on you", so they show in the morning brief's to-do; `post` also sends them to the Control topic now.

Usage
  python team_todo.py list
  python team_todo.py add "<who>" "<short task>. <how / where, optional>"
  python team_todo.py done <number>
  python team_todo.py post            # send the open list to Control
"""
import datetime
import importlib
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FILE = ROOT / "brands" / "dealdock" / "plan" / "team-todo.md"
HEAD = ("# DealDock team to-do\n\nOnly things a person must do. Open items show in the morning brief and /pending.\n"
        "Tick with `python content-head/tools/team_todo.py done <n>` or just say \"done <n>\" in chat.\n\n")
ITEM = re.compile(r"^- \[( |x)\] (.*)$")


def items():
    if not FILE.exists():
        return []
    return [(m.group(1) == "x", m.group(2)) for m in map(ITEM.match, FILE.read_text(encoding="utf-8").splitlines()) if m]


def open_items():
    return [t for done, t in items() if not done]


def write(its):
    FILE.parent.mkdir(parents=True, exist_ok=True)
    FILE.write_text(HEAD + "\n".join(f"- [{'x' if d else ' '}] {t}" for d, t in its) + "\n", encoding="utf-8")


def text():
    op = open_items()
    if not op:
        return "**Team to-do**\n\nNothing open. You're clear."
    lines = [f"**Team to-do ({len(op)})**", ""]
    for i, t in enumerate(op, 1):
        lines += [f"{i}. {t}", ""]
    lines.append("Say \"done <number>\" when one is finished.")
    return "\n".join(lines).strip()


def main(a):
    if not a or a[0] == "list":
        print(text())
    elif a[0] == "add" and len(a) >= 3:
        its = items()
        its.append((False, f"**{a[1]}:** {a[2]} _(added {datetime.date.today():%d %b})_"))
        write(its)
        print(text())
    elif a[0] == "done" and len(a) >= 2:
        n = int(a[1])
        its, k = items(), 0
        for i, (d, t) in enumerate(its):
            if not d:
                k += 1
                if k == n:
                    its[i] = (True, t)
                    write(its)
                    print("Ticked:", t)
                    return
        sys.exit(f"No open item {n}")
    elif a[0] == "post":
        t = importlib.import_module(os.environ.get("DEALDOCK_BOT_MODULE", "telegram_bot"))
        if not t.TOKEN:
            sys.exit("DEALDOCK_TG_BOT_TOKEN is not set")
        chat, thread = t.dest("control")
        t.send_rich(chat, text(), thread)
        print("Sent to Control")
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except AttributeError:
        pass
    sys.path.insert(0, str(Path(__file__).parent))
    main(sys.argv[1:])
