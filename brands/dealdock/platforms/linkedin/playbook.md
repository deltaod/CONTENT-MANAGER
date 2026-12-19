# LinkedIn playbook (DealDock company page)

Source: architecture report (8 Dec 2026), `account.md` here. LinkedIn is a credibility and landing presence, not the growth engine: company pages average about 1.60% engagement vs 2.60% for personal profiles (Metricool, vendor data), and the faceless rule hurts most here. Low effort, reuse IG work. The page is not created yet (open decision 3); LinkedIn posting stays manual.

## Content types
- IG carousels reused as PDF document carousels (re-laid out at 1080x1350 or 1080x1080; rewrite the first slide and caption natively).
- Short text posts on brand-deal money / creator business topics, professional but in the brand voice.
- Company-news notes (what shipped), true claims only.
- Links help company pages (impressions +51% in the Metricool study), so a link to dealdock.io is allowed where it fits.

## Cadence
2-3 posts a week. Low priority: never delay IG or Threads work for LinkedIn.

## Main metric
Dwell time (PDF swipes), reposts, comments; then followers. Read `views` and `reach` from the weekly CSV export.

## Avoid
- Engagement pods, bait, automation (LinkedIn is acting on these in 2026), tagging people for reach.
- Prices, scam detection, unlive features, "coming soon", competitor names.
- Over 3,000 characters in a post: spec_check enforces it.
- A founder-profile voice: it is a company page.

## Workflow
1. Pick a finished IG piece or a news item. 2. `dealdock-repurpose` / `dealdock-script-writer` (LinkedIn mode, `linkedin-post-writer`, `linkedin-company-pages`): native rewrite, fact-checker + panel. 3. PDF via `dealdock-image-post` (`--pdf`). 4. `brand_lint.py` + `spec_check.py --platform linkedin`. 5. LinkedIn Review: Copy text + Mark posted. Person posts by hand.

## Per-platform engine (team rule 9 Dec 2026)
- Research recipe and series: `sources.md` here. The weekly research run writes `plan/radar/linkedin/YYYY-MM-DD.md`, and adds to `outliers.md` and `questions.md` here.
- Ideas are born for LinkedIn only, in `ideas-pool.md` here (also indexed in `plan/ideas-log.md`), scored with `strategy/idea-rubric.md` (ship at 9+/14). Every idea names its proof.
- Promo cap and value/promo rules: `strategy/idea-rubric.md`. The planner fills LinkedIn slots only from this pool.
