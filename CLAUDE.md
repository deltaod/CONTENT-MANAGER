# DealDock content manager

This folder is DealDock's own content system. It serves **DealDock only**: planning, research, scripts, checks, videos, posting packs and analytics for DealDock's Instagram, LinkedIn and X.

- **For any content request, use the `dealdock-content-head` skill first.** The brand is always DealDock, so never ask which brand. Still pin the platforms: if the user named Instagram, LinkedIn or X, work only on those; otherwise ask (multi-select).
- **This repo is DealDock-only.** Never add, copy or reference another brand's or client's files, voice, research, styles, examples or assets, and never ask which brand: it is always DealDock.
- **Video is built and rendered inside this repo.** Code in `video-code/`, runtime assets in `video-assets/`, the Remotion project in `video-studio/` (`npm ci` via `python content-head/tools/setup.py`). Outputs go where `python content-head/tools/folders.py where <key>` says; the layout is in `FOLDERS.md`. Every video passes the sound check (`content-head/tools/sound_check.py`) before delivery. Rules: `content-head/playbooks/video-rules.md`; allowed styles: `content-head/playbooks/video-styles.md`.
- **Your side is `VIDEO/DealDock/`:** `_STATUS.md` (what's waiting on you), `_Content/0 Record Voice`, `1 This Week`, `2 Ready to Post`, `3 Drop Insights Here`, `4 Reports`, `_Archive`. Unsorted drops go in `VIDEO/_Inbox/`. After any change, run `python content-head/tools/status.py`.
- **Brand rules** are in `brands/dealdock/`: client.json (`content` block), CLIENT.md, strategy/* (including rejected-and-preferences.md), analytics/experiments.md and plan/content-dna.csv.
- **Claude prepares files; the user posts.** Claude never posts, sends or schedules on its own. No paid APIs for now.
  - **One exception (founder, 28 Nov 2026):** the Telegram bot (@dealdockio_bot) may publish to **Threads** and to **Instagram carousels / single images** through Meta's official API, **only** when the founder or Anshu P taps **Post now** on that exact piece in the DealDock Content Desk group. Reels with trending audio, Stories, LinkedIn and X stay manual. No unofficial bots, auto-likes, auto-follows or auto-DMs, ever.
- **First run on a new PC:** `python content-head/tools/setup.py` (checks Node, Python and ffmpeg, installs everything, creates the folders).
- **Folders are fixed and kept tidy.** The layout is in `FOLDERS.md` (machine copy `content-head/folders.json`). On a new install run `python content-head/tools/folders.py init`. Save every file where FOLDERS.md says (`folders.py where <kind>` when unsure); no new top-level folders, no loose root files, no copied brand rules, no scratch in the repo. End every task that touched files with `python content-head/tools/folders.py check` and fix its problems.

## Workflows (what the team expects, in order)

**Instagram carousel / image post** (`dealdock-image-post`, team rule 4 Dec 2026)
1. Topic: `dealdock-content-radar` → idea row in `plan/ideas-log.md`. Product post? Read the PRD first.
2. Copy: `dealdock-script-writer` (benchmark scout first) → 3 cover hooks, slide copy, caption; fact-checker + audience panel; passes `anti-ai-slop.md` and `viral-human-playbook.md`.
3. Cover picks (REG, from 19 Dec 2026): ask the design route once (`skills/reg/references/design-choice.md`), then make 4 cover options plus a numbered preview board from saved REG styles with the built-in ImageGen → `_Content/1b Cover Picks/<piece>/` → `post_review.py covers <piece>`. Stop until the team taps a number. (`style_select.py` and the huashu rotation are superseded.)
4. Build the full carousel in the picked REG style + hook, **4-5 slides** unless more are requested → `prepare_plan.py`, ImageGen, visual check at phone size. **No ImageGen (Claude):** use REG's Claude library (code styles) with `skills/reg/scripts/render_code_slides.py`; both available: the team picks the route per post (`skills/reg/references/build-routes.md`, 19 Dec 2026). Every picture must show its slide's point and the post's purpose: check before building and after rendering; Codex generates pictures, Claude uses drawn objects or free-licence images sourced online, asking before each download (`skills/reg/references/image-relevance.md`, 19 Dec 2026).
5. Deliver to `_Content/2 Ready to Post/Instagram/<piece>/` (slide-NN.png + sheet.png) → `post_review.py piece <piece>` → publish pack (caption, alt text, first comment). Team taps Post now.

**Reel / video** (`dealdock-make-video`)
1. Topic as above. 2. Script with 3 hooks + voice-over block + picture plan; fact-checker + panel.
3. Voice: stop until the MP3 is in `_Content/0 Record Voice/<piece>/` (cleared voice only).
4. Style picks (chosen by content, not rotation; the old "next unused style" rule is superseded 19 Dec 2026): shortlist 3-4 styles from `content-head/playbooks/video-styles.md`, prefer unused, then numbered Style options, Motion 1-3 (light/medium/heavy), Mix 1-4 (graphics / + stock / + AI images / all) in `_Content/1b Style Picks/<piece>/` (style.png, motion.png, mix.png, options.json) → `post_review.py styles <piece>`. Stop until the team picks.
5. Storyboard (approval) → build in `video-studio/` via `video-director-pipeline` → `render_video.py` → sound check (any FAIL = fix) → Review. Reels with trending audio are posted by hand.

**Per-platform engine** (team rule 9 Dec 2026, `brands/dealdock/plan/2026-12-09_per-platform-content-engine.md`)
- Each platform has its own research, ideas and plan: `brands/dealdock/platforms/<p>/` holds `playbook.md`, `sources.md` (research recipe + series), `questions.md`, `outliers.md`, `ideas-pool.md`; radar in `plan/radar/<p>/`. Never make one idea group for all platforms; cross-post only via `dealdock-repurpose` as a new native row.
- Every idea is scored with `strategy/idea-rubric.md` (ship at 9+/14) and names its proof (outlier, real question or source).
- Promo (about DealDock) caps: Instagram 1 a week, Threads ~1 in 10, X ~1 in 7, LinkedIn ~1 in 5. `plan_week.py check` enforces them.
- Weekly: Wed 10:00 research per platform -> Thu 10:00 ideas per platform -> Fri 10:00 plan -> team approves Fri-Sun.
- X: read `platforms/x/voice-x.md` first, every draft has a "Source detail:" line, reply-first via `reply-targets.md` (a person sends).

**X / Threads / LinkedIn text** (`dealdock-script-writer`, `dealdock-repurpose`): native rewrite per platform, never copy-paste; fact-checker + panel; Threads gets Post now, X and LinkedIn get a copy pack.

## Image design: REG (19 Dec 2026)
`skills/reg` is the one source of DealDock image design (single images and carousels; `reg-carousel` was merged into it on 19 Dec 2026): 23 saved styles with their real reference images in `skills/reg/assets/design-references/`, a prompt planner, DealDock copy and claims lint, and the carousel workflow. Their DealDock knowledge pack (`skills/reg/references/dealdock/`) is a portable copy. If it disagrees with `brands/dealdock/strategy/`, the newest dated rule wins; fix the older one. Sheet tabs and columns: `skills/reg/references/dealdock/content-sheet.md`.

## Skills by platform
- **All:** `dealdock-content-head` (router), `dealdock-content-radar`, `dealdock-idea-bank`, `dealdock-content-research`, `dealdock-script-writer`, `dealdock-repurpose`, `dealdock-publish-pack`, `dealdock-analytics-review`; agents: trend-scout, competitor-watch, benchmark-scout, fact-checker, audience-panel, content-auditor, data-analyst (all Sonnet).
- **Instagram:** `dealdock-image-post` (design from the REG skill `skills/reg`, built-in ImageGen), `dealdock-make-video` (video-director-pipeline, Remotion, GSAP, Three.js, Manim, ffmpeg, faster-whisper), social-media-skills: instagram-growth, carousel-writer, reels-script, hook-writer.
- **Threads:** script-writer + social-media-skills: threads-post, threads-growth.
- **X:** script-writer + social-media-skills: thread-writer, x-growth, text-post-and-microblog; `card-twitter` for quote/data cards.
- **LinkedIn:** script-writer + social-media-skills: linkedin-post-writer, linkedin-company-pages; `dealdock-image-post` for PDF carousels.

## Desk, memory and tracking
- Telegram group = the desk. Everything the team asks for goes to Review with buttons (`post_review.py piece|covers|styles <name>`), reply "I have sent it in Review, please check."
- Desk memory: `python content-head/tools/desk_db.py search|recent|decisions|decide`. Save lasting team decisions there and in the brand files.
- Build plan and progress: `brands/dealdock/plan/BUILD-TRACKER.md` (tick tasks as they ship).
- Newest dated rule wins when brand files disagree; if unsure, ask once.

## Pitfalls (keep short; the day-end learning job adds here)
- Instagram API metrics: use `views` / `reach`, not `impressions`.
- Never claim scam detection, invoices or other unlive features; never show prices.
- Mockups and style picks are never postable; only finished pieces in `2 Ready to Post` are.
- Bot chats run as `claude -p --resume` per topic; a "session end" is the bot's 5 am / idle / size reset.
