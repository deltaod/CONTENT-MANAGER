# Content automation ideas from blogs (8 Dec 2026)

Method: web searches on 8 Dec 2026. Most sources are vendor and tutorial blogs, so numbers are unverified unless the source is Meta's own docs. Every idea respects DealDock's rules: free tools, humans tap to post, no auto-engagement bots, no auto-DM bots outside the official API.

Fit = fit for DealDock (high / med / low). Effort = S (under a day) / M (1-3 days) / L (a week+).

## Ideas

| # | Idea | Source (date) | What it is | Fit | Phase | Effort |
|---|---|---|---|---|---|---|
| 1 | Comment PILOT via official private replies | https://developers.facebook.com/documentation/instagram-platform/private-replies (Meta docs, undated page; no 2026 change found) | A comment with the keyword triggers one private reply DM through the Instagram Messaging API. Rules: reply within 7 days of the comment (Live: only during the broadcast); one private reply per comment; once the person answers, a 24-hour window opens for follow-ups; about 750 private-reply calls per hour per account (sources differ on account vs Page: check Meta's rate-limit page). Promotional content is allowed inside the 24 h window. Needs `instagram_manage_messages` / comments permission and app review. | High | 10 (replies) | M |
| 2 | Trial Reels as hook A/B test | https://later.com/blog/instagram-trial-reels-strategy-how-to-use/ (Later, Mar 2026); Meta launch https://about.fb.com/news/2024/12/trial-reels-try-content-non-followers-first-see-what-perfo/ (Dec 2024) | Post the same Reel with two different openings as Trial Reels (shown to non-followers only), compare after about 24 h, then post the winner to followers. Change one variable per test, space tests 24 h apart. Manual posting only (we post Reels by hand anyway). Scheduling trials in-app is claimed by Hotmart, unverified. | High | 9 (learning loop) | S |
| 3 | Sends per reach as the main score | https://influencermarketinghub.com/instagram-sends-per-reach-playbook/ ; https://buffer.com/resources/instagram-algorithms/ (2026) | Reported Jan 2026: Mosseri named watch time, sends per reach and likes per reach as top ranking signals. Sends count a little more for non-followers. The "3.5%+" benchmark is community consensus, not Instagram. Track `shares / reach` per post in `metrics.csv` and rank pieces on it. | High | 7 + 9 | S |
| 4 | One source, many native posts (skill chain) | https://www.mindstudio.ai/blog/content-repurposing-engine-claude-code ; https://dev.to/nextools/how-i-built-a-full-content-pipeline-with-claude-code-no-team-no-budget-5d7l (2026) | One source file goes to a brand-voice file plus one skill per platform, structured JSON out, human approval, then schedule. DealDock already has `dealdock-repurpose`. Gap to copy: structured JSON output per platform so the bot can build Review cards without parsing text, and a "source bundle" folder per piece. | High | 5 | M |
| 5 | Pipeline stages: Draft, Ready, Approved, Shipped | https://postiz.com/blog/steal-viral-content-claude-code-postiz-pipeline (May 2026) | Open-source pipeline with a review board of four columns. We already have Review + Mark posted. Idea to take: show the stage on every slot in the week plan and in `/roadmap`-style `/queue`. Postiz itself would post for us, so skip it (auto-schedule conflicts with "team posts"). | Med | 2 | S |
| 6 | Telegram approval patterns | https://community.n8n.io/t/checking-and-confirming-sending-a-response-via-telegram/133290 ; https://docs.novu.co/agents/channels/telegram (2025-26) | Put a unique request id (and content hash) in the button callback data; pause until a tap; a timeout counts as deny, never as approve; log approve / deny / timeout. Matches Phase 4 already; adds "timeout = deny" and a Reject-with-reason button. | High | 4 | S |
| 7 | Weekly plan via scheduled `claude -p` | https://www.planoly.com/blog/automate-weekly-social-workflow-claude-scheduled-tasks.md (2026) ; https://claudecodehq.com/playbooks/content-calendar | Monday cron runs the agent non-interactively and writes a structured calendar (date, platform, topic). Same as Phase 2 design. No source found for a Slack/Telegram slot-approval UI: our slot-button design is ahead of what blogs show. | Med | 2 / 6 | S |
| 8 | Evergreen recycling queue | https://socialbu.com/blog/social-media-post-recycling ; https://meetedgar.com/blog/evergreen-social-media-queue ; https://futuresocial.beehiiv.com/p/post-best-social-content | Rule of thumb: recycle only what is still true in 3 months. Review the top 50 posts yearly, re-use top performers, vary the wording so a repost is not identical. For DealDock: a `plan/evergreen.md` list of winning pieces with a "refresh by" date; the planner offers a native rewrite (new hook) for a slot when the week is thin. No tool reposts by itself. | Med | 2 + 9 | M |
| 9 | Instagram SEO: keywords in caption, alt text, bio | https://buffer.com/library/instagram-search/ ; https://blog.hootsuite.com/instagram-alt-text/ ; https://www.kontentino.com/q-and-a/instagram-search-seo/ (2026) | Instagram matches search text against username, bio, captions, hashtags, locations; public professional-account posts are indexed by Google since Jul 2025 (vendor claim). Write custom alt text (describe first, one keyword second, no stuffing). Mosseri July 2026 Q&A quote is second-hand. Add an alt text + keyword line check to the publish pack and `brand_lint`. | High | 0 / 8 | S |
| 10 | Threads keyword and topic-tag search for trend detection | https://developers.facebook.com/documentation/threads/keyword-search (Meta, updated Jan 2026); changelog 13 Feb 2026 query limit change | `GET /keyword_search` with TOP or RECENT, filter by media type and author, needs `threads_keyword_search` approval (already on the Phase 0 list). Without approval only your own posts return. Do not use Apify scrapers (unofficial). | Med | 0 / 3 radar | M |
| 11 | AI-content labelling | Not found in this search (search returned only SEO pages) | Gap. DealDock already has an AI-label step planned in Phase 0. Needs a separate check of Meta's current "AI info" rules before relying on anything. | Med | 0 | S |
| 12 | Newsletter from posts | No source found | Searches found no worked example. Own design: the Friday build-log note (open decision 2) assembled from the week's posted pieces by the repurpose skill. Parked until the founders pick an owner. | Low | 11 | M |
| 13 | UGC / customer-story capture | No source found in this pass | Not researched further. DealDock has no customers to quote yet; revisit after launch. | Low | 11 | M |
| 14 | Scheduling tools (Blotato, Postiz) | Same as #4 and #5 | Both post for you. Rejected: the team taps to post. Reference only. | Low | none | none |

## Notes and honesty
- No 2026-dated source was found for the private-reply rules; the Meta pages are undated. Re-check the page before building the "Comment PILOT" flow, and confirm app review scope.
- Ideas 12 and 13 had no usable sources in this pass. AI-labelling (11) was not answered by search.
- Meta's rule to keep: the bot only replies once per comment through the official endpoint, only to people who commented the keyword, never bulk or cold DMs. No third-party comment-DM tools that log in as the user.

## Comment PILOT: official-API checklist
1. Webhook subscription for Instagram comments on the account (needs app review).
2. On a comment with the keyword, send one private reply (comment id as recipient) within 7 days.
3. The reply carries the promised thing (link or short guide) and asks nothing else.
4. Follow-ups only after the person replies (24 h window).
5. Stay far below 750 calls an hour; log every send in `desk.db`.
6. Human control: the team enables or pauses each keyword per post from the Control topic.

## Claude-reflect: 5 ideas for our reflect job (README read 8 Dec; repo not cloned, MIT per README)
1. Nightly history scan feeds a queue; nothing is written until approved (matches our Apply / Reject card).
2. Give each candidate lesson a confidence score (0.60-0.95): regex hit plus model check, the higher wins; an explicit "remember:" marker scores highest.
3. Nightly dedupe report: flag near-duplicate lines in CLAUDE.md and pitfalls.md and propose a merged version as a diff.
4. Decay: lessons not hit for N weeks are surfaced for removal so files stay small.
5. Feed tool errors from the day's transcripts into the scan, since they reveal rules worth keeping; also a pattern digest of repeated tasks that could become skills (dry run).
