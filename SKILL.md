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
- **Video:** code in `video-code/`, assets in `video-assets/`, the Remotion project in `video-studio/`. Everything needed to build, render and sound-check a Reel is in this repo. Output paths: `python content-head/tools/folders.py where <key>` (layout in `FOLDERS.md`).

## First run

On a new PC, from the repo folder: `python content-head/tools/setup.py`. It needs Node.js 20+, Python 3.11+ and ffmpeg, then runs `npm ci` in `video-studio/`, installs `requirements.txt`, copies skills and agents into `.claude/` and creates the folders (`folders.py init` and `check`). `--check` only reports; `--heavy` adds whisper, demucs and OCR. Voice-over MP3s and API keys are never in the repo.

## Rules to follow

- Content requests go through the content router first, then the matching `dealdock-` skill.
- Pin the platforms before working. Only the platforms the user named, or ask.
- Claude prepares files and the team posts them. Claude never posts, sends or schedules on its own.
- The Telegram bot may publish only Threads posts and Instagram carousels or single images, and only after a team member taps Post now on that exact piece.
- This repo is DealDock-only: never bring in another brand's files, styles or assets.
- Every video passes `content-head/tools/sound_check.py` before delivery.
- Use `views` and `reach` for Instagram metrics, never `impressions`.
- Never show prices, and never claim features that are not live.
