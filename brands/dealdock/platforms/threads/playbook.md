# Threads playbook (DealDock)

Source: architecture report (8 Dec 2026). Threads suits a faceless brand best: text and replies carry it. Handle: @dealdock.io (page on Threads, user id in `client.json`/telegram_config meta block).

## Role
Conversation and reach through replies. Buffer (128,000 posts): replying to comments correlates with about +42% engagement, the largest effect of any platform. Mosseri's reported advice: replies are worth about as much as posts. So the routine is reply-first.

## Content types
- Short opinions and questions (most posts): one idea, one line of tension, a question at the end.
- Short takes derived from the week's carousel or news (native rewrite, never a paste of the X or IG caption).
- Light build-log notes (what shipped / what we learned), true claims only.
- Image posts only when the image adds something (a data card).

## Cadence
1-2 posts a day. Plus 10-15 minutes of replies a day: reply to every comment on our posts, and add useful replies under relevant creator posts (drafted by Claude, sent by a person).

## Main metric
Replies per post and reply rate, then reach. Read `views` and `reach` (not impressions). Needs `threads_manage_insights` (founder to apply in Meta).

## Avoid
- Hashtag stacks (one topic tag at most), link in every post, engagement bait, AI-sounding lists.
- Auto-replies, auto-likes, auto-follows, bots. Claude drafts; a person sends replies.
- Prices, scam detection, unlive features, "coming soon", competitor names.
- 500 characters is the cap: spec_check enforces it.

## Workflow
1. Radar or an approved week slot gives the idea. 2. `dealdock-script-writer` (Threads mode, `threads-post` skill): native text, 3 hook options, fact-checker + panel on any claim. 3. `brand_lint.py` and `spec_check.py --platform threads` (500 chars). 4. Review card in Threads Review with Post now (API; only on the exact tap by the founder or Anshu P). 5. After posting: reply drafts for incoming comments go to Review; a person sends them.

## Per-platform engine (team rule 9 Dec 2026)
- Research recipe and series: `sources.md` here. The weekly research run writes `plan/radar/threads/YYYY-MM-DD.md`, and adds to `outliers.md` and `questions.md` here.
- Ideas are born for Threads only, in `ideas-pool.md` here (also indexed in `plan/ideas-log.md`), scored with `strategy/idea-rubric.md` (ship at 9+/14). Every idea names its proof.
- Promo cap and value/promo rules: `strategy/idea-rubric.md`. The planner fills Threads slots only from this pool.
