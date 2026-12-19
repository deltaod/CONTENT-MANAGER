---
name: dealdock-analytics-review
description: DealDock only (the DEALDOCK CONTENT MANAGER workspace). Review DealDock's results per platform. It reads the Insights screenshots and CSV exports the user drops in, records the numbers, compares posts, checks the dealdock-audience-panel's picks against real winners, and says what to do more and less of next week. Use for "how did last week go", "review Instagram numbers", "analyse these Insights", "monthly report", "what worked on LinkedIn".
---

# /dealdock-analytics-review

Start with the scope from the dealdock-content-head router: one brand and the platforms named. If none is named, ask, offering the active platforms with new data waiting. B = `C:\Users\Nahush Patel\Desktop\DEALDOCK CONTENT MANAGER\brands\dealdock`; CH = `C:\Users\Nahush Patel\Desktop\DEALDOCK CONTENT MANAGER\content-head`; DROP = `C:\Users\Nahush Patel\Desktop\DEALDOCK CONTENT MANAGER\VIDEO\DealDock\_Content\3 Drop Insights Here`.

## 1. Collect
1. List the files in DROP: screenshots, CSV or XLSX exports. Also take numbers the user pasted into chat.
2. Read the images and files. For each post, map every number to the columns of `B/analytics/metrics.csv`:
   `date_posted,platform,piece,format,hook,window,views,reach,avg_watch_s,skip_rate_or_hold,likes,comments,shares_or_sends,saves_or_bookmarks,follows,profile_visits,link_clicks,notes`
   **Metric names (8 Dec 2026):** Meta dropped `impressions`. Use `views` (counts repeat views) and `reach` (unique accounts). The `views` column was `views_or_impressions` before; rows from before 8 Dec hold whatever Insights showed then (views or impressions), so treat them as `views` but never compare views to old impression numbers as if identical. Never write an `impressions` column. API pulls (`content-head/tools/insights_pull.py`) fill these rows too; do not overwrite a number the API already set.
3. Use `CH/platforms/<p>/metrics.md` for what each platform's numbers mean, and which ones matter most.
4. Never guess a number you can't read. Leave the cell empty and add a note.
5. Update or append the rows in metrics.csv, matching on platform + piece.
6. Move the processed files to `B/analytics/raw/YYYY-MM-DD/`. Keep the files; only move them.

## 2. Analyse (run the `dealdock-data-analyst` agent, or do it inline for a handful of posts)
- Rank this period's posts per platform on the metric that matters most there (metrics.md).
- Compare against the brand's median, not other brands.
- Look for patterns by pillar, format, hook formula, window, length and market.
- Panel check: fill "Real winner", "Real metric" and "Match?" in `B/plan/panel-log.md` for Trial Reel or A/B tests.
- Experiments: for each `planned` or `running` row in `B/analytics/experiments.md` whose window has passed, fill Result A, Result B, Winner and Lesson, and set Confidence by the rules at the top of that file. When 3+ tests agree, add the lesson to its "Validated lessons" list.
- DNA patterns: join `B/plan/content-dna.csv` with metrics.csv on the piece, and report which hook types, emotions and structures beat the brand's median (an "early signal" under 3 posts).
- Weights (weekly, Sunday): run `python CH/tools/dna_weights.py` (writes `B/plan/dna-weights.json`: a score per pillar, format, hook_type, style and time tag, shrunk toward the mean with k=5). Quote the top and bottom 3 tags in the report. The content planner reads this file. Weights built on under 4 weeks of data are "early signal" only.
- Auto numbers: if `content-head/tools/insights_pull.py` has run (IG and Threads), the metrics rows already hold views, reach, saves, shares, likes, comments and replies; only X and LinkedIn need the manual drop.
- Account level: followers, reach to non-followers, profile visits, and link or lead actions toward the offer.

## 3. Report
- Write `B/analytics/reports/YYYY-Www_<platforms>.md`, and copy it to `VIDEO\DealDock\_Content\4 Reports\`.
- The report covers:
  - the top and bottom 3 posts
  - what to do more of, less of, and test next (max 3 each, each tied to a number)
  - the panel accuracy so far
  - one change to the posting playbook, if the evidence is strong (3+ posts)
- Append "What has worked so far" lines to `B/platforms/<p>/account.md`.
- In chat: a 5-line summary, then ask whether to apply the suggested playbook change. Edit `strategy/posting-playbook.md` only after a yes.

Small samples: with fewer than 5 posts on a platform, say it's too early, and report raw numbers only.
