# Instagram playbook (DealDock, @dealdock.io)

Source: `research/reports/Autonomous content system architecture.md` (8 Dec 2026), `strategy/posting-playbook.md`, `account.md` here. This file adds to them; the older Reel-first volume rules in posting-playbook.md stay unless the team says otherwise.

## Role
Reach and saves. Reels bring new people (Buffer, 4M posts: Reels reach about 36% more than carousels). Carousels earn more saves and sends per person reached (about 109% more engagement per reached account). Faceless, brand-led, no character (27 Nov rule).

## Content types
- Reels (1-2 a week): news takes and craft, built with `dealdock-make-video`. Reels with trending audio are posted by hand.
- Carousels (2-3 a week): save-worthy guides, checklists, brand-deal money explainers, built with `dealdock-image-post`. Post now via API is allowed for carousels and single images.
- Single images / quote or data cards (0-1 a week): filler on a news day.
- Stories: manual, no Post now.

## Cadence
4-5 posts a week: 1-2 Reels + 2-3 carousels (+ 1 single image if news). Windows: A 19:30-21:00 IST, B 06:00-07:30 IST (see posting-playbook.md). Never two posts in a row with the same pillar or format. Max about 1 in 12 on DM / inbox topics.

## Main metric
Sends per reach and saves per reach (carousels); watch time and sends per reach (Reels). Always read `views` and `reach`, never `impressions` (Meta dropped it).

## Avoid
- Prices, scam detection, invoices, payment reminders, nudges (not live), "coming soon", real logos of unshipped channels.
- Photoreal AI images without the AI info label.
- Trending commercial music, rage-bait, AI people, the character, DealDock wordmark inside ImageGen art.
- Copying another platform's version. Reuse an idea, rewrite natively.
- Orange brand colour on non-product posts; yellow accent ever.

## Workflow (steps are added to, never removed)
Carousel / image:
1. Radar topic -> idea row in `plan/ideas-log.md` (product post: read the PRD first).
2. Copy: benchmark scout, 3 cover hooks, slide copy, caption. fact-checker + audience panel; anti-ai-slop and viral-human-playbook.
3. Covers first: `style_select.py` picks 5-6 styles, slide 1 only in each, big numbers, `post_review.py covers <piece>`. Stop until a number is tapped.
4. Build the full carousel in the picked style and hook; render; text check; `sheet.png`.
5. Code checks: `brand_lint.py`, `ocr_check.py`, `spec_check.py --platform instagram` (1080x1350 or 1080x1080, up to 20 slides). Any FAIL = fix.
6. Deliver to `2 Ready to Post/Instagram/<piece>/`, `post_review.py piece <piece>`, publish pack (caption, alt text per slide, first comment, AI info label if photoreal AI). Team taps Post now.

Reel:
1. Topic. 2. Script with 3 hooks + voice-over block + picture plan; fact-checker + panel. 3. Voice MP3 in `0 Record Voice`. 4. Style / Motion 1-3 / Mix 1-4 picks, stop until picked. 5. Storyboard, build in motion-studio, `sound_check.py` (any FAIL = fix), Review. Posted by hand.

## After posting
Reply to every comment in the first hour. `insights_pull.py` fills `metrics.csv` (views, reach, saves, shares, likes, comments). Weekly `dna_weights.py` updates tag weights.

## Per-platform engine (team rule 9 Dec 2026)
- Research recipe and series: `sources.md` here. The weekly research run writes `plan/radar/instagram/YYYY-MM-DD.md`, and adds to `outliers.md` and `questions.md` here.
- Ideas are born for Instagram only, in `ideas-pool.md` here (also indexed in `plan/ideas-log.md`), scored with `strategy/idea-rubric.md` (ship at 9+/14). Every idea names its proof.
- Promo cap and value/promo rules: `strategy/idea-rubric.md`. The planner fills Instagram slots only from this pool.
