---
name: dealdock-content-manager
description: DealDock's content system for Instagram, Threads, X and LinkedIn. Covers ideas, research, scripts, carousels, Reels, the Telegram content desk and post analytics. Use for any DealDock content request. The brand is always DealDock.
---

# DealDock content manager

This repo is DealDock's content system. Read [CLAUDE.md](CLAUDE.md) and [README.md](README.md) first.

## First run and folder hygiene (every install, every task)

The folder layout is fixed in [FOLDERS.md](FOLDERS.md) (machine copy: `content-head/folders.json`). Every install uses the same folders and every task works inside them.

- **First run on a new install:** run `python content-head/tools/setup.py` (it installs everything and runs `folders.py init`), then `python content-head/tools/folders.py check`. `init` creates every missing folder, including the team's local work area `VIDEO/` (kept out of git). It never moves or deletes files.
- **Before saving any file:** put it where FOLDERS.md says. When unsure, ask the tool, for example `python content-head/tools/folders.py where piece --slug <slug>`, `where cover_picks --slug <piece>`, `where ready --platform Instagram --slug <piece>`, `where edited --name "<Video Name>"` or `where code --slug <video-slug>`. Never create a new top-level folder, a loose file at the repo root, a duplicate copy of a brand rule, or scratch files inside the repo.
- **Before finishing any task that added, moved or deleted files:** run `python content-head/tools/folders.py check` and fix every PROBLEM. Report any notes left. A new kind of folder goes into `folders.json` and FOLDERS.md first, in the same change.
- **Hygiene rules:** dated work (pieces, research notes, radar reports, batches, raw results) is named `YYYY-MM-DD_<slug>`; week plans `YYYY-W##`; video folders use the same kebab-case slug in `video-code/videos/` and `video-assets/`. Brand rules have one master copy in `brands/dealdock/strategy/` (plus `CLIENT.md`, `client.json`); link to it, never copy it. New versions are `-v2`, `-v3`, and older ones move to the piece's `versions/` or `VIDEO/DealDock/_Archive/`. No `- Copy`, `(1)` or `final-final` files. Scratch, test renders and downloads stay in the system temp folder. Posted or dropped pieces move to `_Archive`, and `VIDEO/_Inbox` is sorted, not left full.

## Where things are

- **Brand rules (the master copy):** `brands/dealdock/` (client.json, CLIENT.md, strategy/, platforms/)
- **Research and plans:** `brands/dealdock/plan/` (BUILD-TRACKER.md, radar/, weeks/, ideas-log.md)
- **Image design:** `skills/reg`, the one design skill for single images and carousels (saved REG styles, bundled reference images, planner and checks). Used by `dealdock-image-post`.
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
