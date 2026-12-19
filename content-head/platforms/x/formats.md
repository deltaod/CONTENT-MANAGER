# X formats

How to use each format on X. Labels follow PLATFORM.md: [Official], [Press], [Vendor], [Code], "verify".

Hook patterns and "when not to use" lines are **house guidance**. They are built from the ranking signals in PLATFORM.md, not separate platform facts.

Signals to write for (from the public weights, [Official, 2026-11-25](https://github.com/xai-org/x-algorithm/blob/main/home-mixer/params/param.rs)):
- Replies and quotes (5.0) beat reposts (1.0) and likes (0.708).
- Copy-link shares (20.0) and DM shares (5.0) are the biggest wins.
- Read-through and time spent now count more ([Official, 2026-10-13](https://github.com/xai-org/x-algorithm)).
- Not interested, mute and report are heavy negatives. Never bait.

---

## Single post (text)
- **Good for:** a take, a lesson, a number, a question. This is the daily workhorse.
- **Evidence:** in Buffer's data, text had the best median engagement rate of any format, ahead of images, video and links ([Vendor, 2026-02-24](https://buffer.com/library/twitter-timeline-algorithm/)).
- **Length that works:** fits in 280 characters, so it shows in full with no "Show more". One idea per post.
- **Hook patterns:**
  - A specific, true number from your own data: "We answered [N] DMs last month. [X]% were the same question."
  - A clear opinion someone can disagree with.
  - "Most [audience] do X. Do Y instead."
  - End with an open question that has more than one answer.
- **Don't use when:** the idea needs steps or proof. Use a thread, long post or image instead.

## Thread
- **Good for:** step-by-step guides, lists, stories with clear parts.
- **Limits:** scheduling tools cap threads at 25 parts after the first post ([Vendor, undated](https://support.buffer.com/article/561-using-twitter-with-buffer), [Vendor, undated](https://posteverywhere.ai/docs/platforms/x-twitter)). X's own in-app cap was not found. verify.
- **How it ranks:** each reply in a thread is its own post. Replies from accounts the viewer doesn't follow are filtered out of For You ([Official, 2026-11-25](https://github.com/xai-org/x-algorithm)). So the **first post carries the reach**. The rest is read by people who open it.
- **Length that works:** 4 to 8 parts is our house default. Each part must stand alone.
- **Hook patterns:**
  - Post 1 states the payoff and the count: "[N] replies that turn a price question into a booked call:"
  - Post 1 works even if nobody opens the thread.
  - Last post: a short summary and one question. Put any link here, not in post 1.
- **Don't use when:** you have Premium and the content is one flowing argument. A long post keeps all the dwell time on one post. Typefully argued long posts beat threads for essay-style content ([Vendor, 2024-09-20](https://typefully.com/blog/schedule-long-posts-on-x-twitter)). That is old and has no data. verify.

## Long post (Premium only)
- **Who:** Premium accounts can post up to 25,000 characters. Free accounts stay at 280 ([Vendor, 2026-10-23](https://posteverywhere.ai/help/platforms/x-character-limits)). Buffer says this includes Basic ([Vendor, undated](https://support.buffer.com/article/561-using-twitter-with-buffer)). verify for Basic.
- **Display:** only the first 280 characters show in the timeline. Readers tap "Show more" ([Vendor, undated](https://support.buffer.com/article/561-using-twitter-with-buffer)).
- **Good for:** a framework, a case study, a teardown. Pairs well with the new read-time signals ([Official, 2026-10-13](https://github.com/xai-org/x-algorithm)).
- **Hook patterns:** the first 280 characters must work as a single post and end on a reason to tap "Show more".
- **Scheduling:** X's own scheduler does not handle long posts. Use a tool such as Typefully ([Vendor, 2024-09-20](https://typefully.com/blog/schedule-long-posts-on-x-twitter)). verify that this is still true.
- **Don't use when:** on a free account, or the point fits in 280.

## Article
- **Who:** opened to all Premium subscribers on 2026-01-07. Before that it was Premium+ and organisations only ([Press, 2026-01-07](https://ppc.land/x-opens-articles-to-all-premium-users-ending-exclusive-pricing-tier/)).
- **Features:** headings, lists, bold and italics, embedded images, video, GIFs, posts and links, plus an Articles tab on the profile. You can only write them on desktop, and to edit one you have to unpublish it first ([Press, 2026-01-07](https://ppc.land/x-opens-articles-to-all-premium-users-ending-exclusive-pricing-tier/)).
- **Cover image:** 2000 x 800 (5:2) recommended ([Vendor, undated](https://posteverywhere.ai/docs/platforms/x-twitter)). verify.
- **Distribution:** I found no official word on how Articles rank in For You. One creator claimed paywalled Articles are deboosted. That claim is unverified ([Press, 2026-01-07](https://ppc.land/x-opens-articles-to-all-premium-users-ending-exclusive-pricing-tier/)).
- **Good for:** reference guides, a full playbook, a blog post put on X.
- **Hook patterns:** a title that names the outcome. Then a promo post with the best point in plain text.
- **Don't use when:** you need reach from strangers. Readers must click to read, so use a long post or thread instead.

## Image post
- **Count:** up to 20 photos and videos per post since 2026-11-12, web first, mobile with app update ([Press, 2026-11-13](https://digitaltrends.com/social-media/x-now-lets-you-share-up-to-20-photos-and-videos-in-a-single-post), [Vendor, undated](https://support.buffer.com/article/561-using-twitter-with-buffer)). Some tools and API docs still say 4 ([Vendor, undated](https://www.ayrshare.com/docs/apis/post/social-networks/x-twitter)).
- **Display:** posts with 4+ images show as carousels on desktop ([Vendor, 2026-11](https://socialbee.com/blog/x-updates-news/)). verify.
- **Credit:** others can now re-share your photo with "Post photo". Both of you get the impressions ([Press, 2026-10-28](https://www.socialmediatoday.com/news/x-lets-users-share-credit-on-reposted-images/873100/)).
- **Good for:** screenshots, before/after, a chart, a one-slide framework, a carousel of steps.
- **Hook patterns:** a text line that makes the image a must-open: "Swipe to see the reply that got the booking."
- **Don't use when:** the image is decoration. Images don't add a ranking weight by themselves. Photo expand is only 0.05 ([Official, 2026-11-25](https://github.com/xai-org/x-algorithm/blob/main/home-mixer/params/param.rs)).

## Video
- **What X is pushing:** new caption styles, manual thumbnails, text overlays, and turning horizontal video vertical ([Press, 2026-11-22](https://www.socialmediatoday.com/news/x-adds-new-video-thumbnail-and-caption-options/875428/)). Grok can fix or translate captions in the composer ([Press, 2026-10-04](https://www.socialmediatoday.com/news/x-launches-updated-video-composer/832088/)).
- **Clipping:** anyone can clip a video of 2 minutes or more into a 5 to 60 second clip, with credit to you. You can't opt out except by deleting ([Press, 2026-11-10](https://www.socialmediatoday.com/news/x-adds-video-clipping/874341/)).
- **Bonus test:** Video Kickstart (invite-only) wants vertical, original videos under 3 minutes ([Press, 2026-11-01](https://www.socialmediatoday.com/news/x-launches-new-bonus-program-for-video-creators/873404/)).
- **Good for:** talking-head lessons, screen recordings, short demos. Our Reels can be posted natively.
- **Length that works:** under 3 minutes for vertical short video. Over 2 minutes if you want clips made from it.
- **Hook patterns:** the first line of text and the first second of video say the same promise. Burn in captions.
- **Don't use when:** the video has another app's watermark, or it is a straight reupload of someone else's clip. Reuploads don't earn under Original Content Rewards ([Press, 2026-08-11](https://www.tubefilter.com/2026/08/11/x-monetization-original-content-rewards-program-creators/)).

## Poll
- **Limits:** 2 to 4 options, 25 characters each. Runs from 5 minutes to 7 days, default 24 hours. No media in polls ([Vendor, undated](https://posteverywhere.ai/docs/platforms/x-twitter)). verify in app.
- **Good for:** audience research, a debate starter, picking the next post topic.
- **Hook patterns:** a real dilemma with a "depends" option, then ask for replies explaining the vote. Replies weigh far more than votes. I found no poll-vote weight in the public file ([Code, 2026-11-25](https://github.com/xai-org/x-algorithm/blob/main/home-mixer/params/param.rs)).
- **Don't use when:** the answer is obvious, or more than 4 options are needed.

## Quote post
- **Weight:** a quote counts the same as a reply (5.0) ([Official, 2026-11-25](https://github.com/xai-org/x-algorithm/blob/main/home-mixer/params/param.rs)).
- **Good for:** adding your view to news or a big account's post, for your own followers.
- **Hook patterns:** "Here's the part nobody mentions:" plus one specific addition.
- **Don't use when:** you'd only say "this". Write a reply instead. Never quote to dunk on a small account. It invites blocks and reports.

## Reply strategy
- **Mutuals:** original posts from mutual follows get a reply-weight boost ([Official, 2026-07-24](https://github.com/xai-org/x-algorithm/blob/main/docs/BIDIRECTIONAL_BOOST_CHANGE.md)). Mutuals' replies also show more prominently under posts ([Press, 2026-07-14](https://engadget.com/2214455/x-will-prioritize-replies-from-people-you-follow)).
- **Verified:** the reply ranking model takes the reply author's verified status as an input ([Code, 2026-11-25](https://github.com/xai-org/x-algorithm/blob/main/phoenix/crates/common/xai-recsys/src/reply.rs)). Free accounts' replies may sit lower. verify.
- **Downvotes:** Premium users are testing reply downvotes with reasons such as "AI generated" and "spam" ([Press, 2026-03-19](https://socialmediatoday.com/news/x-formerly-twitter-adds-comment-downvotes-train-algorithm-tanking/815272/)). Generic or AI-sounding replies will be marked down.
- **Reply back:** Buffer reports replying to comments lifts engagement by about 8% ([Vendor, 2026-02-24](https://buffer.com/library/twitter-timeline-algorithm/)).
- **House routine:** 10 to 20 minutes a day. Reply early on 5 to 10 accounts in your niche with one specific, useful addition. Reply to every real reply on your own posts in the first hour. No "Great post!".

## Spaces and live
- **Live video:** Live Studio in Creator Studio launched in Jul 2026, with a $1M pool for live streamers. Live streaming needs a paid tier ([Press, 2026-07-02](https://www.engadget.com/2206527/x-push-for-live-video-creator-payouts/)).
- **Spaces (audio):** I found no confirmed 2026 changes to audio Spaces beyond a reported new docked player on iOS ([Vendor, 2026-11](https://socialbee.com/blog/x-updates-news/)). verify.
- **Good for:** launches, Q&As, a weekly founder "office hours" once you have an audience that turns up.
- **Don't use when:** you have under a few hundred engaged followers. An empty room hurts more than it helps.

## Communities
- **Status:** shut down. The closure date was moved to 2026-05-30 ([Press, 2026-04-23](https://techcrunch.com/2026/04/23/x-is-shutting-down-communities-because-of-low-usage-and-lots-of-spam/)).
- **Use instead:** XChat group chats with public join links (up to 500 members at launch, 1,000 planned). Topic reach now comes from Grok-labelled custom timelines ([Press, 2026-04-23](https://techcrunch.com/2026/04/23/x-is-shutting-down-communities-because-of-low-usage-and-lots-of-spam/), [Press, 2026-04-22](https://techcrunch.com/2026/04/22/hands-on-with-xs-new-ai-powered-custom-feeds/)).
- **Don't:** plan new Community-based tactics. Any old Community guides are out of date.

Last checked: 2026-11-26
