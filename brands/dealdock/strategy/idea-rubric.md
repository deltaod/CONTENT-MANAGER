# Idea rubric and promo caps (all platforms) - team rule 9 Dec 2026

Source: `plan/2026-12-09_per-platform-content-engine.md` (approved by itsinfinity_1, 9 Dec). Each platform's playbook adds its own platform-fit line. Newest dated rule wins.

## Score every idea 0-2 on each line (max 14). Ship at 9+, and no zero on lines 1-3.
1. **Creator-money relevance**: would someone who earns (or wants to earn) from brand deals care? A casual scroller liking it = 0.
2. **Platform fit**: built for this platform's audience and its signal (IG: sends + saves; Threads: replies; X: replies, reposts, quotes; LinkedIn: dwell + comments). A rewrite of another platform's idea without a new angle = 0.
3. **Send / save test**: name who would DM it or save it, and write that sentence ("send this to your friend who signs deals in DMs").
4. **Proof**: cites at least one of: an outlier post (2-3x its account's normal), a real audience question (questions.md), or an opened source. None = 0.
5. **Novelty**: not in `plan/ideas-log.md`, not a DNA near-repeat, not on the rejected list; few people say it yet.
6. **Original angle and human voice**: passes `anti-ai-slop.md` and `viral-human-playbook.md`; a specific detail, not a summary.
7. **Claims-safe**: no prices, no scam detection, invoices, payment reminders, nudges, "coming soon"; product posts read the PRD.

Write the score as `score 11/14 (rel 2, fit 2, send 2, proof 1, new 2, voice 1, safe 1)` on the idea.

## Value vs promo (DealDock-about-the-app posts)
| Platform | Promo cap | Notes |
|---|---|---|
| Instagram | 1 per week (about 1 in 5) | At least 3 value posts before it; never 2 promos within 7 days. Problem carousel, product as the fix. Orange allowed. |
| Threads | about 1 in 10 | Soft ask ("comment PILOT"), no link. |
| X | about 1 in 7 | Build-log posts count as promo. Link only in a reply. |
| LinkedIn | about 1 in 5 | Company news / pilot learnings count as promo. |

Promo ideas are tagged `promo` in the pool and slots get `pillar=DealDock`. `plan_week.py check` enforces the caps.

## Proof sources (where ideas come from)
- **Outliers**: posts that did 2-3x their account's normal, logged in `platforms/<p>/outliers.md`. Make 3 original ideas from a pattern, never copy lines.
- **Questions**: real questions creators ask, in `platforms/<p>/questions.md` (3+ mentions in a week = a topic).
- **News**: the platform radar, `plan/radar/<p>/`.
- **Our own winners**: a post of ours beating its platform median 2x spawns 3 variant ideas.
Young accounts: outliers and weights are inspiration and tiebreakers only for the first 10-15 posts per platform.
