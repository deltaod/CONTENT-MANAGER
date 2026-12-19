# DealDock Content Desk: redesign plan (8 Dec 2026)

Status: proposal, waiting for the team's go-ahead. Nothing below is built yet except the formatting fix.

## 1. Facts this plan rests on
- Telegram has no topics inside topics. Forum topics are one flat list (Bot API 10.5, Nov 2026). Platform split has to be done with separate topics or name prefixes.
- Several bots can sit in one group, but Telegram can't lock a bot to one topic, and bots don't see each other's messages by default. Splitting into many bots adds tokens to manage without real isolation.
- Auto-compact: on. `~/.claude/settings.json` has `autoCompactWindow: "auto"` for Opus 5.5, which is a 400K window; it compacts at about 367K. So no daily reset is needed.
- Subagents already run on Sonnet (all 7 `dealdock-*` agents have `model: sonnet`). The bot itself never passes `--model`, so every chat and job runs on Opus 5.5.
- Jobs started from buttons can't use subagents (`Agent` isn't in their allowed tools), so Opus does the checks itself.
- Posting APIs (free, official):
  - Instagram (posts, carousels, Reels without trending audio) and Threads: already wired, one tap.
  - LinkedIn company page: Community Management API, free development tier, needs a verified organisation and the page to exist first.
  - X: pay-per-use since Feb 2026, about $0.015 per post. That breaks the "no paid APIs" rule, so X stays manual.
  - YouTube Shorts: free quota of about 6 uploads a day. Unverified projects can only upload private videos until Google audits them, so it stays manual for now.
  - Reels with trending audio and Stories stay manual on every route.

## 2. New topic layout (one group)
| # | Topic | What happens there | Automatic? |
|---|---|---|---|
| 1 | Control | Daily 9 am brief, /health, /jobs, alerts (bot down, usage limit hit, token expiry) | Yes |
| 2 | Ideas | Weekly plan + 5 fresh ideas Mon and Thu, buttons: Approve / Skip / Make now / More ideas | Yes |
| 3 | Research | Mon competitor scan + Thu trend radar, posted as short cards with sources | Yes |
| 4 | IG Review | Instagram pieces: cover picks, slides, caption, Post now (API) | Yes, Post now tap |
| 5 | Threads Review | Threads posts, Post now (API) | Yes, Post now tap |
| 6 | LinkedIn Review | Post text + document carousel, Copy + Mark posted (API later) | Copy pack |
| 7 | X Review | Single post / thread, Copy + Mark posted | Copy pack |
| 8 | YouTube Review | Shorts file + title/description, Mark posted | Copy pack |
| 9 | Reels & Video | Style / Motion / Mix picks, renders, reference reels and batch analysis | Partly |
| 10 | Reports | Weekly numbers per platform, what to do more and less of | Yes |
| 11 | Chat | Talk to Claude (Opus) | On request |
Inbox is folded into Chat. Old topics are renamed or closed, and their history stays.

## 3. Bots
- Keep one main bot (@dealdockio_bot) as the "brain + router".
- Add a small watchdog bot that only checks the main bot is alive and posts in Control if it isn't. It has no Claude access.
- Optional later: a separate publisher identity holding the Meta tokens. It isn't needed while posting happens only on an owner tap.

## 4. Orchestration (who does what, which model)
- Opus 5.5 = orchestrator. It runs Chat, the weekly plan and final approval packaging.
- Sonnet subagents do the research, ideation, platform writers, fact-check, audience panel and analytics.
- Button jobs run on Sonnet, with `Agent` allowed so checks use Sonnet subagents.
- `CLAUDE_CODE_SUBAGENT_MODEL=sonnet` is set for the bot's runs.
- Benchmark scout runs once per format per month, not per piece.
- At most 3 parallel runs. When the usage limit is hit, the job is parked, Control says when it resumes, and it retries after the reset.

## 5. Weekly autonomous loop
- Mon 09:00: Research runs (Sonnet), posts to Research.
- Mon 10:00: Planner (Opus) turns research + ideas log + caps into a week plan per platform and posts it to Ideas. One tap approves the plan.
- On approval: writers + checks (Sonnet), then design (Codex ImageGen for images, motion-studio for video). Finished pieces land in their platform's Review topic.
- Thu 10:00: mid-week refresh with 5 new ideas.
- Daily 09:00: brief in Control, covering what to post today per platform and what's waiting.
- Sun: weekly report (Sonnet data analyst, Meta Insights read-only).
- Posting: owner taps Post now (IG/Threads), or copies the pack (LinkedIn, X, YouTube) and taps Mark posted.
- Fully hands-off posting would need the founder to change the posting rule in CLAUDE.md.

## 6. Formatting (done 8 Dec)
Claude's replies are converted to Telegram HTML: bold, bullets, code, links, tables as plain rows. Long replies are split at paragraph breaks, with a plain-text fallback if Telegram rejects the formatting.

## 7. Build order
1. Model routing, Sonnet jobs with subagents, usage-limit handling, /health + Control topic.
2. Topic restructure + per-platform review cards + copy packs.
3. Scheduled Research / Ideas / weekly plan / Sunday report.
4. Watchdog bot.
5. LinkedIn API once the company page exists.
