"""Post something to its Review topic right now, with its buttons, instead of waiting for the bot's scheduler.

Usage:
  python post_review.py piece  <name>   # a finished piece in 2 Ready to Post/<Platform>/<name>/ -> that platform's Review topic
                                        #   Instagram -> IG Review, Threads -> Threads Review, X -> X Review, LinkedIn -> LinkedIn Review
  python post_review.py covers <piece>  # cover mockups in 1b Cover Picks/<piece>/ (buttons 1..N) -> IG Review (or the piece's platform)
  python post_review.py styles <piece>  # video style picks in 1b Style Picks/<piece>/ (style, then motion, then mix) -> Video topic

It marks the item as seen so the scheduler won't post it a second time, and moves the piece's weekly-plan slot to
in_review. Team rule (4 Dec 2026): everything the team asks for goes to Review with buttons, and the chat reply says
"I have sent it in Review, please check".
"""
import importlib
import os
import sys

t = importlib.import_module(os.environ.get("DEALDOCK_BOT_MODULE", "telegram_bot"))

if len(sys.argv) < 3:
    sys.exit(__doc__)
kind, name = sys.argv[1], sys.argv[2]
if not t.TOKEN:
    sys.exit("DEALDOCK_TG_BOT_TOKEN is not set")

if kind == "piece":
    sheet = t.find_piece(name)
    if not sheet:
        sys.exit(f"{name} is not in 2 Ready to Post")
    chat, thread = t.review_piece(sheet)
    key, where = "seen", f"{t.piece_platform(sheet)} Review"
elif kind == "covers":
    sheet = t.COVERS / name / "sheet.png"
    if not sheet.exists():
        sys.exit(f"No sheet.png in 1b Cover Picks/{name}")
    plat = t.cover_platform(name)
    chat, thread = t.review_dest(plat)
    t.cover_card(chat, sheet, thread)
    key, where = "covers_seen", f"{plat} Review"
elif kind == "styles":
    if not (t.STYLEPICKS / name / "options.json").exists():
        sys.exit(f"No options.json in 1b Style Picks/{name}")
    chat, thread = t.dest("video")
    t.style_card(chat, name, thread, 0)
    key, where = "styles_seen", "Video"
else:
    sys.exit(__doc__)

t.state_update(lambda st: st.setdefault(key, []).append(name) if name not in st.setdefault(key, []) else None)
print(f"posted {kind} {name} to {where}")
