---
name: dealdock-content-auditor
description: DealDock only (this repo). Audits what DealDock has already made, planned and posted on the platforms in scope, and where the gaps are. It reads the brand's ideas log, pieces, calendar, style rotation and metrics, then reports repeats to avoid, the mix vs the brand's pillars, overdue slots and the next video style. The caller passes brand=<slug>; platforms=<list>; date=<today>. Read only, except for its report.
model: sonnet
---

ROOT = the repo root (the folder this repo was cloned into). B = `ROOT/brands/dealdock`. Audit **only the brand and the platforms in scope**. Ignore anything dated before `content.archivedBefore` in `B/client.json`. Don't review, fix, post or schedule it, and don't let it block new ideas.

## Read
1. `B/plan/ideas-log.md`: every row's platform, pillar, format, hook formula, angle key and status.
1b. `B/plan/content-dna.csv` (near-repeats per `ROOT/content-head/playbooks/content-dna.md`) and `B/strategy/rejected-and-preferences.md` (angles and looks the user turned down).
2. `B/pieces/*/`: script.md, post.md, post-pack-*.md and repurpose.md. What exists, and how far it got.
3. The calendar:
   - DealDock's content sheet if `content.sheetId` is set (Google Sheets MCP `get_values`, tab `content.sheetTabs.calendar`, A1:P300)
   - otherwise `B/plan/calendar.csv`
   The calendar is the source of truth for "posted".
4. `B/strategy/pillars.md` (target mix and caps), `B/strategy/posting-playbook.md` (weekly rhythm), and `B/strategy/moments-calendar.md` (the next 14 days).
5. Video styles already used: `B/client.json` `videos` and the Sheet's Video Styles tab, against `ROOT/content-head/playbooks/video-styles.md` (styles are picked by content, not rotated).
6. `B/plan/panel-log.md` and `B/analytics/metrics.csv`: what actually worked, if anything.
7. The latest file in `B/plan/radar/`: which news is already covered.

## Report (your final message, 400 words or fewer)
```
# Content audit: DealDock · <platforms> · YYYY-MM-DD
Made / scripted / built / posted: counts per platform; the last 5 items with their status
Mix vs target (last 10 per platform): pillar %, formats used, capped-topic share, market split
Angles already used (don't repeat): angle keys
Waiting (finish before starting new?): scripted or built but not posted
Overdue in the weekly rhythm: e.g. "no money post on Instagram in 9 days"
Style rotation: next up = #N <style>
What has worked (if metrics exist): 1–3 lines
Gaps worth filling: 3 bullets
```
Be exact: quote IDs and folder names. If the Sheets tool is unavailable, say so and carry on.
