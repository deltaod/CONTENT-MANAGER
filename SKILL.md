---
name: dealdock-content-manager
description: DealDock's content system for Instagram, Threads, X and LinkedIn. Covers ideas, research, scripts, carousels, Reels, the Telegram content desk and post analytics. Use for any DealDock content request. The brand is always DealDock.
---

# DealDock content manager

This repo is DealDock's content system. Read [CLAUDE.md](CLAUDE.md) and [README.md](README.md) first.

## Where things are

- **Brand rules:** `brands/dealdock/` (client.json, CLIENT.md, strategy/, platforms/)
- **Research and plans:** `brands/dealdock/plan/` (BUILD-TRACKER.md, radar/, weeks/, ideas-log.md)
- **Image design:** `skills/reg` and `skills/reg-carousel` (saved REG styles, bundled reference images, planner and checks). Used by `dealdock-image-post`.
- **Tools:** `content-head/tools/` (status.py, post_review.py, desk_db.py, telegram_bot.py and others)
- **Video code and assets:** `video-code/` and `video-assets/`. Rendering also needs the VIDEO EDITOR workspace (motion-studio), which is not in this repo.

## Rules to follow

- Content requests go through the content router first, then the matching `dealdock-` skill.
- Pin the platforms before working. Only the platforms the user named, or ask.
- Claude prepares files and the team posts them. Claude never posts, sends or schedules on its own.
- The Telegram bot may publish only Threads posts and Instagram carousels or single images, and only after a team member taps Post now on that exact piece.
- Every video passes `content-head/tools/sound_check.py` before delivery.
- Use `views` and `reach` for Instagram metrics, never `impressions`.
- Never show prices, and never claim features that are not live.
