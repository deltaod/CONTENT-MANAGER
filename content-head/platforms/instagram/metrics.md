# Instagram metrics: what they mean and how to judge each format

Labels as in `PLATFORM.md`. Definitions come mainly from Meta's Instagram API reference, which mirrors in-app Insights. ([Official], https://developers.facebook.com/docs/instagram-platform/reference/instagram-media/insights)

## Background changes to know
- **Views** became the primary metric across Reels, Live, photos, carousels and Stories; Reels "Plays" was renamed Views; repeat views count. ([Press], 2024-08-07, https://socialmediatoday.com/news/instagram-updates-metrics-to-focus-creators-on-views/723645/). Meta's API docs confirm `impressions` is deprecated for media created after 2024-07-02. ([Official], API ref)
- **Skip rate** replaced View rate for Reels, plus a per-Reel **Retention** chart ("the flatter the line, the more engaged"). ([Press], 2025-08-24, https://www.socialmediatoday.com/news/instagram-adds-retention-insights-reels/758464/)
- API added Reels skip rate, repost counts, and cross-posted Facebook views. ([Official], 2025-12-03, https://developers.facebook.com/blog/post/2025/12/03/instragram-api-updates/)

## Metric dictionary

| Metric | Meaning | Formats | Source |
|---|---|---|---|
| Views | Times the media was played or shown, incl. repeats | Feed, Reels, Stories | [Official] API ref |
| Reach (accounts reached) | Unique accounts that saw it at least once (estimated). In app, split followers vs non-followers. | Feed, Reels, Stories | [Official] API ref; [Vendor], 2025-01-28, https://sproutsocial.com/insights/instagram-reels-analytics/ |
| Skip rate | % of initial views where the viewer skipped within the first 3 s | Reels only | [Official] API ref; [Official] dev blog 2025-12-03 |
| 3-second hold | Not a separate metric now. Use **100% minus skip rate**. (Old "view rate" was the share who watched past 3 s.) | Reels | derived from [Press], 2025-08-24 |
| Average watch time | Average time spent playing the Reel. Sources disagree on whether replays count, so compare only Reel vs Reel. | Reels | [Official] API ref; [Vendor] Sprout (says replays excluded) |
| Watch time (total) | Total play time incl. replays | Reels | [Official] API ref |
| Retention chart | Where viewers drop off during the Reel | Reels | [Press], 2025-08-24 |
| Shares / sends | Times the media was shared (incl. DM sends) | Feed, Reels, Stories | [Official] API ref |
| Reposts | Reposts minus deleted reposts | Feed, Reels, Stories | [Official] API ref |
| Saves | Times saved | Feed, Reels | [Official] API ref |
| Likes, comments | Counts | Feed, Reels | [Official] API ref |
| Total interactions | Likes + saves + comments + shares, minus undos | Feed, Reels, Stories | [Official] API ref |
| Follows | Accounts that followed from this post/story | Feed, Stories (API); Reels show follows in app | [Official] API ref; [Vendor] Sprout |
| Profile visits / profile activity | Visits to profile and actions after (e.g. link taps, calls) | Feed, Stories (API) | [Official] API ref |
| Story navigation, replies | Taps forward/back/exit; replies | Stories | [Official] API ref |

### Ratios to calculate (Insights does not show them directly)
Mosseri suggests tracking **average watch time, likes per reach, sends per reach**. ([Press], 2025-01-22, https://www.socialmediatoday.com/news/instagram-shares-algorithm-insights-2025/738034/) verify.

| Ratio | Formula |
|---|---|
| Sends per reach | shares / reach |
| Likes per reach | likes / reach |
| Saves per reach | saves / reach |
| Follows per reach | follows / reach |
| Non-follower share | non-follower reach / reach |
| Hold rate | 1 - skip rate |
| Completion proxy | average watch time / Reel length |

## Judge each format by

| Format | Primary | Secondary | Ignore-ish |
|---|---|---|---|
| Reel | Skip rate (lower is better), sends per reach, average watch time vs length | Non-follower reach, follows per reach, retention dips | Raw likes |
| Trial Reel | Same as Reel, compared with your previous trials | Whether it auto-shared (views in first 72 h) | Follower response (they did not see it) |
| Carousel | Saves per reach, sends per reach | Non-follower reach, profile visits | Views (repeat swipes inflate) |
| Single image | Sends per reach (memes), likes per reach (followers) | Comments | Views |
| Stories | Reach vs follower count, completion (last frame reach / first frame reach), replies, link taps | Sticker taps | Views |
| Live | Peak concurrent viewers, comments, follows, conversions after | Replay views | Total views |
| Broadcast channel | Members, reactions, poll votes, replies | Click-throughs | n/a |
| Collab | Reach split by profile, follows from collaborator's audience | Sends per reach | n/a |

Primary/secondary choices are ours, built on Mosseri's three signals and Instagram's own predicted actions per surface (Explore: likes, saves, shares; Reels: reshares, full watches, likes). ([Official], 2023-05-31, https://about.instagram.com/blog/announcements/instagram-ranking-explained)

**When to read:** 24 h (early signal), 7 days (verdict), 28 days (long tail, saves/search).

## How to export

| Method | What you get | Notes | Source |
|---|---|---|---|
| In-app Insights / Professional dashboard | Per-post metrics, retention chart, account overview | Screenshot or copy manually. Vendor guides say in-app history covers roughly 90 days, verify. | [Vendor] guides via search, verify |
| Meta Business Suite (web) > Insights > Content > Export | CSV of post-level data you configured in the table | Needs a Business/Creator account linked to a Facebook Page. Steps from third-party guides, menus change, verify. | [Vendor] guides via search, verify |
| Creator Dashboard on the web | New Meta hub: composer, bulk upload, content library, "more insights", content protection | Launched on web Nov 2026; export options not stated. | [Press], 2026-11-18, https://www.socialmediatoday.com/news/meta-brings-its-updated-creator-dashboard-to-the-web/875143/ |
| Instagram Graph API | All metrics in the table above, per media | Business/Creator account; some fields "in development". Story replies return 0 for EU/Japan creators. | [Official] API ref |
| Third-party tools (Metricool, Sprout, Buffer, etc.) | Scheduled exports, history beyond 90 days | Pull through the same API. | (ours) |
| Edits app | Reel comparisons (up to 3), Audience insights, PDF export | Reported Aug 2026. | [Vendor], NapoleonCat roundup, https://napoleoncat.com/blog/instagram-new-features-and-updates/ verify |

**House routine (ours):** every Monday, export last 7 days to the team sheet: date, format, topic, length, reach, non-follower %, skip rate, avg watch time, shares, saves, follows, profile visits; compute the ratios above.

Last checked: 2026-11-26
