# X metrics

Labels follow PLATFORM.md. X's own analytics help pages were blocked to my tools, so this file leans on vendor guides. Check in the app before trusting any single line.

## Where analytics live
- Desktop: Premium in the left menu, then Analytics. App: profile photo, then Premium, then Analytics. The old analytics address now redirects to x.com/i/account_analytics ([Vendor, 2026](https://fedica.com/blog/how-to-find-use-x-twitter-analytics-guide/)).
- Also reached via Creator Studio, then Analytics ([Vendor, 2026-02-25](https://brand24.com/blog/twitter-analytics/)).
- **Premium needed:** account-level analytics need Premium. Free accounts see basic per-post numbers only ([Vendor, 2026-02-25](https://brand24.com/blog/twitter-analytics/), [Vendor, 2026](https://fedica.com/blog/how-to-find-use-x-twitter-analytics-guide/)). One vendor page says both "free" and "Premium only", so it contradicts itself ([Vendor, 2026-01-21](https://metricool.com/analytics-twitter/)). verify which tier you need under the new Oct 2026 plans.
- A "Verified" filter was added to X Analytics in Jun 2026 ([Vendor, 2026-11](https://socialbee.com/blog/x-updates-news/)). verify.

## What each metric means
| Metric | Definition | Free? | Label |
|---|---|---|---|
| Impressions | Times the post was shown in a feed or search | Per post, yes | [Vendor, 2026-02-25](https://brand24.com/blog/twitter-analytics/) |
| Engagements | Likes, replies, reposts, shares and clicks, including profile clicks | Per post, yes | [Vendor, 2026](https://fedica.com/blog/how-to-find-use-x-twitter-analytics-guide/) |
| Engagement rate | Engagements divided by impressions | Premium dashboard | [Vendor, 2026-02-25](https://brand24.com/blog/twitter-analytics/) |
| Bookmarks | Saves. Shown on the post. Not covered in the analytics guides I opened | Visible on post | verify |
| Profile visits | Visits to your profile from the post or account | Premium dashboard | [Vendor, 2026-02-25](https://brand24.com/blog/twitter-analytics/) |
| Link clicks | Clicks on links in your posts | Premium dashboard | [Vendor, 2026-02-25](https://brand24.com/blog/twitter-analytics/) |
| Follows | New follows, per post and daily/monthly | Premium dashboard | [Vendor, 2026-02-25](https://brand24.com/blog/twitter-analytics/) |
| Verified followers | A count, not a list | Premium dashboard | [Vendor, 2026](https://fedica.com/blog/how-to-find-use-x-twitter-analytics-guide/) |
| Video | Views, minutes viewed, retention | Premium dashboard | [Vendor, 2026-02-25](https://brand24.com/blog/twitter-analytics/) |

## Export
- One vendor says X removed the native analytics download ([Vendor, 2026](https://fedica.com/blog/export-twitter-analytics/)). I found no X page confirming either way. verify in the dashboard.
- Fallback: screenshot the dashboard weekly, and log per-post numbers by hand into the brand's tracking sheet. Third-party tools can export, but they need account access. Check their terms first.

## Benchmarks (use with care)
- Buffer (18.8M posts, Aug 2024 to Aug 2025, medians): free accounts under 100 impressions per post, Premium about 600, Premium+ over 1,550 ([Vendor, 2025-10-02](https://buffer.com/resources/x-premium-review/)).
- Same data: the median engagement rate for free accounts fell to 0% by Mar 2025, so at least half of free accounts got no likes, replies or reposts. Premium was about 0.4% ([Vendor, 2025-10-02](https://buffer.com/resources/x-premium-review/)).
- Median engagement by format: text 3.56%, images 3.40%, video 2.96%, links 2.25% ([Vendor, 2026-02-24](https://buffer.com/library/twitter-timeline-algorithm/)). Buffer doesn't say how this differs from its own 0.4% medians. verify before quoting.
- So: judge against your own last 30 days, not public benchmarks.

## How to judge each format
The ranking weights favour replies, quotes and shares over likes ([Official, 2026-11-25](https://github.com/xai-org/x-algorithm/blob/main/home-mixer/params/param.rs)). Measure what the ranker values.

| Format | Main metric | Second metric | Red flag |
|---|---|---|---|
| Single post | Replies per 1,000 impressions | Bookmarks, quotes | Impressions under your 30-day median for 3 posts in a row |
| Thread | Impressions on post 1 | Bookmarks, and how far down readers go (compare impressions on the last part vs post 1) | Last part has a tiny share of post 1's impressions |
| Long post / Article | Bookmarks and replies | Follows from the post | High impressions, near-zero engagement (hook overpromised) |
| Image / carousel | Engagement rate | Detail expands, bookmarks | Likes only, no replies |
| Video | Watch time / retention | Clips made by others, follows | Views high, retention very low in the first seconds |
| Poll | Votes plus replies | Profile visits | Votes but no replies |
| Quote post | Replies and quotes | Profile visits | Mostly negative replies |
| Replies (to others) | Profile visits and follows that day | Likes on the reply | Downvotes or hides (Premium test) |
| Link post | Link clicks | Engagement rate vs your non-link posts | Clicks near zero. Move link to reply and compare |

## Weekly review routine (house guidance)
1. Pull the last 7 days. Note impressions, engagements, profile visits, follows.
2. Sort posts by replies per 1,000 impressions. That is the best proxy for the top weight.
3. Tag each post with format, topic and hook type. Look for 2 patterns that won.
4. Check Under the Hood monthly for reach labels on the account ([Official, 2026-08-13](https://github.com/xai-org/x-algorithm)).
5. Write 3 lines: do more of, do less of, test next week.

Last checked: 2026-11-26
