# Winners library + founder interviews (all platforms) - 9 Dec 2026

Asked by itsinfinity_1 (9 Dec), modelled on the "8-step workflow" image: study the best posts of people we admire, keep the top 30%, turn them into patterns, add the founder's own stories, then review and humanise. Adjusted per platform for what each one lets us read for free and safely.

## The 8 steps (DealDock version)

| # | Step | Instagram | Threads | X | LinkedIn | Who |
|---|---|---|---|---|---|---|
| 1 | 15 founders we like | `platforms/instagram/watchlist.csv` | `platforms/threads/watchlist.csv` | `platforms/x/watchlist.csv` | `platforms/linkedin/watchlist.csv` | Claude seeds, team trims |
| 2 | 20 niche accounts (peers, agencies, educators, creator lawyers) | same files, type=niche | same | same | same | Claude seeds, team adds India accounts |
| 3 | Collect their recent posts | **Automatic**, official Graph API (Business Discovery up to 100 posts per account + Hashtag Search top 50 for `hashtags.txt`, max 30 tags a week) | Manual weekly pass until Meta approves `threads_keyword_search` + `threads_profile_discovery` | Manual weekly pass (no free API) | Manual weekly pass (no API) | Bot (IG); a person (others), Tue |
| 4 | Keep the top 30% | `winners.py rank`: each post vs its own account's median (likes + 3x comments + 2x reposts), last 120 days | same | same | same | Bot, Wed |
| 5 | Turn winners into patterns | `platforms/<p>/winning-patterns.md`: hook shapes, structures, topics, formats, each with example links + x-normal. Script-writer and idea-bank must name the pattern they use. | same | same | same | Claude, Wed research job |
| 6 | 300 interview questions | `founder/interview-questions.md` (15 themes, 30 "start here", first 3 sessions) | | | | Done 9 Dec |
| 7 | Founder interview every 2 weeks | 45 min, 5-10 questions, phone audio to `VIDEO/DealDock/_Content/0 Record Voice/interviews/<date>/` -> faster-whisper transcript -> native posts per platform | | | | Founder; bot nudges Mon (even weeks) |
| 8 | Review, make it human, post | anti-ai-slop + viral-human-playbook + fact-checker + audience panel -> Review topic -> Post now (IG, Threads) / copy pack (X, LinkedIn) | | | | Claude, then team |

## Weekly rhythm
- **Mon 11:00 (every 2nd week):** Control nudge: founder interview.
- **Tue 17:00:** Control nudge: 15-minute logged-in read-only pass for X, LinkedIn, Threads. Log 5-10 best posts each in `winners/_template.csv` format, drop as `x.csv` / `linkedin.csv` / `threads.csv` in `VIDEO/_Inbox/` (screenshots also fine).
- **Wed 10:00:** research job runs `winners.py inbox` -> `ig-pull` -> `rank all`, then each platform's research updates `winning-patterns.md`, `outliers.md`, `questions.md`.
- **Thu 10:00:** ideas per platform use the patterns + the founder's interview answers. **Fri 10:00:** plan.

## Rules
- Read-only everywhere. The bot never likes, follows, replies or scrapes with a logged-in account. Instaloader, twscrape, browser-export extensions: not used (ToS / ban risk).
- Patterns, never copied lines. Every idea names its proof (winner link, question or source).
- Team-only tasks go to `plan/team-todo.md` (`team_todo.py`), which feeds the morning brief to-do and can be posted to Control.

## Files
- Tool: `content-head/tools/winners.py` (ig-pull, inbox, import, rank, summary). Probe: `meta_research_probe.py`. Team list: `team_todo.py`.
- Data: `brands/dealdock/winners/<p>/posts.csv` (library), `top.csv` (top 30%), `imported/` (team CSVs).
- Research: `research/watchlists/2026-12-09_watchlists.md`, `research/2026-12-09_safe-collection-methods.md`.

## First run (9 Dec)
Instagram: 26 of 27 watch-list accounts read (@passionfrootme is not a Business/Creator account), 12 hashtags, 3,222 posts in the library, 1,393 ranked in the last 120 days, 417 kept, 217 at 3x+ their account's normal. Threads, X, LinkedIn: watch-lists ready (24 / 32 / 31), waiting on the first manual pass.
