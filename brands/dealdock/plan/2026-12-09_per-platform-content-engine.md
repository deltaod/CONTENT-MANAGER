# Per-platform content engine (proposal, 9 Dec 2026)

Asked by itsinfinity_1: separate research, ideas and planning per platform; mostly value content, promo about 1/week on Instagram. Research by 3 Sonnet agents on 9 Dec (sources below). Status: PROPOSAL, waiting for team approval.

## Problem with today's setup
- One trend-scout, one idea bank, one planner for all platforms: ideas start platform-blind and get rewritten later.
- Planner reads platform playbooks that are thin or missing; promo has no hard slot rule; no audience-question mining; no outlier (proven-pattern) input.

## Key findings
- Instagram: carousels lead engagement and saves (Buffer 45M posts: 6.9% vs Reels 3.3%; Metricool 2026: ~9x saves vs single images). Sends per reach is the top signal for reaching non-followers (Mosseri, Nov 2026). Originality rules since 30 Apr 2026 also cover carousels. Trial Reels need 1,000+ followers.
- Threads: Meta Dec 2026 post: ranking predicts like, reply, save, share, follow, dwell; replies travel as standalone posts; topic tags help; small specific audiences can spread. India ~32% of downloads. Audience matches Priya, Jake, Kayla.
- X: open-sourced ranking (Jan 2026) predicts replies, shares, quotes, follows; per-author throttle per refresh; links safest in a reply. Audience: talent managers, brand people, founders (Marcus, Dan, Sneha).
- LinkedIn: dwell + comment depth, document carousels strong, links hurt; company pages reach far less than personal profiles. LinkedIn launched a Creator Marketplace (Jun 2026): brand/agency side is active. Treat LinkedIn as credibility and partnerships.
- Ratios (80/20, 4-1-1) are rules of thumb, not tested; we set our own and measure.

## Promo rules (proposed)
- Instagram: 1 DealDock post per week (about 1 in 5). At least 3 value posts before it. Planner refuses a second promo in 7 days. Format: problem carousel, product as the fix, "(product: read PRD)", orange allowed.
- Threads: about 1 in 10, soft ask ("comment PILOT"), no links.
- X: about 1 in 7; build-log posts count as promo.
- LinkedIn: about 1 in 5.

## Content series per platform
Instagram (carousel-first, Reels for fast news):
1. Clause of the week (contract terms in plain words, "not legal advice")
2. Reply scripts: "Brand said X, say Y"
3. Pitch / DM teardown (anonymised)
4. Brand-deal news in 48 h (Reel)
5. Deal timeline checklist (brief to payment)
6. Usage-rights explainer
7. Myth busts with a source per slide
8. Weekly DealDock problem-to-fix post (promo slot)

Threads (conversation): creator-pain one-liner + question; hot take with a reason; news in two lines; either/or polls; weekly "Reply Hour"; short checklists.

X (brand "we" voice, news-first, reply-heavy): news + the one fact that matters; weekly 4-7 post thread; myth vs fact; data card; build log (promo cap); "questions creators asked" roundup.

LinkedIn (brand / agency side): PDF clause or usage-rights carousels; sourced data posts; brand-side guides ("brief and pay creators faster"); industry news with a "so what"; one-question text posts.

## Architecture
Per platform P (instagram, threads, x, linkedin):
- `platforms/P/playbook.md` (filled): audience, series, cadence, main metric, promo cap, rubric.
- `platforms/P/sources.md`: watch list, search terms, communities.
- `platforms/P/ideas-pool.md`: that platform's own ideas, scored. `ideas-log.md` stays the cross-platform index (no repeats).
- `plan/radar/P/<date>.md`: that platform's research.
- Questions bank `platforms/P/questions.md`: real audience questions (comments, Reddit, Threads/X replies).

Agents (Sonnet, max 3 at once):
- Platform researcher (trend-scout run per platform, with that platform's recipe): news, outliers (posts 2-3x the account's normal), audience questions.
- Idea bank run per platform: reads only P's radar, questions, playbook; writes P's pool; every idea cites its proof (outlier, question or source) and scores on P's rubric.
- Planner: fills each platform's slots only from that platform's pool, applies promo caps and series rotation.
- Cross-posting only when an idea is flagged `cross_ok`, then `dealdock-repurpose` rewrites it natively as a new row in the other pool.

Idea rubric (0-2 each, ship at 9+ of 14, no zero on the first three): creator-money relevance; send test (who would DM it); save value; novelty; evidence; original angle; claims-safe and platform fit.

## Weekly rhythm (keeps Friday planning)
- Wed 10:00: per-platform research (IG + Threads first, then X + LinkedIn) -> Research topic
- Thu 10:00: per-platform ideas, 5 per platform, scored -> Planner, vote with buttons
- Fri 10:00: next week's plan, one card per platform -> Approve / Swap / Skip / Make now
- Sun 17:00 nudge, Sun 18:00 report: per-platform numbers feed per-platform weights

## Feedback
- `dna_weights.py` per platform. Our post beating its platform median 2x+ spawns 3 variant ideas in that pool.
- Young account (3 followers): weights are tiebreakers only for the first 10-15 posts per platform.

## Open questions for the team
- X: keep brand "we" account for a 4-week test, or founder account? (Research leans founder; current rule is faceless.)
- LinkedIn: company page only, or founders reshare / founder profile test?

## Sources
buffer.com/resources/data-best-content-format-social-media ; metricool.com/press-release-instagram-study-2026 ; socialinsider.io/instagram-benchmarks ; uppbeat.io (Mosseri, sends) ; petapixel.com 2026/04/30 originality ; creators.instagram.com trial reels ; about.fb.com/news/2026/12/how-to-make-your-posts-go-further-on-threads ; github.com/xai-org/x-algorithm ; typefully.com/blog/x-algorithm-open-source ; tubefilter.com 2026/06/12 LinkedIn Creator Marketplace ; socialpilot.co/blog/linkedin-algorithm ; postiz.com company page vs profile ; metricool.com/promotional-content ; buffer.com/resources/content-ideas
