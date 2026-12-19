"""Send the idea pools to the Planner topic as easy-to-read cards (team ask, 10 Dec 2026).

Each idea: ID + plain score label, the hook, what the post is, who it's for, the proof in full words
(no bare percentages) and any warning. Plain-English text comes from brands/dealdock/plan/idea-cards.json;
ideas missing there fall back to the pool row.

    python content-head/tools/idea_cards.py [instagram threads x linkedin] [--dry]
"""
import importlib
import json
import os
import re
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BRAND = ROOT / "brands" / "dealdock"
CARDS = BRAND / "plan" / "idea-cards.json"
PLATFORMS = {"instagram": "Instagram", "threads": "Threads", "x": "X", "linkedin": "LinkedIn"}

INTRO = ("**How to read the idea cards**\n\n"
         "- **Score** is our quality check, out of 14 points (relevance, platform fit, shareable, proof, "
         "new angle, human voice, safe claims). We only keep ideas that score 9 or more.\n"
         "- 🟢 Strong = 12-14, 🟡 Good = 10-11, ⚪ OK = 9\n"
         "- **Proof** is the evidence the idea is built on. Every number says who measured it and when.\n"
         "- ⚠️ means check something before we write it.\n"
         "- 📣 Promo means the post is about DealDock itself (these are capped per week).\n\n"
         "Ideas are sorted best first. Vote on them with /ideas.")


def label(score):
    return "🟢 Strong" if score >= 12 else "🟡 Good" if score >= 10 else "⚪ OK"


def pool_rows(p):
    rows = []
    for line in (BRAND / "platforms" / p / "ideas-pool.md").read_text(encoding="utf-8").splitlines():
        c = [x.strip() for x in line.strip().strip("|").split("|")]
        if len(c) >= 10 and re.fullmatch(r"[A-Z]+\d+", c[0]) and not c[9].lower().startswith(("posted", "dropped", "rejected")):
            m = re.search(r"(\d+)/14", c[7])
            rows.append({"id": c[0], "idea": c[1], "format": c[3], "promo": c[5].startswith("yes"),
                         "proof": c[6], "score": int(m.group(1)) if m else 0, "status": c[9]})
    return rows


def card(row, info):
    score = info.get("score") or row["score"]
    lines = [f"**{row['id']} · {label(score)} ({score}/14)**" + (" · 📣 Promo" if info.get("promo", row["promo"]) else ""),
             f"💡 {info.get('hook') or row['idea']}",
             f"📝 *{info.get('format') or row['format']}.* {info.get('what', '')}".rstrip()]
    if info.get("why"):
        lines.append(f"👥 {info['why']}")
    lines.append(f"📊 Proof: {info.get('proof') or row['proof']}")
    if info.get("flag"):
        lines.append(f"⚠️ {info['flag']}")
    return "\n".join(lines)


def platform_text(p, only=None):
    cards = json.loads(CARDS.read_text(encoding="utf-8")) if CARDS.exists() else {}
    rows = sorted(pool_rows(p), key=lambda r: -(cards.get(r["id"], {}).get("score") or r["score"]))
    if only:
        rows = [r for r in rows if r["id"] in only]
    if not rows:
        return None
    strong = sum(1 for r in rows if (cards.get(r["id"], {}).get("score") or r["score"]) >= 12)
    head = (f"**{PLATFORMS[p]} ideas (continued)**" if only else
            f"**{PLATFORMS[p]} ideas: {len(rows)} in the pool, {strong} strong**")
    return head + "\n\n" + "\n\n".join(card(r, cards.get(r["id"], {})) for r in rows)


def main(argv):
    dry = "--dry" in argv
    only = {x.strip() for a in argv if a.startswith("--ids=") for x in a[6:].split(",")}  # resend just these
    plats = [a for a in argv if a in PLATFORMS] or list(PLATFORMS)
    texts = [(p, platform_text(p, only)) for p in plats]
    if dry:
        sys.stdout.reconfigure(encoding="utf-8")
        print(INTRO + "\n\n" + "\n\n".join(t for _, t in texts if t))
        return
    t = importlib.import_module(os.environ.get("DEALDOCK_BOT_MODULE", "telegram_bot"))
    chat, thread = t.dest("planner")
    msgs = ([] if only else [INTRO]) + [x for _, x in texts if x]
    for text in msgs:   # one chunk of ~6 ideas per message, paced under Telegram's 20-a-minute group limit
        blocks, cur = text.split("\n\n"), ""
        for b in blocks:
            if len(cur) + len(b) > 3300 and cur:
                t.send_rich(chat, cur, thread)
                time.sleep(4)
                cur = ""
            cur += ("\n\n" if cur else "") + b
        if cur:
            t.send_rich(chat, cur, thread)
            time.sleep(4)
    print("sent", ", ".join(p for p, x in texts if x))


if __name__ == "__main__":
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    main(sys.argv[1:])
