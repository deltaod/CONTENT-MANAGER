# DealDock: platform architecture plan (8 Dec 2026)

**Updated by deep research (8 Dec):** see `brands/dealdock/research/reports/Autonomous content system architecture.md`. It corrects this plan: metrics use `views`/`reach` (not impressions), Post now needs a hardened gate (per-platform approval bound to a content hash, idempotent publish, dry-run default), learning loop = weekly weighted table (not bandits), LinkedIn becomes low effort, X faceless vs founder = 4-week test, and the build order follows the report's phases 0-8.

Status: proposal for the team (asked by itsinfinity_1). It builds on the content desk redesign (`2026-12-08_content-desk-redesign.md`, step 1 done). Nothing here is built yet.

Rules that stay the same: the team posts (Post now tap for IG / Threads only), free tools only, true claims only (PRD), Orange Punch and brand-colour rules, faceless brand unless the founders change it.

---

## 1. What we use today, per use case

| Use case | Skills / agents (ours) | Open-source / outside tools under them |
|---|---|---|
| Orchestration | Telegram bot (`telegram_bot.py`), Claude Code Opus as chat brain, Sonnet for jobs, `desk_db.py` (SQLite memory), `post_review.py`, `status.py` | Claude Code CLI, python-telegram (Bot API), SQLite |
| Research | `dealdock-trend-scout`, `dealdock-competitor-watch`, `dealdock-benchmark-scout`, `dealdock-content-research`, platform packs (`content-head/platforms/<ig,linkedin,x>/sources.md`) | Web search/fetch; X ranking repo `xai-org/x-algorithm` (read for the X pack); Playwright for visual browsing |
| Ideas and planning | `dealdock-content-radar`, `dealdock-idea-bank`, `dealdock-content-auditor`; `content-dna.csv`, `ideas-log.md` | none |
| Writing | `dealdock-script-writer`, `dealdock-repurpose`, plus `social-media-skills` (thread-writer, linkedin-post-writer, threads-post, carousel-writer, hook-writer) | none |
| Checks | `dealdock-fact-checker`, `dealdock-audience-panel` (8 personas), playbooks `anti-ai-slop.md`, `scoring.md`, `cover-scoring.md` | none |
| Images / carousels | `dealdock-image-post`, huashu-design, poster-hero, card-twitter, mockup-device-3d, 94-style rotation, `style_select.py`, Codex ImageGen bridge | headless Chrome / Playwright render, HTML/CSS/SVG |
| Video | `dealdock-make-video`, `video-director-pipeline`, VIDEO EDITOR motion-studio + Frameforge (borrowed), `sound_check.py` | Remotion, GSAP, Three.js, Manim, ffmpeg, faster-whisper |
| Publishing | `dealdock-publish-pack`, `meta_api.py` (IG carousels/images + Threads, on Post now tap) | Meta Graph API + Threads API (official, free) |
| Analytics | `dealdock-analytics-review`, `dealdock-data-analyst`, `metrics.csv` | manual Insights screenshots / CSV drops |

## 2. Gaps (why it isn't autonomous yet)

1. **One generic pipeline for all platforms.** X, Threads, IG and LinkedIn get the same idea flow, then a platform rewrite. Each platform needs its own content types, cadence and success metric from the start.
2. **No schedule.** Research, planning and reports only run when someone asks (step 3 of the redesign).
3. **Analytics are manual.** Meta Insights and Threads Insights can be read free through the API we already have, but we still wait for screenshots.
4. **No learning loop.** Results don't change what gets planned next (content-dna weights, hook types, styles).
5. **Brand checks depend on the model remembering.** Banned claims (scam detection, prices, unlive features), the orange rule, and text on slides are not checked by code.
6. **No engagement layer.** X and Threads grow on replies; we only make posts.
7. **X voice conflict.** X works best as build in public / founder-driven, but our rule (26 Nov) is faceless, no founder names. Needs a decision (section 7).
8. **Single PC, single process.** If the PC sleeps, everything stops. No watchdog yet.

## 3. Target architecture (7 layers)

```
 Signals -> Brain (planner) -> Platform studios -> QA gates -> Review (Telegram) -> Measure -> Learn
    ^                                                                                    |
    +------------------------------------------------------------------------------------+
```

1. **Signals** (Sonnet, scheduled): trend scout, competitor watch, platform-change watch, pilot learnings from the product team, the PRD changelog.
   - Free open-source add-ons: **RSSHub** (self-hosted feeds for Reddit, YouTube, blogs, news), **changedetection.io** (watches Instagram / X / LinkedIn help and policy pages and competitor pricing pages, alerts when they change), **trafilatura** (clean article text for the fact-checker).
2. **Brain** (Opus, weekly + Thursday refresh): reads signals, ideas log, caps, last week's results, and builds **one plan per platform** using that platform's playbook (section 4). Posts the plan to Ideas with one Approve button.
3. **Platform studios** (Sonnet): one writer per platform with its own format rules, plus the shared design and video makers. Repurposing goes from a "source piece" to native versions, never copy-paste.
4. **QA gates** (code first, then Sonnet):
   - `brand_lint.py` (new): blocks banned claims, prices, unlive features, "coming soon", real logos of unshipped channels, wrong colour use.
   - OCR text check on every slide (**Tesseract** or **PaddleOCR**, free): catches cut-off or misspelled text.
   - Spec check per platform (sizes, slide count, character limits, thread length).
   - Then fact-checker + audience panel (Sonnet).
5. **Review** (Telegram, step 2 of the redesign): one Review topic per platform, cards with buttons. IG / Threads: Post now. LinkedIn / X: Copy pack + Mark posted.
6. **Measure** (code, nightly, free): `insights_pull.py` reads IG and Threads post insights through the Graph API into `metrics.csv`. X and LinkedIn: weekly CSV export dropped in `3 Drop Insights Here` (until LinkedIn API).
7. **Learn** (Sonnet, Sunday): data analyst ranks posts per platform on that platform's main metric, updates `content-dna.csv` weights (pillar, format, hook type, style, time), and writes do-more / do-less into the next plan.

## 4. Platform playbooks (each platform its own needs)

**X (@dealdock_io)**: build in public, fast takes, threads.
- Content types: daily build log (what we shipped, what broke, pilot numbers), pilot learnings ("12 creators, here's what their inboxes taught us"), creator-money data posts, 24-hour takes on platform news, how-to threads, polls.
- Cadence: 1 to 3 posts a day, 1 thread a week.
- Metric: shares / bookmarks and profile visits (X ranking weights share-via-link highest).
- Engagement: every morning, Claude drafts 10 reply ideas to big creator-economy posts from the last 24 h; a human posts them by hand.
- Posting: manual (X API is paid).

**Threads (@dealdock.io)**: conversation.
- Content types: questions, short opinions, "tell me your worst brand deal" prompts, short versions of X posts.
- Cadence: 1 to 2 a day. Metric: replies. Posting: Post now (API).

**Instagram (@dealdock.io)**: saves and sends.
- Content types: carousels (craft, money, checklists), Reels (motion graphics, Docky), single quote/data images, Stories (manual).
- Cadence: 4 to 5 posts a week, 1 to 2 Reels. Metric: saves + sends per reach. Posting: Post now for carousels/images; Reels with trending audio by hand.

**LinkedIn (company page, to create)**: credibility with brands, agencies, talent managers.
- Content types: document (PDF) carousels, data posts, pilot learnings, "how brands should work with creators" pieces.
- Cadence: 2 to 3 a week. Metric: dwell (clicks to expand) and reposts. Posting: manual until the Community Management API is approved.

**YouTube Shorts (later)**: reuse Reels with a new title; manual.

Each playbook becomes a file `brands/dealdock/platforms/<platform>/playbook.md` and a `mix` block in `client.json`, so the planner and writers read it every time.

## 5. Autonomy levels

| Level | What runs alone | Human does |
|---|---|---|
| L1 (today) | Making pieces when asked | Ask, pick, post |
| L2 (after step 3) | Research, weekly plan, Thursday refresh, Sunday report on a schedule | Approve plan, pick covers, tap Post now |
| L3 (target) | Approved plan turns into finished pieces in Review by itself; insights pulled nightly; plan adapts to results | Approve plan once a week, tap Post now, post X/LinkedIn copy packs |
| L4 (needs founder rule change) | Auto-post on schedule | Only spot checks |

We aim for L3. L4 is not allowed under the current posting rule.

## 6. Build order (after redesign step 2)

1. **Platform playbooks**: write the 4 playbook files and the `mix` block; split the writer into per-platform prompts. (1 day)
2. **Scheduler**: Windows Task Scheduler / an in-bot scheduler runs Mon research, Mon plan, Thu refresh, daily 9 am brief, Sun report. (1 to 2 days)
3. **Insights pull**: `insights_pull.py` for IG + Threads, nightly into `metrics.csv`. (1 day)
4. **QA in code**: `brand_lint.py` + OCR slide check + spec check, run before anything reaches Review. (1 to 2 days)
5. **Learning loop**: Sunday analyst updates `content-dna.csv` weights; planner reads them. (1 day)
6. **X engine**: daily build-log prompt (fed by a short note from the product team in a Telegram "Build log" message), reply-draft list each morning. (1 day)
7. **Signals add-ons**: RSSHub + changedetection.io (both free, run locally). (1 day)
8. **Watchdog bot** and LinkedIn API when the page exists.

## 7. Decisions needed

1. **X voice**: build in public as the brand ("we", no names, faceless rule stays), or a founder's personal X that Claude drafts for (changes the 26 Nov rule)?
2. Who sends the weekly build-log note (2 to 3 lines on what shipped / what we learned) that feeds X and LinkedIn?
3. Confirm the LinkedIn company page so we can apply for the API.
