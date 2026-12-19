# X (x.com) platform guide

Brand-neutral. For founder or brand accounts posting in English to India and US audiences, usually on a free account.

**How to read the labels**
- [Official]: X's own repo, docs or posts, or a regulator.
- [Press]: news or trade press.
- [Vendor]: a tool company's blog or help docs. It may have a commercial angle.
- [Code]: my own reading of X's published code. It is an interpretation, so verify.
- "verify": only one source, or the sources disagree.
- Each label carries the date of the source.

---

## 1. The big picture (Nov 2026)

- The For You feed runs on a Grok-based transformer. X says it learns relevance from engagement history and has no hand-built content features ([Press, 2026-01-20](https://techcrunch.com/2026/01/20/x-open-sources-its-algorithm-while-facing-a-transparency-fine-and-grok-controversies/)).
- The ranking code is public and updated often. The last commit I saw was 2026-11-25 ([Official, 2026-11-25](https://github.com/xai-org/x-algorithm)).
- The ranker predicts what each viewer will do with each post, then adds those predictions up using weights. Positive actions add score. Negative actions subtract it ([Official, 2026-11-25](https://github.com/xai-org/x-algorithm)).
- Researchers say the code does not explain everything, and its published values may not be the live ones ([Press, 2026-01-20](https://techcrunch.com/2026/01/20/x-open-sources-its-algorithm-while-facing-a-transparency-fine-and-grok-controversies/)).

## 2. How For You ranking works

### 2.1 Where posts come from
| Source | What it is | Label |
|---|---|---|
| Thunder | Recent posts from accounts you follow | [Official, 2026-11-25](https://github.com/xai-org/x-algorithm) |
| Phoenix retrieval | Posts from accounts you don't follow, matched by embeddings | [Official, 2026-11-25](https://github.com/xai-org/x-algorithm) |
| SimClusters | Posts from interest clusters, added 2026-08-13 | [Official, 2026-08-13](https://github.com/xai-org/x-algorithm) |
| Popular posts | A shared list of popular recent posts | [Official, 2026-11-25](https://github.com/xai-org/x-algorithm) |

- Posts older than 48 hours are filtered out before scoring ([Official, 2026-11-25](https://github.com/xai-org/x-algorithm)). So For You reach is a 2-day window.
- Replies and reposts from accounts the viewer doesn't follow are filtered out of For You ([Official, 2026-11-25](https://github.com/xai-org/x-algorithm)). A reply mostly reaches people inside that conversation and your own followers.

### 2.2 Signals and their published weights
The weights multiply predicted probabilities, not raw counts. Don't compare them to like counts ([Official, 2026-08-14](https://github.com/xai-org/x-algorithm)). Values are the defaults in the public file ([Official, 2026-11-25](https://github.com/xai-org/x-algorithm/blob/main/home-mixer/params/param.rs)). X runs A/B tests on some of them, so live values can differ ([Official, 2026-07-24](https://github.com/xai-org/x-algorithm/blob/main/docs/BIDIRECTIONAL_BOOST_CHANGE.md)).

| Signal | Weight | What it means for us |
|---|---|---|
| Share via copy link | 20.0 | The highest positive weight. Posts people want to send outside X win. |
| Reply | 5.0 | Questions and takes that invite a reply matter a lot. |
| Quote | 5.0 | Same as a reply. |
| Share via DM | 5.0 | "Send this to a friend" content. |
| Follow author (from the post) | 4.0 | A post that makes strangers follow you is rewarded. |
| Share (general) | 2.118 | |
| Repost | 1.0 | Worth far less than a reply. |
| Like ("favorite") | 0.708 | The weakest common action. |
| Click dwell time | 0.385 | Time spent after opening the post. |
| Click | 0.274 | |
| Open link | 0.2 | Positive, not negative. See 2.5. |
| Dwell | 0.05 | Plus a separate dwell-time model (see below). |
| Photo expand | 0.05 | |
| Profile click | 0.0 | Currently zero. |
| Video quality view | 0.0 | Currently zero. |
| Not dwelled (scrolled past) | -0.02 | |
| Block author | -31.2 | |
| Not interested | -53.07 | |
| Mute author | -58.8 | |
| Report | -234.0 | One report outweighs many likes. |

Bookmarks: I found no bookmark weight in the public file. Bookmarks may still feed the model as history, but that is not documented ([Code, 2026-11-25](https://github.com/xai-org/x-algorithm/blob/main/home-mixer/params/param.rs)). verify.

**Dwell and read time (2026 change)**
- 2026-10-08: the ranker predicts time spent on each post more accurately ([Official, 2026-10-08](https://github.com/xai-org/x-algorithm)).
- 2026-10-13: retrieval is also trained to find posts people read to the end ([Official, 2026-10-13](https://github.com/xai-org/x-algorithm)).
- Musk announced both on 2026-10-20. X has not said how much they weigh against likes and reposts ([Press, 2026-10-21](https://www.ibtimes.co.uk/elon-musk-x-algorithm-reading-time-recommendations-1826986)).
- Practical meaning: posts worth reading in full get more reach, not just posts that get a quick like.

### 2.3 Adjustments after scoring
| Adjustment | Published default | Label |
|---|---|---|
| Out-of-network discount | Posts from accounts you don't follow get a factor of 0.75 | [Official, 2026-11-25](https://github.com/xai-org/x-algorithm/blob/main/vm-ranker/params.rs) |
| Author diversity | Each extra post from the same author in one feed is cut by a decay of 0.5, down to a floor of 0.25 | [Official, 2026-11-25](https://github.com/xai-org/x-algorithm/blob/main/vm-ranker/params.rs) |
| Mutual-follow reply boost | Original posts from mutuals get extra reply weight. Tested from 2026-07-10, set to 20, then cut to 15 on 2026-07-24 | [Official, 2026-07-24](https://github.com/xai-org/x-algorithm/blob/main/docs/BIDIRECTIONAL_BOOST_CHANGE.md) |
| New-author boost | Low-impression authors are lifted toward a target slot. Code shows holdout, control and treatment groups, so this is a **test** | [Official, 2026-11-25](https://github.com/xai-org/x-algorithm/blob/main/home-mixer/scorers/author_cold_start.rs) |
| Similarity spread | A reranker trades a little score so that neighbouring posts are less alike | [Official, 2026-11-25](https://github.com/xai-org/x-algorithm) |

What this means:
- Posting many times in a row gives fast diminishing returns per viewer session.
- Mutual follows are worth building. Your original posts get a reply boost with them.

### 2.4 Negative feedback
- Not interested, mute, block and report carry large negative weights (table above) ([Official, 2026-11-25](https://github.com/xai-org/x-algorithm/blob/main/home-mixer/params/param.rs)).
- Premium users can test a reply downvote with reasons such as "AI generated" and "spam". X says it trains reply ranking and spam detection. It is a **test** and Premium-only ([Press, 2026-03-19](https://socialmediatoday.com/news/x-formerly-twitter-adds-comment-downvotes-train-algorithm-tanking/815272/)).
- Premium users can snooze topics in For You ([Press, 2026-04-22](https://techcrunch.com/2026/04/22/hands-on-with-xs-new-ai-powered-custom-feeds/)).

### 2.5 Links
The evidence conflicts. Plan for lower engagement on link posts, but don't assume a hard penalty.
- X says links are not deboosted. Low reach comes from low engagement ([Press, 2025-10-20](https://www.niemanlab.org/2025/10/x-makes-overtures-to-journalists-with-new-feature-designed-to-improve-reach-for-links/)).
- On 2026-07-28 X's head of product told a user he no longer needs to put links in replies. Musk added that X hasn't penalised links "for over a year" ([Press, 2026-07-29](https://ppc.land/x-drops-year-old-link-penalty-musk-tells-zuckerberg-on-platform/)).
- The public code gives "open link" a small positive weight ([Official, 2026-11-25](https://github.com/xai-org/x-algorithm/blob/main/home-mixer/params/param.rs)). A "has URL" flag is passed into a debiasing step. How it is used is not documented ([Code, 2026-11-25](https://github.com/xai-org/x-algorithm/blob/main/home-mixer/models/content_features.rs)). verify.
- Nieman Lab looked at 200 posts each from 18 accounts. Link-heavy publishers sat in the low-engagement group. There was no formal statistical test ([Press, 2026-04-08](https://www.niemanlab.org/2026/04/do-links-hurt-news-publishers-on-twitter-our-analysis-suggests-yes/)).
- Buffer's data (Aug 2024 to Aug 2025) found link posts did worst of all formats. Median engagement on free accounts' link posts was 0% ([Vendor, 2025-10-02](https://buffer.com/resources/x-premium-review/)).
- X tested a link view on iOS that keeps the like and reply bar visible while the page is open ([Press, 2025-10-20](https://www.niemanlab.org/2025/10/x-makes-overtures-to-journalists-with-new-feature-designed-to-improve-reach-for-links/)). A grey bar between the post and the opened link was reported in testing in Aug 2026 ([Vendor, 2026-11](https://socialbee.com/blog/x-updates-news/)). verify.
- X's advice is to make the post stand on its own with a strong caption ([Press, 2025-10-20](https://www.niemanlab.org/2025/10/x-makes-overtures-to-journalists-with-new-feature-designed-to-improve-reach-for-links/)).

### 2.6 Premium and reach
- I found no explicit "Premium multiplier" for posts in the Nov 2026 ranking code. Verified status does appear as an input feature in the reply ranking model ([Code, 2026-11-25](https://github.com/xai-org/x-algorithm/blob/main/phoenix/crates/common/xai-recsys/src/reply.rs)). verify.
- Older "2x or 4x Premium boost" figures on vendor blogs come from earlier code. I could not match them to the current repo. Treat as outdated.
- Buffer found Premium accounts got about 10x the median reach per post of free accounts. This is a correlation, not proof that Premium causes it ([Vendor, 2025-10-02](https://buffer.com/resources/x-premium-review/)).
- Monetisation pays on impressions from Premium viewers (see 6), which gives X a reason to favour content Premium users see ([Press, 2026-08-09](https://www.digitaltrends.com/social-media/xs-creator-payouts-are-changing-and-original-content-is-the-new-currency/)).
- Premium-only features: long posts, Articles, full analytics, custom timelines, topic snooze, reply downvotes, live streaming, longer and 1080p video. Sources are in formats.md and specs.md.

## 3. Following feed
- Since late Nov 2025 the Following feed is ranked by Grok on predicted engagement and relevance, not by time ([Press, 2025-11-30](https://www.socialmediatoday.com/news/x-formerly-twitter-sorts-following-feed-algorithm-ai-grok/806617/)).
- Musk said users can still choose the chronological view ([Press, 2025-11-30](https://www.socialmediatoday.com/news/x-formerly-twitter-sorts-following-feed-algorithm-ai-grok/806617/)).
- The app opens on For You by default, even if you last used Following ([Press, 2025-11-30](https://www.socialmediatoday.com/news/x-formerly-twitter-sorts-following-feed-algorithm-ai-grok/806617/)).
- The repo has a separate ranked Following feed server ([Code, 2026-11-25](https://github.com/xai-org/x-algorithm)).
- Meaning for us: even followers won't see every post. The same signals apply.

## 4. Custom timelines (replaced Communities)
- **Communities were shut down.** X said less than 0.4% of users used them, yet they drove 80% of spam reports, scams and malware. The closure date moved from 2026-05-06 to 2026-05-30 ([Press, 2026-04-23](https://techcrunch.com/2026/04/23/x-is-shutting-down-communities-because-of-low-usage-and-lots-of-spam/)). I found no report confirming the final closure day. verify.
- Replacements:
  - XChat group chats with public join links that can be pinned. 500 members at launch, aiming for 1,000 ([Press, 2026-04-23](https://techcrunch.com/2026/04/23/x-is-shutting-down-communities-because-of-low-usage-and-lots-of-spam/)).
  - Custom timelines: 75+ topic feeds pinned to Home. Grok reads each post and labels its topic, without relying on keywords or hashtags. Premium-only, iOS first. Every feed's second slot is an ad ([Press, 2026-04-22](https://techcrunch.com/2026/04/22/hands-on-with-xs-new-ai-powered-custom-feeds/)).
- Meaning for us: be clearly about one topic per post, so Grok can label it and slot it into topic feeds.

## 5. Search
- Grok's topic labels drive custom timelines, not hashtags ([Press, 2026-04-22](https://techcrunch.com/2026/04/22/hands-on-with-xs-new-ai-powered-custom-feeds/)).
- Musk said in 2024 that the system no longer needs hashtags. The same report cites X Help as advising no more than two per post ([Press, 2024-12-17](https://www.fox5dc.com/news/hashtags-x-elon-musk-says-please-stop-using-them)).
- I found no confirmed 2026 change to native keyword search. Put plain keywords people would search in the post text.
- Carousel posts now appear in the Media tab of search ([Vendor, 2026-11](https://socialbee.com/blog/x-updates-news/)). verify.

## 6. What limits reach
| Cause | Effect | Label |
|---|---|---|
| Visibility filtering | Each post gets ALLOW, NOTICE, INTERSTITIAL or DROP per viewer, apart from ranking | [Official, 2026-11-25](https://github.com/xai-org/x-algorithm) |
| Spam caught at high recall | Can be dropped from recommendations while still visible to followers | [Official, 2026-11-25](https://github.com/xai-org/x-algorithm) |
| Muted keywords, blocks, mutes | Filtered before scoring | [Official, 2026-11-25](https://github.com/xai-org/x-algorithm) |
| Legal demands | Posts can be withheld or downranked in a country. Under the Hood now shows this and names the country | [Official, 2026-09-18](https://github.com/xai-org/x-algorithm), [Press, 2026-09-21](https://techcrunch.com/2026/09/21/x-will-now-tell-users-when-governments-have-forced-it-to-limit-their-posts/) |
| Suspected bot activity | X may ask for a selfie video or Face ID check | [Press, 2026-10-08](https://www.socialmediatoday.com/news/x-adds-liveness-check-to-counter-bots/832558/) |
| Engagement bait and reuploads | Not rewarded under the new creator payout scheme | [Press, 2026-08-09](https://www.digitaltrends.com/social-media/xs-creator-payouts-are-changing-and-original-content-is-the-new-currency/) |
| Unlabelled AI war footage (monetised creators) | 90-day payout suspension, then removal | [Press, 2026-03-03](https://www.engadget.com/social-media/x-to-require-ai-labels-on-armed-conflict-videos-from-paid-creators-citing-times-of-war-183631400.html) |

**Under the Hood** shows the labels on your account and posts that may have limited reach in the past month, as a page or JSON file ([Official, 2026-08-13](https://github.com/xai-org/x-algorithm)). You need at least 10 posts that month to download it ([Press, 2026-09-21](https://techcrunch.com/2026/09/21/x-will-now-tell-users-when-governments-have-forced-it-to-limit-their-posts/)). One roundup says it reached all users in Sept 2026 ([Vendor, 2026-11](https://socialbee.com/blog/x-updates-news/)). verify. Check it monthly.

## 7. Creator revenue (2026 change)
- Creator Revenue Sharing closed new sign-ups on 2026-08-07 and paid through 2026-09-07. Original Content Rewards started on 2026-09-08 ([Press, 2026-08-11](https://www.tubefilter.com/2026/08/11/x-monetization-original-content-rewards-program-creators/), [Press, 2026-08-09](https://www.digitaltrends.com/social-media/xs-creator-payouts-are-changing-and-original-content-is-the-new-currency/)).
- Reported entry bar: 500 verified followers, and 500,000 Home timeline impressions from verified users in 90 days ([Press, 2026-08-09](https://www.digitaltrends.com/social-media/xs-creator-payouts-are-changing-and-original-content-is-the-new-currency/)). Single source. verify on X's help page.
- Pay is based on "qualified impressions": unique views from Premium subscribers in the Home timeline, with at least half the post on screen ([Press, 2026-08-09](https://www.digitaltrends.com/social-media/xs-creator-payouts-are-changing-and-original-content-is-the-new-currency/)).
- Original means your own voice or a meaningful change. Reuploads don't qualify ([Press, 2026-08-11](https://www.tubefilter.com/2026/08/11/x-monetization-original-content-rewards-program-creators/)).
- Shared credit: "Post photo" reposts and video clips give impressions to both the sharer and the original creator ([Press, 2026-10-28](https://www.socialmediatoday.com/news/x-lets-users-share-credit-on-reposted-images/873100/), [Press, 2026-11-10](https://www.socialmediatoday.com/news/x-adds-video-clipping/874341/)).
- Video Kickstart Bonus is an invite-only **pilot**: 15 vertical, original videos under 3 minutes on 15 different days in about a month ([Press, 2026-11-01](https://www.socialmediatoday.com/news/x-launches-new-bonus-program-for-video-creators/873404/)).
- Region rules for the new scheme were not stated in any source I opened. verify for India.

## 8. AI-generated content and labels
| Rule | Scope | Status | Label |
|---|---|---|---|
| "Made with AI" toggle in the composer (flag icon) | Any post with AI-made or AI-edited media | Reported live on web from 2026-03-02. Another report the next day called it in development. | [Press, 2026-03-02](https://piunikaweb.com/2026/03/02/x-twitter-made-with-ai-paid-partnership-labels-live/), [Press, 2026-03-03](https://www.buzzincontent.com/news/x-introduces-made-with-ai-label-for-creator-posts-11171030). verify |
| AI armed-conflict videos must be disclosed | Monetised creators only | Live. Detected via Community Notes and AI metadata | [Press, 2026-03-03](https://www.engadget.com/social-media/x-to-require-ai-labels-on-armed-conflict-videos-from-paid-creators-citing-times-of-war-183631400.html) |
| Automatic AI detection with labels that explain how AI was used, and that creators can contest | Posts | **Test** | [Press, 2026-11-11](https://www.socialmediatoday.com/news/x-experiments-with-expanded-ai-transparency-labels/874461/) |
| India: AI content must carry a visible, embedded label; platforms must let users declare AI content; takedown within 3 hours of an order | All platforms in India | Rules notified 2026-02-10 | [Press, 2026-02-24](https://www.etvbharat.com/en/technology/x-develops-made-with-ai-label-feature-amid-indias-new-rules-on-ai-content-enn26022401692) |

House rule: turn the AI toggle on for any AI-generated or heavily AI-edited image, video or voice. It costs little and protects against the coming automatic labels.

## 9. Paid partnerships and disclosure
- X added a Paid Partnership label on 2026-03-02. Turn it on in the composer, or add it after posting. It shows under the post ([Press, 2026-03-02](https://techcrunch.com/2026/03/02/x-ads-paid-partnership-labels-for-creators-so-they-can-ditch-the-hashtags/)). Who can use it and where was not stated.
- **US:** the FTC says a platform tool alone may not be enough. Start the post with "Ad:" or "#ad". Don't hide it at the end, in replies or among hashtags ([Official, regulator, undated page](https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking)).
- **India:** ASCI lists approved tags: #Ad, #Sponsored, #Collaboration, #Partnership, #Employee, #Free gift. A disclosure in your bio doesn't count, and it must not be buried. Videos without text need a label on screen. Gifts and barter count ([Official, regulator, page 2026](https://www.ascionline.in/social/dos-dont/)).
- House rule: use the X label and also put "#ad" (US) or "#Ad"/"#Collaboration" (India) at the start of the post text.

## 10. India vs US
| Topic | India | US | Label |
|---|---|---|---|
| Takedowns | Government orders via the Sahyog portal. X's appeal was admitted on 2026-03-10, with a hearing on 2026-06-11. Outcome not found | No equivalent portal | [Press, 2026-03-10](https://www.livelaw.in/high-court/karnataka-high-court/karnataka-high-court-x-corp-challenges-it-act-framework-525827) |
| AI labelling | Required by IT Rules amendment (Feb 2026) | No federal rule found. Platform rules apply | [Press, 2026-02-24](https://www.etvbharat.com/en/technology/x-develops-made-with-ai-label-feature-amid-indias-new-rules-on-ai-content-enn26022401692) |
| Ad disclosure | ASCI tags | FTC guidance | see section 9 |
| Premium price | Cut in Jul 2025, e.g. Premium from Rs 900 to Rs 470 a month on mobile | $8 a month reported for Premium | [Press, 2025-07-23](https://www.digit.in/news/general/elon-musks-x-slashes-premium-basic-and-plus-subscription-prices-in-india-here-s-how-much-it-will-cost-now.html), [Press, 2026-01-07](https://ppc.land/x-opens-articles-to-all-premium-users-ending-exclusive-pricing-tier/) |
| New subscription bundles (with Grok and Cursor) | Not yet, rolls out by region | US first, from 2026-10-13 | [Press, 2026-10-13](https://www.socialmediatoday.com/news/x-launches-unified-subscription-packages/832924/) |
| Hindi text | Devanagari counts 1 per code point toward 280 (same as Latin) | n/a | [Official, twitter-text config](https://github.com/twitter/twitter-text/blob/master/config/v3.json) |

Prices change often. Check the app before buying.

## 11. What I could not open
help.x.com, business.x.com, blog.x.com and x.com posts all returned 403 to my tools. Anything that only lives there (Premium feature table, X Rules, synthetic media policy, current hashtag advice) is reported second-hand above and marked.

Last checked: 2026-11-26
