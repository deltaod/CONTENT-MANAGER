# DealDock content desk: master build plan and tracker

One file to track everything. It replaces the plans below; they stay as background:
- `2026-12-08_content-desk-redesign.md` (topics, bots, models)
- `2026-12-08_platform-architecture-plan.md` (platform playbooks)
- `../research/reports/Autonomous content system architecture.md` (deep research, 8 Dec)

How to use: each task has a status box. `[ ]` not started, `[~]` in progress, `[x]` done, `[!]` blocked. Claude updates this file after each build step and posts a one-line change in Control. In Telegram: `/roadmap` shows this tracker (to be built in phase 1).

Fixed rules: the team posts (Post now tap for IG / Threads only), free tools only, true claims only (PRD), faceless brand unless the founders change it.

Last updated: 8 Dec 2026 by Claude (asked by itsinfinity_1).

---

## Overview

| Phase | What | Status |
|---|---|---|
| 0 | Quick fixes (metrics, AI label, Threads permission) | [~] |
| 1 | Topic separation + per-platform Review cards + `/roadmap` | [~] |
| 2 | Content Planner agent + weekly plan in the Planner topic | [~] |
| 3 | Self-learning hooks (Claude updates its own notes) | [~] |
| 4 | Safer Post now (approval gate) | [~] |
| 5 | Platform playbooks + per-platform writers | [x] |
| 6 | Schedule, watchdog, backups | [~] |
| 7 | Nightly numbers pull (IG + Threads) | [~] |
| 8 | Rule checks in code (brand lint, OCR, specs) | [~] |
| 9 | Learning loop (weekly score table) | [~] |
| 10 | Replies: Threads first, then X build log + X voice test | [ ] |
| 11 | Extras: changedetection.io, LinkedIn API, Shorts | [ ] |
| 12 | Open-source skills to add (reviewed, free) | [!] blocked: `git clone` / `pip install` need an owner to allow them on the PC |
| 13 | Ideas from blogs | [ ] |

Done before this plan: [x] step 1 of the redesign (SQLite desk memory, daily session reset, Opus chat / Sonnet jobs, usage-limit parking, /health, Control topic support).

---

## Phase 0: quick fixes (half a day)
- [x] `metrics.csv` and analytics skill use `views` and `reach` (Meta dropped `impressions`). Header `views_or_impressions` renamed `views`; old rows kept (note in the analytics skill: pre-8 Dec numbers may be impressions).
- [x] Publish pack: add an AI-label step for any photoreal AI image.
- [ ] Apply in Meta for Threads keyword search + `threads_manage_insights` (approval takes time). Needs the founder to submit.

## Phase 1: topic separation (team request, 8 Dec)

One group, one bot, one flat list of topics (Telegram has no sub-topics). Each topic has one job, so nothing gets lost.

| # | Topic | What goes there | Who acts |
|---|---|---|---|
| 1 | Control | 9 am brief, /health, /roadmap, alerts, learning-hook proposals | Owners |
| 2 | Planner | Weekly plan per platform from the Content Planner, slot buttons | Team approves |
| 3 | Research | Mon competitor scan, Thu trend radar, change alerts | Read |
| 4 | IG Review | Cover picks, carousels, images, Reels, Post now (API) | Tap |
| 5 | Threads Review | Threads posts + reply drafts, Post now (API) | Tap |
| 6 | X Review | Posts, threads, daily reply-draft list, Copy + Mark posted | Copy, post by hand |
| 7 | LinkedIn Review | Post text + PDF carousel, Copy + Mark posted | Copy, post by hand |
| 8 | Video | Style / Motion / Mix picks, renders, reel analysis | Pick |
| 9 | Reports | Sunday numbers per platform, do more / do less | Read |
| 10 | Chat | Talk to Claude | Anyone |

Tasks:
- [x] Create the topics in the group. Done 8 Dec by `setup_topics.py --apply` (bot is admin with Manage topics): renamed 2 IG Review, 3 Planner, 6 Control, 7 Video, 5 Research, 4 Reports, 55 Chat; created Threads Review (565), X Review (566), LinkedIn Review (567). Nothing closed or deleted.
- [x] `telegram_config.json`: new keys + `aliases` map (review→ig_review, ideas→planner, inbox→control, reels→video); old keys kept so a rollback still works. Inbox messages are handled like Chat.
- [~] `post_review.py`: routes by platform folder (IG/Threads/X/LinkedIn → its Review topic), covers → IG Review (or the piece's platform), style picks → Video. Written and tested offline; live once the bot restarts (swapped 8 Dec 21:48).
- [~] Review cards per platform: IG / Threads = Post now; X / LinkedIn = Copy text + Mark posted (asks for the link). Offline-tested; X / LinkedIn text pieces (`posts.md` / `post.md`, no sheet.png) now get cards too.
- [~] `/roadmap` command: shows the Overview table from this file (tested against this file).
- [x] Each topic's chat keeps its own Claude session (already per topic).

## Phase 2: Content Planner agent (team request, 8 Dec)

A new Sonnet agent `dealdock-content-planner`, called by Opus on schedule or on "plan next week".

Reads: the Research radar, `ideas-log.md`, `content-dna.csv` weights, each platform's playbook and `mix`, `moments-calendar.md`, last week's numbers, what is already in Review or pending, the caps and rejected list.

Writes:
- `plan/weeks/2026-WNN.json`: one row per slot: date, time, platform, pillar, format, hook type, idea, style, status (planned, approved, making, in review, posted, skipped).
- A card per platform in the Planner topic: the week's slots with buttons per slot: Approve / Swap idea / Skip / Make now. "Approve all" for the week.

After approval: the approved slots become jobs (writer, checks, design) and the pieces land in their Review topic. The slot status updates by itself as it moves, so the plan doubles as the tracker of what's coming.

Tasks:
- [x] Agent file `.claude/agents/dealdock-content-planner.md` (Sonnet; reads only, writes the week file). Lives in `content-head/agents/`; falls back to writing the week JSON directly until `plan_week.py` exists.
- [x] Week-plan JSON format + `plan_week.py` helper (create, set, add, list, check, today).
- [~] Planner cards and slot buttons in the bot: `/plan [next|show|redo]` and the Fri 10:00 job (plans NEXT week; team finalises Fri-Sun; Sun 17:00 nudge if not approved) run a Sonnet job with the planner agent, then one card per platform with Approve / Swap / Skip / Make now per slot + Approve all. Offline-tested; not yet run with a real planning job.
- [~] Slot status sync: making (job start), in_review (Review card), posted (Post now / Mark posted), skipped; links via `piece=` set by the make job. Offline-tested.
- [~] 9 am brief reads the week file: "Today in the plan: ..." plus the Review count (offline-tested).

## Phase 3: self-learning hooks (team request, 8 Dec)

Goal: after a long session and at day end, Claude saves what it learned that is general and not obvious (pitfalls, edge cases, fixes, preferences) into the right file, without bloating them.

What the Claude Code docs say (checked 8 Dec, code.claude.com/docs/en/hooks and /memory):
- Useful events: `SessionStart` (can inject up to 10,000 characters of context), `PreCompact` (fires before a long session is compacted), `Stop` (after each reply), `SessionEnd` (cleanup only, about 1.5 s budget, up to 60 s if set: too short to run Claude inside it).
- Hook types: `command` (any event), `prompt` / `agent` (not on SessionEnd).
- CLAUDE.md should stay under about 200 lines. `MEMORY.md` loads only its first 200 lines / 25 KB. Subagents don't get the auto memory.
- The bot runs each message as `claude -p --resume`, so a "session end" there is the bot's own 5 am / 6 h idle / 150K-token reset, not a Claude Code event.

Design (hooks only enqueue; a separate Sonnet job does the thinking):
1. `PreCompact` hook (command): writes `{session_id, transcript_path, reason: "long session"}` into a `reflect_queue` table in `desk.db`. Takes milliseconds.
2. `SessionEnd` hook (command): same, reason "session ended" (covers desktop / interactive sessions).
3. Bot reset: when the bot starts a fresh session for a topic (5 am, idle, or too long), it queues the old session the same way.
4. Day-end job (23:30, Task Scheduler or bot scheduler): runs `reflect.py`, one Sonnet `claude -p` run over the queued transcripts + the day's desk messages and decisions. It writes candidate lessons, each tagged: pitfall, edge case, tool fix, team preference, brand rule.
5. Where lessons go:
   - Pitfalls, edge cases, tool fixes: auto-applied to `content-head/playbooks/pitfalls.md` (new, deduped, max ~150 lines, oldest merged).
   - Team preferences: `desk_db.py decide` + the auto-memory folder (one file per fact, MEMORY.md index line).
   - Brand rules and CLAUDE.md changes: **never auto-applied**. Posted in Control as a proposal with Apply / Reject buttons, because CLAUDE.md and brand files are team rules.
6. `SessionStart` hook (command): injects the top pitfalls + yesterday's applied lessons (under 10,000 characters), so every new session starts with them.
7. Safety: the reflect run sets `DEALDOCK_REFLECT=1` and every hook exits early when it sees it (no loops); lessons must be general (not one piece's details), not already in the files, and never contain tokens or personal data; a weekly tidy merges duplicates and keeps CLAUDE.md under 200 lines.

Tasks:
- [x] `reflect_queue` table (created by `reflect.py` in `desk.db`, not in `desk_db.py`; plus `reflect_lessons`).
- [x] `content-head/tools/hooks/enqueue_reflect.py` (PreCompact + SessionEnd) and `session_brief.py` (SessionStart).
- [~] Project `.claude/settings.json` hook entries: write was denied by the permission system; the JSON is in the build report for a person to paste. Not registered yet.
- [~] Bot: queue old session on reset (daily 05:00, idle, size, and /new) via `reflect.enqueue(old_sid, None, "bot reset", topic)`; proposals in `notes/lessons/proposals/*.json` (status pending) post to Control with Apply / Reject → `reflect.py apply|reject <id>`. Offline-tested with a fake reflect module.
- [~] `reflect.py` day-end job (run / list / apply / reject, `--dry-run`, `--fake-response`) written; Control proposal card with Apply / Reject buttons still to build in the bot (they call `reflect.py apply|reject <id>`).
- [x] `content-head/playbooks/pitfalls.md` seeded from past fixes.
- [ ] Test: fake long session → lesson lands in the right file, no loop, CLAUDE.md untouched without Apply. Code compiles; the run was blocked in the build session, so not yet executed.

## Phase 4: safer Post now
- [x] Each platform version is its own approval row in `desk.db` (`approvals`: piece, platform, content_hash of text + slide files, approved_by, ts, expires 72 h). Offline-tested.
- [x] Post now button carries platform + hash prefix + piece; edited files refuse and ask to re-approve. Offline-tested.
- [x] `publish_attempts` row written before every API call (unique per piece + platform + hash); a finished attempt returns "already live", an unfinished one blocks until an owner taps "It's not there, retry". `meta_api.py` untouched. Offline-tested.
- [~] Approvals expire after 72 h (done). Still open: a "dry run unless the tap confirms" flag on a separate publish script (the preview + confirm tap already gates posting).
- [ ] Read `content_publishing_limit` per account instead of a fixed number.

## Phase 5: platform playbooks
- [x] `brands/dealdock/platforms/<ig, threads, x, linkedin>/playbook.md` + `mix` block in `client.json` (`content.mix`).
- [x] Per-platform writer prompts in `dealdock-script-writer` (new step 1c "Per-platform mode").
- Summary: X = build in public in the brand voice, 1-3 a day + 1 thread a week. Threads = questions and short opinions, reply-first, 1-2 a day. IG = Reels for reach, carousels for saves and sends, 4-5 a week. LinkedIn = reuse IG carousels as PDFs, 2-3 a week, low effort.

## Phase 6: schedule, watchdog, backups
- [x] Job table in `desk.db` (`sched_jobs`: status, attempts, next_run, last_error). 3 tries (10, 20 min) then an alert in Control; a run missed by more than 12 h (PC off) is skipped, not run late. `python content-head/tools/desk_db.py schedule` lists it.
- [~] Thu 10:00 idea refresh → Planner, Fri 09:00 research → Research, Fri 10:00 plan for next week → Planner, Sun 17:00 plan nudge, daily 09:00 brief → Control, 02:00 `insights_pull.py --run`, 23:30 `reflect.py run`, Sun 18:00 report → Reports. Old Monday rows move to Friday by themselves. 73 offline tests pass (9 Dec); first real plan run Fri 11 Dec.
- [~] Watchdog: bot writes `heartbeat.json` every 30 s; `watchdog.py` alerts Control after 5 min stale (reminder every 30 min, "back up" once). Tested; the Task Scheduler entry is NOT registered yet: run `powershell -ExecutionPolicy Bypass -File content-head/tools/register_tasks.ps1 -Apply` (prints the command without -Apply).
- [~] Nightly 03:00 backup of `desk.db` (SQLite snapshot) + `brands/dealdock` + bot config to `C:/Users/Nahush Patel/Desktop/DealDock-backups/<date>/`, newest 14 kept (same disk, not a second drive; PC sleep setting is yours to turn off).

## Phase 7: numbers pull
- [~] `insights_pull.py`: IG + Threads per post into `metrics.csv` (`views`, `reach`, saves, shares, replies). Written, read-only, dry-run by default (`--run` to write). Not run against Meta yet; Threads insights need `threads_manage_insights`. Nightly schedule is Phase 6.
- [ ] X and LinkedIn: weekly CSV drop until APIs.

## Phase 8: rule checks in code
- [~] `brand_lint.py`: written (prices, scam detection, unlive features, "coming soon", guaranteed/best/#1, competitor names, unsourced number claims, unshipped channels). Number claims check for a source line nearby; a real claim ledger (source, date, expiry) is not built. Not yet executed in the build session.
- [~] `ocr_check.py`: engine installed 9 Dec (`rapidocr-onnxruntime`, team approved pip). Runs; needs the piece's slide copy (slides.html, post.md or `--copy`) to compare against.
- [~] `spec_check.py`: written (IG 1080x1350 / 1080x1080, up to 20 slides, X 280, Threads 500, LinkedIn 3000). Not yet executed.
- [x] Wired into `dealdock-image-post` step 5 and `dealdock-publish-pack` as required checks.

## Phase 9: learning loop
- [~] `dna_weights.py` writes `plan/dna-weights.json` (pillar, format, hook_type, style, time; shrunk toward the mean, k=5); wired into `dealdock-analytics-review`. Not yet executed; the Sunday schedule is Phase 6.
- [~] Planner agent reads the weights file (done in the agent file); audience-panel picks vs real winners already in the analytics review (panel-log).
- Needs 4-6 weeks of phase 7 numbers first.

## Phase 10: replies and X
- [ ] Threads: mentions + reply drafts in Threads Review (a person sends them).
- [ ] X: daily reply-draft list + build-log posts in X Review.
- [ ] X voice 4-week test: brand voice vs founder-style (needs founder decision).

## Phase 11: extras
- [ ] changedetection.io on platform policy and competitor pages → Research topic.
- [ ] LinkedIn API once the company page exists and proves worth it.
- [ ] YouTube Shorts after IG works.

---

## Phase 12: open-source skills (scan 8 Dec: `research/2026-12-08_open-source-skills-scan.md`)
Team approved git clone + pip (9 Dec), but the bot's tool permissions still block `git clone`; an owner runs the clones once on the PC into `content-head/vendor-review/` (see Housekeeping), then Claude vets and installs.
Rule: read every SKILL.md, scripts and hooks before install; test in a throwaway folder; no paid APIs, no posting/engagement bots.
- [ ] coreyhaines31/marketingskills: take copywriting, CRO, analytics, AI-SEO skills only (writing, LinkedIn/X).
- [ ] heygen-com/hyperframes: HTML → MP4 for quick motion posts; confirm render is local and free (video).
- [ ] m-bain/whisperX: word-level captions for Reels (video).
- [ ] vercel/satori: fast quote/data cards for X and Threads (design).
- [ ] BayramAnnakov/claude-reflect + thedotmack/claude-mem: test as the base for Phase 3 learning hooks instead of building from scratch (memory).
- [ ] AgriciDaniel/claude-seo (free parts): Instagram/website search audits.
- [ ] Browse anthropics/claude-plugins-official and hesreallyhim/awesome-claude-code before adding anything else.
- Avoid: Composio lists (paid account), seranking SEO skills, motion-canvas (duplicate), unlicensed tiny carousel repos (reference only).

## Phase 13: ideas from blogs (8 Dec)
Full list with sources and fit: `research/2026-12-08_content-automation-ideas.md`. Only HIGH-fit ideas here.
- [ ] Comment PILOT via official Instagram private replies only: one reply per comment, within 7 days, 24 h window after the person answers, stay under about 750 calls/h, log in `desk.db`, per-keyword pause in Control (https://developers.facebook.com/documentation/instagram-platform/private-replies, needs app review; M).
- [ ] Trial Reels hook A/B: same Reel, two openings, one variable, compare after 24 h, post the winner (https://later.com/blog/instagram-trial-reels-strategy-how-to-use/, Mar 2026; S).
- [ ] Rank pieces on sends per reach (`shares / reach`) in `metrics.csv` and the Sunday report (https://influencermarketinghub.com/instagram-sends-per-reach-playbook/, 2026; S).
- [ ] Repurpose skill returns structured JSON per platform from one source bundle, so Review cards need no text parsing (https://www.mindstudio.ai/blog/content-repurposing-engine-claude-code, 2026; M).
- [ ] Approval buttons: request id + content hash in callback data, timeout counts as deny, Reject asks for a reason (https://community.n8n.io/t/checking-and-confirming-sending-a-response-via-telegram/133290; S).
- [ ] Instagram SEO check in the publish pack: custom alt text (describe first, one keyword), keyword in first caption line, no stuffing (https://buffer.com/library/instagram-search/, 2026; S).

## Phase 14: per-platform content engine (approved 9 Dec, itsinfinity_1; `plan/2026-12-09_per-platform-content-engine.md`)
- [x] `strategy/idea-rubric.md`: 7-line rubric (ship 9+/14, proof required) + promo caps per platform.
- [x] Per platform (`platforms/<p>/`): `sources.md` research recipe + series, `questions.md`, `outliers.md`, `ideas-pool.md`; `plan/radar/<p>/`; playbook engine section. Script: `content-head/tools/setup_platform_engine.py`.
- [x] trend-scout per-platform mode; idea-bank per-platform batches (own pool, proof, score, promo cap); planner fills slots only from each platform's pool + promo caps; Swap button picks from the same platform's pool.
- [x] `plan_week.py check` enforces promo caps (IG 1/week and not first; Threads 1/10, X 1/7, LinkedIn 1/5); 6 tests in `tests/test_promo_caps.py`.
- [x] Bot schedule: Wed 10:00 research (one job per platform) → Thu 10:00 ideas (one per platform) → Fri 10:00 plan. 73 bot tests pass.
- [x] X human voice (community research 9 Dec): `platforms/x/voice-x.md` (seed), "Source detail" line required, smoothness + source-detail lines in anti-ai-slop Step B (pass 19/24), reply-first routine + `reply-targets.md`, X series, 90-day niche lock, day 30/60/90 reviews.
- [x] First per-platform research run (9 Dec) for Instagram, Threads, X, LinkedIn.
- [ ] Login wall (found 9 Dec): IG, Threads, X and LinkedIn block Claude's web tools, so outlier counts and real comments can't be read. Options: a person's 20-30 min weekly logged-in pass per platform (screenshots to `VIDEO/_Inbox/`), or a logged-in browser profile for the Playwright tool (team decision; never post or engage from it). Meta Threads keyword search approval also helps.
  - 9 Dec check: Firecrawl (and Crawl4AI etc.) can't get past these login walls. **Instagram is solved officially:** our system-user token already reads Business Discovery (any business/creator account's posts with likes and comments) and Hashtag Search top_media (30 hashtags a week). Probe: `content-head/tools/meta_research_probe.py`. Threads keyword search returns "no permission" until Meta approves it. X has no free read API. LinkedIn stays manual. Reddit is open for real questions.
- [x] Winners library (9 Dec, `plan/2026-12-09_winners-library.md`): `winners.py` (ig-pull, inbox, import, rank), watch-lists for 4 platforms, 3,222 IG posts pulled, wired into Wed research; Tue pass nudge + biweekly interview nudge in Control; 300 founder questions; `team_todo.py` feeds the morning brief.
- [x] `platforms/instagram/winning-patterns.md` first version (9 patterns IG-P1..P9; stats script `content-head/tools/ig_patterns_stats.py`). Done 10 Dec. Other platforms after their first manual pass.
- [x] Idea rounds (10 Dec, itsinfinity_1): Thursday runs 4 rounds per platform (lenses research, patterns, questions, series/contrarian; `idea_rounds` in telegram_config.json); planner picks the top scores. First fill 10 Dec: 20 ideas each for IG, Threads, X, LinkedIn.
- [ ] Reply targets on X: a person confirms the 11 handles (active, 2-20x our size).
- [ ] Replace the seed lines in `voice-x.md` with team-written posts, then monthly top 3 by replies per view.
- [ ] `dna_weights.py` per platform + "our post 2x median → 3 variant ideas" (after 10-15 posts per platform).
- [ ] Day 30/60/90 X review in the Sunday report (first: ~8 Jan 2027 if X starts this week).

## Housekeeping
- [!] Owner action: paste the learning-hook block into `.claude/settings.json` (Claude isn't allowed to write settings files). Scripts tested 8 Dec: session brief OK, reflect dry run found 6 good lessons.
- [ ] Owner action: register the watchdog task: `powershell -ExecutionPolicy Bypass -File content-head/tools/register_tasks.ps1 -Apply`.
- [ ] Owner action: clone the Phase 12 repos (Claude's git clone is blocked): `cd content-head/vendor-review` then `git clone --depth 1` each of coreyhaines31/marketingskills, BayramAnnakov/claude-reflect, AgriciDaniel/claude-seo, heygen-com/hyperframes.
- [x] Root `CLAUDE.md` now holds the content system: workflows (IG covers-first, video style picks), skills by platform, desk/memory/tracker, pitfalls (8 Dec).
- [ ] Fix rule conflict: `rejected-and-preferences.md` (4 Dec) says saved styles only on request, overriding "Orange Punch in every cover set"; the 8 Dec desk decision says offer Orange Punch every time. Team to confirm which wins.

## Open decisions
1. X voice: brand "we" build log, or a founder's personal X Claude drafts for? (asked 8 Dec)
2. Who sends the short weekly build-log note (what shipped, what we learned)?
3. LinkedIn company page: create it now or later?
4. Learning hooks: OK that pitfalls and preferences apply by themselves, and only CLAUDE.md / brand rules wait for an Apply tap?

## Change log
- 9 Dec (itsinfinity_1): per-platform content engine approved and built (Phase 14); research moved Fri 09:00 → Wed 10:00; Telegram replies get moderate spacing (bot `tg_space`).
- 9 Dec (itsinfinity_1): planner moved Mon → Fri (plan next week, finalise Fri-Sun); research Fri 09:00, Sun 17:00 nudge. OCR engine installed. git clone still blocked by tool permissions.
- 8 Dec: tracker created; added Phase 1 topic separation, Phase 2 Content Planner, Phase 3 self-learning hooks (itsinfinity_1).
- 8 Dec (Claude, bot side): topics renamed/created (IG Review, Planner, Control, Video, Threads/X/LinkedIn Review); new `telegram_bot.py` (platform routing, /roadmap, /plan + planner cards, safer Post now with approvals + publish attempts, scheduler + heartbeat + backups, reflect hooks, proposals), `post_review.py`, `plan_week.py`, `setup_topics.py`, `watchdog.py`, `register_tasks.ps1`, 72 offline tests (`content-head/tools/tests/test_bot_next.py`). Old bot kept as `telegram_bot.py.bak-2026-12-08`.
- 8 Dec (Claude): built Phase 0 (views/reach, AI label), planner agent, reflect.py + hooks + pitfalls.md, 4 platform playbooks + `mix`, brand_lint / ocr_check / spec_check, insights_pull, dna_weights. Scripts compile but were not executed in this session (shell blocked); `.claude/settings.json` not written (denied); no OCR engine installed.
