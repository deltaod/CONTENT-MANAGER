---
name: dealdock-content-manager
description: DealDock's content system for Instagram, Threads, X and LinkedIn. Covers ideas, research, scripts, carousels, Reels, the Telegram content desk and post analytics. Use for any DealDock content request. The brand is always DealDock.
---

# DealDock content manager

This repo is DealDock's content system. Read [CLAUDE.md](CLAUDE.md) and [README.md](README.md) first.

## First run and folder hygiene (every install, every task)

The folder layout is fixed in [FOLDERS.md](FOLDERS.md) (machine copy: `content-head/folders.json`). Every install uses the same folders and every task works inside them.

- **First run on a new install:** run `python content-head/tools/folders.py init`, then `python content-head/tools/folders.py check`. `init` creates every missing folder, including the team's local work area `VIDEO/` (kept out of git). It never moves or deletes files.
- **Before saving any file:** put it where FOLDERS.md says. When unsure, run `python content-head/tools/folders.py where <kind>` (for example `piece`, `cover-picks`, `ready`, `research`, `raw-results`). Never create a new top-level folder, a loose file at the repo root, a duplicate copy of a brand rule, or scratch files inside the repo.
- **Before finishing any task that added, moved or deleted files:** run `python content-head/tools/folders.py check` and fix every PROBLEM. Report any notes left. A new kind of folder goes into `folders.json` and FOLDERS.md first, in the same change.

## Where things are

- **Brand rules (the master copy):** `brands/dealdock/` (client.json, CLIENT.md, strategy/, platforms/)
- **Research and plans:** `brands/dealdock/plan/` (BUILD-TRACKER.md, radar/, weeks/, ideas-log.md)
- **Image design:** `skills/reg`, the one design skill for single images and carousels (saved REG styles, bundled reference images, planner and checks). Used by `dealdock-image-post`.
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
