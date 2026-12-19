# DealDock · Instagram + Threads · week ending 2026-12-13 (W50, 7-13 Dec)

Verdict: too early to call any pattern. Instagram has 1 post in the period and Threads has 1. Both are under the 5-post minimum, so this report gives raw numbers only.

Source: Instagram API pull of 2026-12-13 18:01 (`analytics/raw/2026-12-13_instagram_api_profile-and-insights.json`) and the Threads rows in `analytics/metrics.csv`. The drop folder `3 Drop Insights Here` was empty, so there was nothing to map or move. X and LinkedIn: no drops, not covered. Never "impressions": the API returns reach, saves and shares only. It returns no `views` figure for Instagram posts.

## This week's numbers

### Instagram (account: 5 followers, 5 posts, read 13 Dec)
| Posted | Piece | Format | Reach | Likes | Comments | Saves | Shares |
|---|---|---|---|---|---|---|---|
| 7 Dec | Babe Ruth / Christy Walsh deal-tracking Reel (product CTA: "30 days free, link in bio") | Reel | 20 | 3 | 0 | 0 | 0 |

Saves per reach 0/20 and shares per reach 0/20. Profile visits, follows and link taps for this post are not in the API pull.

### Threads
| Posted | Piece | Views | Likes | Replies/comments | Shares |
|---|---|---|---|---|---|
| 8 Dec | late-brand-payments-docky (text) | 10 | 0 | 0 | 0 |

Reach is not recorded for Threads. The only earlier Threads row (27 Nov, story-edit-15-min-v3) has 5 views and 0 engagement. It is outside this week.

## Top / bottom
There is only one post per platform, so there is no ranking. Context from all five Instagram posts (API, lifetime reach, so the older posts have had longer to collect it):

| Posted | Post | Reach | Likes | Saves | Shares |
|---|---|---|---|---|---|
| 26 Nov | Blame the hook, not the algorithm (Reel) | 113 | 10 | 2 | 0 |
| 23 Nov | Brand deal reply, 3 questions (Reel) | 96 | 12 | 5 | 1 |
| 28 Nov | Trial Reels test (Reel) | 54 | 3 | 0 | 0 |
| 7 Dec | Babe Ruth deal tracking (Reel) | 20 | 3 | 0 | 0 |
| 30 Nov | Manager/salesperson/accountant (image) | 7 | 3 | 0 | 0 |

- Best by reach and saves: 23 Nov brand-deal-reply Reel (5 saves, 1 share, 5.2% saves per reach). It is the only post with a share.
- Worst this week: the 7 Dec Reel. Its reach of 20 is the lowest of the four Reels, and it is the only post of the five that goes straight to a product pitch in the caption. That is one post, so it is an early signal and not a cause.

## Patterns
None can be called (n is under 3 for every tag).
- Early signal: the three useful, tip-style Reels (23 Nov, 26 Nov, 28 Nov) reached 54 to 113. The Reel with a story-then-product caption reached 20. The two promo-led feed posts (30 Nov image, 7 Dec Reel) reached 7 and 20.
- Early signal: no post except the 23 Nov Reel has a share. Save rate is above zero only on the two earliest Reels.
- Reach is falling across posts (113, 96, 54, 20). The account is at 5 followers, so there is almost no follower base to seed a new post. This is a trend over 4 Reels of different topics and ages, so treat it as a warning and not a diagnosis.

## DNA and weights
`brands/dealdock/plan/dna-weights.json` does not exist. `dna_weights.py` was not run because the shell was blocked in this session. No weights are cited. All DNA tags have n under 3, so they would be early signal anyway.

## Experiments
- E1, E2, E3: still `planned` with no results recorded. E3 (12 Dec AI-label Reel) is not in the 13 Dec API pull, so it has not been posted. Its 24 h and 7 day windows have not run. No winner for any test.
- E4 (clean-caption export, 13 Dec): the owner has not published it, so the window has not started.

## Panel hit rate
0 of 0 scorable. Every panel-log row says "not posted yet". Nothing is filled in the Real winner columns. The 7 Dec Babe Ruth Reel and the 8 Dec Threads post have no panel row.

## Funnel (account level)
5 followers, up from 3 on 26 Nov. Last readable web figure: 19 profile visits and 1 bio link tap over 30 days (26 Nov). No newer profile visit, follow or link tap numbers are available.

## Do more (max 3)
- Keep tip-style, saveable Reels: the 23 Nov Reel got 5 saves from 96 reach. The 7 Dec story Reel got 0 from 20.
- Put a send line in the CTA ("send this to the friend who..."). Only 1 of 5 posts has any share, and the 23 Nov Reel was the one that had a send prompt in its caption.
- Put in the first comment or caption a reason to follow. The account has gained 2 followers in 17 days.

## Do less (max 3)
- Product-pitch-first captions on cold reach. The 7 Dec Reel ends with "Try DealDock today" and got 20 reach and 0 saves. The 30 Nov image got 7 reach.
- Image-only feed posts. The 30 Nov image reached 7, the lowest of the five posts.
- Reading engagement as a trend on single posts. Wait until each platform has 5 posts in a period.

## Test next (each a clear A/B)
- Instagram: same Reel, a tip caption ending in a send prompt versus a product-CTA caption. Metric: shares per reach at 7 days.
- Threads: one question-led post versus one statement-led post on the same topic. Metric: views and replies at 48 h. Threads has 2 posts total, so this is the first real data.
- Instagram: tip Reel posted around 14:00 UTC (the 26 Nov slot, best reach so far) versus a 07:00 UTC slot. Metric: reach at 24 h. This is a hypothesis only. n is 1 for each slot.

## Suggested playbook change
None. There is no evidence of 3 or more posts.

## Data gaps
- Instagram `views`, profile visits, follows, link taps, skip rate and average watch time per post. The API pull gives reach, saves and shares only. Drop Insights screenshots for the 7 Dec Reel.
- `metrics.csv` holds only 2 of 5 Instagram posts (23 Nov, 26 Nov). The 28 Nov, 30 Nov and 7 Dec posts are missing from it. Its reach figures also differ from the API (23 Nov: 123 vs 96; 26 Nov: 104 vs 113), because they were read at different times from web Insights. Do not mix them in one trend.
- The two Threads rows repeat the same link five times in the notes field. Clean it up.
- No Threads reach, no replies breakdown, no Threads follower count.
- `dna-weights.json` was not generated. The three daily API pulls (10, 12, 13 Dec) are the same size (11068 bytes). I did not diff them, but they may hold no new data.
- The 7 Dec Reel, 8 Dec Threads post and the 30 Nov image have no row in `content-dna.csv` or `ideas-log.md` that I checked. No join was done.
