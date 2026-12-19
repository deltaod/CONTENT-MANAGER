"""Print today's morning brief as the bot would build it (Markdown, before Telegram HTML)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.stdout.reconfigure(encoding="utf-8")
import telegram_bot as tb  # noqa: E402

print(tb.daily_summary())
