# X playbook (DealDock, @dealdock_io)

Source: architecture report (8 Dec 2026), `account.md` here. X posting stays manual (the API is pay-per-use and breaks "free only"; Claude prepares, a person posts).

## Role
Fast news takes and a build log in the brand voice ("we"). No evidence yet that a faceless brand account matches founder accounts; the voice question (brand "we" vs a founder-style account) is an open founder decision, so keep the brand voice until the 4-week test is decided.

## Content types
- News take within hours of the news (1-2 sentences + the one fact that matters, sourced).
- Checklists and short threads (one thread a week, 4-7 posts, each post stands alone).
- Build-log posts: what shipped, what we learned (true claims only).
- Quote / data cards (`card-twitter`) when a number carries the post.

## Cadence
1-3 posts a day (each post after the first in a day gets a decaying weight, and a new account gets a boost) + 1 thread a week. Reply drafts: a daily list for a person to send by hand (X thumbs-down on spam / AI replies since March 2026; replies from non-followed accounts are filtered from For You).

## Main metric
Replies, reposts and DM shares per view; follows. Read `views` and `reach` where X gives them (weekly CSV drop until an API).

## Avoid
- Automated replies, AI-reply farms, engagement pods, link in every post (links cost reach on X).
- Prices, scam detection, unlive features, "coming soon", competitor names.
- Over 280 characters per post (unless it is a thread with each part under 280): spec_check enforces it.
- Copy-pasting the Instagram caption.

## Workflow
1. Radar gives the news angle (post within 24-48 h or drop). 2. `dealdock-script-writer` (X mode, `thread-writer`, `x-growth`, `text-post-and-microblog`): native text, fact-checker + panel. 3. `brand_lint.py` + `spec_check.py --platform x`. 4. X Review: Copy text + Mark posted (asks for the link). 5. Person posts by hand; `metrics.csv` gets the numbers from the weekly CSV drop.

## Per-platform engine (team rule 9 Dec 2026)
- Research recipe and series: `sources.md` here. The weekly research run writes `plan/radar/x/YYYY-MM-DD.md`, and adds to `outliers.md` and `questions.md` here.
- Ideas are born for X only, in `ideas-pool.md` here (also indexed in `plan/ideas-log.md`), scored with `strategy/idea-rubric.md` (ship at 9+/14). Every idea names its proof.
- Promo cap and value/promo rules: `strategy/idea-rubric.md`. The planner fills X slots only from this pool.

## Human voice and growth on X (team rule 9 Dec 2026, from community research)
1. **Voice file first.** Before writing any X post, read `voice-x.md` here and match its rhythm and length. Monthly: promote our top 3 posts by replies per view into it.
2. **Source detail required.** Every X draft carries "Source detail: <reply / DM question / PRD / build log / labelled example>". No source detail = fails the check (anti-ai-slop Step B line 12).
3. **Smoothness pass.** Name the tidiest line and roughen it; never add "!" or jokes to fake a human tone.
4. **Reply-first for the first 90 days.** Daily 10 reply drafts aimed at `reply-targets.md`: accounts 2-20x our size, posts under 30 minutes old with fewer than 30 replies. Each reply adds a fact, counterexample or short story (2-4 sentences) and passes the paste test (if it fits under any post unchanged, rewrite). A person sends every reply. No auto-replies.
5. **Advanced search** is part of weekly research (`sources.md` step 1). While small, use `min_faves:20-50`.
6. **Series** (named, rotating, one angle key each in the ideas log): Clause of the week, "The reply we'd send to this brand email", News + the one fact, Weekly thread, Build log (promo cap 1 in 7).
7. **Niche lock for 90 days:** only creator brand-deal topics; the auditor flags off-niche ideas. Bio + pinned post must tell a visitor from a reply why to follow (see `account.md`).
8. **No engagement asks in posts** ("reply with…", "RT if…", "comment X below", "click the link"): X reportedly turned on a penalty for AI-labelled engagement asks on 4-5 Dec 2026 (thexalgorithmbook.com/updates, single source, verify). A real question at the end is fine; an instruction to engage is not.
9. **Reviews at day 30, 60 and 90** in the weekly report: which posts earned replies and shares per view; write more of those.
Sources: socialmediatoday.com (X reply downvotes, Mar 2026), typefully.com/blog/twitter-x-advanced-search, thesolocreators.com/learn/grow-on-x-by-replying-not-posting, indiehackers.com 0-1,000 followers roadmap (anecdotal), metricool.com/humanize-ai-content.
