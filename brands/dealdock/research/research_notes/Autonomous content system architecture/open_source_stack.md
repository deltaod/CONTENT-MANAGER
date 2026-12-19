# Free / open-source stack for an autonomous AI-agent social content system (as of Dec 2026)

Scope note: research ran with about 15 tool calls. Items marked "UNVERIFIED (background knowledge)" were not checked this session and sit under Gaps or Inferences, never under Cited Findings. Star counts are as shown on GitHub pages fetched on 2026-12-08.

## 1. Signals / research (feeds, page-change watching, extraction, trends, social listening)

### Takeaway
changedetection.io is verified, Apache-2.0, installable by pip on Windows, with a REST API and MCP support, so it is the clear pick for page-change watching. Threads' official keyword-search and mentions endpoints give compliant listening for Threads. Other signal tools (RSSHub, FreshRSS, Miniflux, trafilatura, Reddit, HN, YouTube, Google Trends) were not verified and are listed as candidates only.

### Cited Findings
- changedetection.io: about 36.3k stars, Apache-2.0. Watches web pages, PDFs and JSON APIs (XPath/CSS/JSONPath/jq). It has a plain HTTP fetcher and a Chrome fetcher for JS sites, Apprise notifications, a REST API, MCP support and RSS output. Optional LLM summaries work with local Ollama. Installs by Docker or `pip`; the README points to a wiki guide for Windows. — [changedetection.io repo](https://github.com/dgtlmoon/changedetection.io)
- Threads API keyword search: `/keyword_search` needs the `threads_keyword_search` permission. Without approval it only searches the authenticated user's own posts; after approval, public posts are searchable. — [Threads keyword search docs](https://developers.facebook.com/documentation/threads/keyword-search)
- Threads API `/{threads-user-id}/mentions` returns posts where the user is mentioned. — [Threads API search result summary](https://developers.facebook.com/documentation/threads/reference/user)

### Inferences
- Run changedetection.io locally with pip as a "competitor/regulator page changed" signal source. It can feed Telegram through Apprise and the agent through its REST API or MCP.
- Keyword search needs Meta app review (permission approval), so plan for lead time before relying on it.

### Gaps
- UNVERIFIED (background knowledge), not checked this session: RSSHub (AGPL-3.0, Node, Docker), FreshRSS (AGPL-3.0, PHP, Docker), Miniflux (Apache-2.0, Go single binary, needs Postgres), trafilatura (Apache-2.0 since v1.8 per my recollection, Python, pip-friendly on Windows), feedparser, PRAW for Reddit (needs API credentials; Reddit's API terms/limits changed in 2023 and may have changed since), HN Firebase/Algolia APIs (free, no key), YouTube Data API (free quota), pytrends (unofficial, fragile; Google Trends has no official API in this period, so treat as risky), Huginn (MIT, social-listening style automations). Check each licence and activity before adopting.
- No open-source social-listening suite for X/IG/LinkedIn that is within platform terms and free was found. X reads now cost money (see section 3).

## 2. Agent orchestration and scheduling

### Takeaway
For a one-PC team already on Claude Code plus a Python Telegram bot, a plain scheduler (APScheduler or Windows Task Scheduler) plus Claude Code subagents or Agent SDK calls is the lowest-overhead option. n8n and Activepieces are the realistic visual-workflow options, with licence differences: n8n is fair-code, not open source; Activepieces Community Edition is MIT.

### Cited Findings
- n8n: about 213.5k stars; "fair-code" under the Sustainable Use License, with a separate Enterprise licence for extra features; self-hostable. The page did not spell out the licence's limits (see LICENSE.md in the repo). — [n8n repo](https://github.com/n8n-io/n8n)
- Activepieces: about 26k stars; Community Edition MIT; `packages/ee` is under a separate commercial licence; ships Dockerfile and docker-compose for self-hosting (Windows via Docker not stated on the page). — [Activepieces repo](https://github.com/activepieces/activepieces)

### Inferences
- n8n's licence generally allows internal use of your own workflows but restricts reselling it as a hosted service. Confirm in LICENSE.md before relying on this reading, since the fetched page did not state it.
- Both n8n and Activepieces need Docker Desktop (WSL2) on Windows. That is extra weight for a one-PC setup, and a second state store, next to the existing bot, `desk.db` and Claude Code skills.
- A durable queue is already effectively in place: SQLite `desk.db` plus APScheduler jobs inside the bot would cover "run job at time X, retry, log" without a new service.

### Gaps
- UNVERIFIED (background knowledge): Windmill (AGPL-3.0 core, Rust, heavy), Prefect (Apache-2.0, Python-native, runs without Docker), Temporal (MIT, needs a server plus DB, overkill), LangGraph (MIT) and CrewAI (MIT) are Python agent frameworks that duplicate what Claude Code subagents already do, APScheduler (MIT, pure Python, in-process). Not fetched this session.
- No head-to-head 2025-2026 comparison was retrieved.

## 3. Social scheduling / publishing and platform API costs

### Takeaway
Postiz is the strongest open-source scheduler by reach (43k stars, covers IG, Threads, X, LinkedIn) but is AGPL-3.0 and heavy to self-host (Postgres, Redis, Docker, your own developer apps). Mixpost Lite is MIT but lighter on features and its platform list was not confirmed. Since the team already publishes IG and Threads through Meta's official API from its own bot, a scheduler may be unnecessary. X posting is no longer free for new developers.

### Cited Findings
- Postiz (gitroomhq/postiz-app): about 43.3k stars, AGPL-3.0. Schedules to Instagram, Threads, X, LinkedIn and many others. Self-host via Docker/Coolify/Railway/VPS with Postgres, Redis, storage and env vars. You must create your own developer apps on each platform and get them approved, which the README says can take weeks for Meta, YouTube and TikTok. Windows not mentioned; Docker is the only described path. — [Postiz repo](https://github.com/gitroomhq/postiz-app)
- Mixpost: about 4k stars; the free repo is "Lite", MIT licensed, with a commercial Pro/Enterprise version; the README did not name supported networks or itemise Lite vs Pro features. — [Mixpost repo](https://github.com/inovector/mixpost)
- X API: pay-per-use, no subscriptions, credits bought up front. Free tier is gone for new developers. Reported prices: $0.015 per post created, $0.20 if the post contains a link, $0.005 per post read (one source says owned reads were repriced to $0.001 on 20 Apr 2026). Third-party blogs conflict on figures; check docs.x.com and the Developer Console. — [X pricing docs](https://docs.x.com/x-api/getting-started/pricing), [search summary of third-party sources](https://postproxy.dev/blog/x-api-pricing-2026)
- Threads API: 250 API-published posts per 24h moving window; a carousel counts as one; replies capped separately at 1,000 per 24h. — [Threads overview docs](https://developers.facebook.com/documentation/threads/overview)
- Instagram Graph API publishing limit: Meta's docs conflict, 100 per 24h on one page and 50 on another; check the `content_publishing_limit` endpoint per account. — [IG content publishing limit](https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/content_publishing_limit), [Blotato note on the inconsistency](https://www.blotato.com/blog/social-media-api-rate-limits)
- LinkedIn: Posts API posts as an organisation with `w_organization_social` (member must hold a page admin role) or as a member with `w_member_social`. Community Management API access starts at a Development tier (requires a new dev app with no other API product) and Standard tier requires approval via form plus screen recordings of each use case. — [LinkedIn Posts API](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api), [App review](https://learn.microsoft.com/en-us/linkedin/marketing/community-management-app-review), [third-party guide](https://singhamandeep.com/linkedin-community-management-api-access/)

### Inferences
- AGPL-3.0 matters only if you modify Postiz and expose it to others as a network service; internal self-hosting is lower risk, but you would then need to publish modifications if you did expose it.
- Per the project rules, X, LinkedIn and Reels stay manual and the bot's Meta publishing already exists. Postiz would add a second publisher and second app-review surface for little gain. A reasonable use is as a calendar/queue only, which is not worth the Docker, Postgres and Redis overhead for a tiny team.
- At about $0.015 per X post, 30 posts a month costs roughly $0.45 (links $6), so X's API cost is small but non-zero. That conflicts with a strict "free only" rule, so X stays manual.

### Gaps
- Mixpost's supported platforms and current free feature set not confirmed. Postiz last release date not shown on the page.
- Whether LinkedIn personal-profile posting needs separate approval (e.g. a "Member Post Management" programme) was not confirmed.
- The Instagram 50 vs 100 limit remains unresolved.

## 4. Design automation (HTML to image, carousels, templating)

### Takeaway
Nothing in this area was verified this session. From background knowledge, Playwright/headless Chromium rendering of HTML templates is the most flexible, Windows-friendly and licence-clean route, and matches the existing huashu-design / image-kit workflow.

### Cited Findings
- None retrieved this session.

### Inferences
- Because the workspace already renders HTML slides, adding more tooling here is lower value than QA (section 6).

### Gaps
- UNVERIFIED (background knowledge): Playwright (Apache-2.0), Puppeteer (Apache-2.0), Satori / @vercel/og (MPL-2.0; Node, no browser needed, CSS subset only, fast), Penpot (MPL-2.0, self-host via Docker, design tool with an API), Pillow/Jinja2 templating. Check licences and current versions before relying on them.

## 5. Video (Remotion licence, alternatives, captions, clipping)

### Takeaway
Remotion's free licence covers individuals and for-profit companies of up to 3 employees, with full commercial use; larger companies need a paid licence, and the licence is due to change in 5.0. Headcount is counted company-wide, which is the trap. faster-whisper (MIT) is a verified captioning option. Revideo could not be verified.

### Cited Findings
- Remotion licence: Free for individuals, for-profit organisations with up to 3 employees, non-profits, and evaluation. Copying/modifying the code to sell, relicense or sublicense a derivative is prohibited. A Company License is required for other for-profits. "In Remotion 5.0, the license will slightly change" (see PR #3750; details not retrieved). — [Remotion LICENSE.md](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md)
- Headcount counts the whole company: a 20-person company where only one person uses Remotion still needs a Company License unless an exemption applies. Government, educational, subsidiary, trade-association and "organizations primarily serving commercial interests" need written permission to use the Free License. Paid pricing figures varied across pages ($25/mo per seat for creators and Enterprise from $500/mo appeared in one summary), so confirm on remotion.dev. — [Remotion license FAQ](https://www.remotion.dev/docs/license/faq), [pricing](https://www.remotion.dev/docs/license/pricing)
- faster-whisper: about 27.3k stars, MIT. GPU use needs NVIDIA cuBLAS and cuDNN 9 for CUDA 12; CPU int8 works with Python 3.9+. No official Windows statement; community Windows builds exist (Purfview's libs, whisper-standalone-win), and the pip GPU setup is labelled Linux. — [faster-whisper repo](https://github.com/SYSTRAN/faster-whisper)

### Inferences
- If DealDock stays at 3 or fewer employees, Remotion is free; if it grows past 3, or an affiliated entity is counted, the company licence applies. Re-check headcount at each hire (and the 5.0 change) before upgrading.
- CPU int8 faster-whisper is enough for short Reels captions on a PC without a GPU.

### Gaps
- The Revideo repo URL I tried (revideo-dev/revideo) returned 404, so its current status, stars and licence are unverified. UNVERIFIED (background knowledge): Revideo was MIT and a Motion Canvas fork (the original may have been at redotvideo/revideo); Motion Canvas MIT; ffmpeg LGPL/GPL depending on build; WhisperX BSD-2; auto-clipping options not researched.

## 6. QA (OCR, spell/grammar, spec validation, brand-safety linting)

### Takeaway
PaddleOCR is verified, Apache-2.0, and now supports Windows and CPU well, making it the strongest verified option for checking text on rendered slides. Other QA tools were not verified.

### Cited Findings
- PaddleOCR: about 94k stars, Apache-2.0. Version 3.7.0 released 2026-06-11, with a later PaddleOCR-VL-1.8 announced 2026-12-03. Windows supported (C++ local deployment on Linux and Windows noted in 3.2.0). The project claims a 5.2x CPU speedup for PP-OCRv6 (project claim, not independently verified). — [PaddleOCR repo](https://github.com/PaddlePaddle/PaddleOCR)

### Inferences
- OCR the rendered PNGs and diff the text against the slide copy to catch clipped or overlapping text, a high-value automated check for generated carousels.

### Gaps
- UNVERIFIED (background knowledge): Tesseract (Apache-2.0, lighter, weaker on stylised fonts), LanguageTool self-hosted (LGPL-2.1, Java server, free but heavy; n-gram data is large), Pillow for size and aspect-ratio checks. Brand-safety linting is best done as an in-house rules file plus the existing fact-checker agent; no relevant open-source tool was identified.

## 7. Analytics (Instagram/Threads Insights, dashboards)

### Takeaway
Both Instagram and Threads expose Insights through official APIs; Instagram metrics changed in 2025 (impressions replaced by views). A small Python script writing to SQLite or CSV is likely enough; dashboard tools were not verified.

### Cited Findings
- Threads Insights: needs `threads_manage_insights`; per-post metrics at `/{threads-media-id}/insights`, user metrics at `/{threads-user-id}/threads_insights`; date parameters do not work before 13 Apr 2024. — [Threads insights docs](https://developers.facebook.com/documentation/threads/insights)
- Instagram Insights: Graph API v22.0 added `views` and deprecated `impressions`, `plays`, `clips_replays_count` and `ig_reels_aggregated_all_plays_count`; `video_views` is also listed deprecated. Impressions were removed for media created on or after 2 Jul 2024, with the April 2025 cutoff; `views` counts repeat views so numbers run higher than old impressions. — [Graph API v22.0 changelog](https://developers.facebook.com/docs/graph-api/changelog/version22.0), [IG media insights reference](https://developers.facebook.com/docs/instagram-platform/reference/instagram-media/insights/), [Agorapulse note](https://support.agorapulse.com/en/articles/10749883-instagram-metrics-deprecation-apr-2025)

### Inferences
- Metric names in any existing `metrics.csv` that still use "impressions" will break or mislead for new posts; map them to `views` and keep `reach`.

### Gaps
- UNVERIFIED (background knowledge): Metabase (AGPL-3.0 open-source edition), Grafana (AGPL-3.0), Evidence (MIT, markdown/SQL reports, Node), Streamlit (Apache-2.0). Python + SQLite + a static HTML report likely beats any of them for this scale.
- Current (late 2026) state of IG insights metrics was not checked beyond the above sources.

## 8. Engagement (draft-not-send replies, mention and keyword monitoring)

### Takeaway
The compliant pattern is read-only monitoring via official endpoints plus drafts that a human sends. Threads gives this officially (mentions, keyword search, reply management). No ready open-source "reply drafting" tool was verified, and with Claude Code the drafting step needs no extra tool.

### Cited Findings
- Threads Reply Management endpoints retrieve replies and conversations, hide/unhide replies and control who can reply; reply approvals were added in Feb 2026. The changelog also shows an Apr 21, 2026 update extending reply moderation to Threads ads. — [Threads reply management](https://developers.facebook.com/documentation/threads/reply-management), [Threads changelog](https://developers.facebook.com/docs/threads/changelog)
- Mentions and keyword search on Threads are covered in section 1. — [Threads keyword search docs](https://developers.facebook.com/documentation/threads/keyword-search)

### Inferences
- Pipeline: poll Threads mentions/replies on a schedule, have Claude draft replies into a Telegram message with buttons, and the human sends manually (or via the existing approval tap). Keep sends human-triggered, per the no auto-reply rule.
- For X, reads are now paid; for LinkedIn and Instagram, comment/mention access depends on app review. Manual monitoring is the practical route for those.

### Gaps
- No verified open-source tool for draft-only replies. Instagram comment/mention endpoints and their review requirements were not checked.

## Recommendations (1-2 per use case, tiny team on one Windows PC)

| Use case | Pick | Why / caveat |
|---|---|---|
| Signals | changedetection.io (verified, Apache-2.0, pip) + Threads official keyword search/mentions; add trafilatura/feedparser/Miniflux only if needed (unverified) | Light, Windows-OK |
| Orchestration | APScheduler (or Task Scheduler) + Claude Code subagents + SQLite state; n8n only if a visual workflow is wanted | n8n is fair-code (not OSI open source), needs Docker; LangGraph/CrewAI/Temporal add little |
| Publishing | Keep the existing bot with Meta's official API; skip Postiz unless a multi-user calendar is needed | Postiz AGPL-3.0 and heavy; X paid per post; LinkedIn needs app approval |
| Design | Playwright HTML-to-PNG (existing flow) | Unverified this session |
| Video | Remotion while headcount is 3 or fewer (re-check on growth and v5.0); faster-whisper (MIT) for captions | Licence trap is company-wide headcount |
| QA | PaddleOCR on rendered slides; LanguageTool optional (unverified) | Apache-2.0, Windows OK |
| Analytics | Python script to SQLite/CSV from Graph + Threads APIs; static report | Use `views`, not `impressions` |
| Engagement | Official Threads endpoints for read; Claude drafts, human sends | No auto-send |

## Licence traps summary
- Remotion: free only for 3 or fewer employees company-wide (plus exclusions); licence changing in 5.0.
- Postiz: AGPL-3.0 (network-copyleft). Metabase, Grafana, RSSHub, FreshRSS, Windmill are also AGPL per background knowledge (unverified).
- n8n: Sustainable Use License, fair-code, not open source.
- Activepieces: MIT for Community Edition, but `packages/ee` is commercial.
- Mixpost: Lite is MIT, Pro is commercial.
- X API: not free; per-post charges.
