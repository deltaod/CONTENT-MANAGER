# Per-platform playbook for an early-stage, faceless B2C SaaS brand account (X, Threads, Instagram, LinkedIn, YouTube Shorts), 2026

Research date: 2026-12-08. Primary sources are marked (primary). Vendor and agency blogs are marked (vendor). Secondary aggregators are marked (secondary). Several figures were only seen in search-result snippets, not on the page itself. Those are flagged "snippet only".

## X: what the ranking system rewards, and does faceless "build in public" work?

### Takeaway
X's open-sourced For You ranker predicts many action probabilities (reply, repost, share/DM share, dwell, follow-author, video views) and subtracts negative ones (not interested, mute, block, report). It also applies an author-diversity decay, an out-of-network discount and a new-author boost. I found no hard evidence that a brand account can't build in public. I also found no solid evidence that brand accounts match founder accounts. Every "founder beats brand 3-10x" claim is vendor content with no data. Linear, Raycast, Supabase, Typefully, Tally and Cal.com follower numbers could not be verified.

### Cited Findings
- The ranker predicts these actions. Engagement: favorite, reply, repost, quote, share, share via DM, share via copy link. Clicks: post, profile, link, photo expand, video open. Attention: video quality view, dwell, dwell time, click dwell time, video continuation seconds, profile visit seconds. Author: follow author. Negative: not interested, mute author, block author, report, not dwelled. `RankingScorer` takes a weighted sum — [xai-org/x-algorithm (primary)](https://github.com/xai-org/x-algorithm)
- Post-scoring adjustments: each post after an author's first is multiplied by a decaying factor down to a floor (author diversity). Out-of-network posts are multiplied by a factor below 1. Authors whose impressions are below a threshold are lifted toward a target position (new-author boost) — [xai-org/x-algorithm (primary)](https://github.com/xai-org/x-algorithm)
- Filters: posts older than 48 hours are dropped (`AgeFilter`). Replies and reposts from accounts the viewer doesn't follow are removed (`OONRetweetReplyFilter`). Replies from followed accounts are discounted — [xai-org/x-algorithm (primary)](https://github.com/xai-org/x-algorithm)
- Release timeline: initial release 19-20 Jan 2026 (Apache 2.0, Rust, Grok-based transformer ranker). Further updates 15 May 2026 and 13 Aug 2026, which added model configuration, filter and core ranking detail. Full trained weights are not released. Sources disagree on exact dates, so check the repo's commit history — [TechCrunch, 13 Aug 2026](https://techcrunch.com/2026/08/13/x-open-sources-its-ranking-algorithm-letting-users-see-if-theyve-been-shadowbanned/); [Keywords Everywhere (secondary)](https://keywordseverywhere.com/news/social-algorithm-updates/x-algorithm-open-source/)
- The widely quoted reply multipliers (author reply-back = 75, reply = 13.5x a like) trace to the 2023 open-sourced model. VentureBeat says the 2026 weight constants are in config files, so the circulating multipliers can't be confirmed from the 2026 code — [VentureBeat](https://venturebeat.com/data/x-open-sources-its-algorithm-5-ways-businesses-can-benefit) (snippet only)
- March 2026: X added a thumbs-down on replies for Premium users with reasons including spam and AI-generated. Signals feed reply ranking. 13 July 2026: posts from mutuals surfaced more, especially in reply threads. Replies no longer count toward revenue sharing. "Original Content Rewards" was scheduled to replace Creator Revenue Sharing on 8 Sep 2026 — [SocialPilot (vendor)](https://socialpilot.co/blog/twitter-algorithm); [Digital Trends](https://www.digitaltrends.com/social-media/x-is-teaching-its-ai-algorithm-something-social-networks-once-understood/) (snippet only; status of the launch not verified)
- Replies vs posts for small accounts: an agency running 20 founder, company and operator accounts says 10-100 follows/day came from reply and mutual-discovery threads below ~3K followers. It says to shift toward original posts at 3-5K. It took "8+ months of daily activity" to reach 20K. It gives no reply:post ratio, no founder vs company split and no methodology. Vendor selling an AI social tool — [InnMind / NotPeople (vendor)](https://blog.innmind.com/x-growth-playbook-for-startup-founders-2026/)
- Founder vs brand: guides say the personal account outperforms the company account, with claims of 3-10x engagement. No source or data was given — [Climbx (vendor)](https://climbx.so/blog/how-to-grow-on-x-as-a-saas-founder); [Blockmm (vendor)](https://www.blockmm.ai/articles/static/x-growth-for-saas-founders) (snippet only)
- An Indie Hackers analysis of 4,965 startups with verified revenue reportedly found an X account only clearly beats none past ~1,000 followers. The page returned 403 and I could not read it. Self-selected sample — [Indie Hackers](https://www.indiehackers.com/post/i-assumed-a-small-x-following-was-better-than-none-in-4-965-startups-with-verified-revenue-it-wasnt-FkLboWNuDwAxrubLVU0r) (snippet only)
- Buffer's regression across ~2M posts: replying to comments on your own posts correlated with +8% engagement on X. This is far smaller than Threads (+42%) and LinkedIn (+30%). Correlation, not causation — [Buffer](https://buffer.com/resources/threads-comments-engagement/)
- A Substack guide says starting faceless doesn't mean staying faceless — [Late Checkout (snippet only)](https://latecheckout.substack.com/p/the-guide-to-faceless-brands)

### Inferences
- Replies to others' posts are the main early lever, but not because "replies carry 13.5x". The reason is structural: a small account has no in-network audience, and the author-diversity decay penalises repeat posting. Replies put the brand in front of other people's audiences.
- Replies from unfollowed accounts are filtered out of a viewer's For You feed (OON filter). Reply-guy growth probably works through profile visits, follows and notifications, not For You distribution of the reply. This is my reading of the code summary and is unverified.
- The new-author boost and the decaying per-author factor suggest 1-3 strong posts/day beats 8-10 posts/day for a brand account. Cadence numbers are my inference, not sourced.
- A faceless brand can plausibly build in public using a brand voice (changelogs, metrics, "what we got wrong"). Revenue and metrics are personal-brand-neutral. Founder-style opinion and story content is the part a faceless account loses. Unverified.
- Quality replies matter. AI-generated or spammy replies can now be down-voted, and the automation-heavy approach is a risk for a bot-run account.

### Gaps
- No verified follower or growth numbers for Linear, Raycast, Supabase, Typefully, Tally or Cal.com brand accounts. The search returned none, and I did not check profiles or Social Blade directly.
- No independent study separating brand-account from founder-account growth on X.
- Exact 2026 weights, and whether the reply-back boost still exists. The weights are in config, not summarised by any source I could read.
- I did not fetch the repo's README or code files directly beyond one summarised fetch.

## Threads: what grows accounts, and API posting

### Takeaway
Mosseri's public guidance is to reply much more than you post, including on other people's posts. Buffer's 128K-post analysis finds replying to comments correlates with +42% engagement on Threads, the largest of any platform. The official API supports automated text publishing, reply controls and reply approvals in 2026. Meta has not confirmed any specific Threads ranking weights.

### Cited Findings
- Mosseri: "The sum of all your replies is about as valuable as the sum of all the value of all your posts" (Platformer interview), and he emphasises replying to other people's posts. Link posts: in 2024 he said they aren't intentionally downranked but get less engagement. In June 2025 he said links were being worked on to rank properly — [Sendible (vendor, secondary)](https://www.sendible.com/insights/threads-algorithm) (snippet only; Mosseri originals not read)
- Buffer, 128,000+ Threads posts: posts where the creator replied to comments averaged ~42% higher engagement than the account's baseline (fixed-effects regression, ~two-thirds of profiles positive). Other platforms: LinkedIn 30%, Instagram 21%, Facebook 9%, X 8%, Bluesky 5%. Correlation, not proven causation. Buffer recommends replying to comments on recent posts before publishing new ones, replying in your niche, and "reply much more than you post" — [Buffer (vendor)](https://buffer.com/resources/threads-comments-engagement/)
- API changelog 2026: Reply approvals and managing pending replies (13 Feb). GIF publishing via GIPHY (27 Feb; Tenor sunset 31 Mar). Share a Threads post to the linked Instagram account as a Story, permission `threads_share_to_instagram` (25 Mar). Post Intents gained `tag` and `reply_control` params (Jan, Mar). Reply and mention webhooks. Keyword search by author (20 Jan) — [Meta Threads changelog (primary)](https://developers.facebook.com/docs/threads/changelog)
- Posts with more than 5 links fail with `THREADS_API__LINK_LIMIT_EXCEEDED` since 22 Dec 2025 — [Meta Threads changelog (primary)](https://developers.facebook.com/docs/threads/changelog)
- Docs say to wait ~30 seconds before publishing a media container. `reply_control` accepts everyone, accounts you follow, mentioned only, parent post author only, followers only — [Meta publishing docs (primary)](https://developers.facebook.com/documentation/threads/reference/publishing) (snippet only)
- Threads reportedly passed 500M monthly active users in June 2026 per Meta — [search snippet, source not opened]; treat as unverified.
- Buffer notes most Threads algorithm advice is creator testing, unconfirmed by Meta — [Sendible (vendor)](https://www.sendible.com/insights/threads-algorithm)

### Inferences
- Threads suits the brand account best of the four platforms. It is conversational and not tied to a personal identity. A daily reply routine (reply first, then post) matches both Mosseri's advice and Buffer's data.
- The founder's note that the bot may publish to Threads through Meta's official API matches the documented API. Keep reply approvals and `reply_control` in mind for spam-prone posts.
- Short text posts with a question plus a few replies to larger creators in the niche (the target audience here is creators) is a plausible default. Not sourced.

### Gaps
- No 2026 official statement on how Threads weights replies versus likes.
- The changelog's 2026 entries don't mention text, image, carousel, video or poll publishing, rate limits or scheduling. These need checking in the full docs (llms.txt index). The 250 posts/24h limit often quoted is not verified here.
- Brand or SaaS account growth numbers on Threads: not found.
- Mosseri's original quotes were not opened.

## Instagram: carousels vs Reels, sends and saves, trial reels, originality

### Takeaway
Buffer (vendor) attributes to Mosseri three top signals: watch time, likes per reach and sends per reach. Sends matter more for non-followers and likes more for followers. Original creators get more distribution than reposters, and mostly-repost accounts have not been recommended to non-followers since April 2026. Reels reach more people (+36% vs carousels), carousels earn more engagement per person reached (~109% more). For a faceless SaaS brand, mix both: Reels for reach, carousels for saves and sends. A Buffer-only estimate; no faceless SaaS case study was found.

### Cited Findings
- Mosseri's top signals are watch time, likes and sends. Likes slightly matter more for followers, sends slightly more for non-followers. DM shares from non-followers count more for showing a post to non-followers. About half of Instagram videos are watched without sound. "Hashtags don't help reach." Exact weights are not disclosed — [Buffer (vendor, quoting Mosseri)](https://buffer.com/resources/instagram-algorithms/)
- Originality: "We want to create a platform that gives more distribution to the original content creator than to those who repost it." Since April 2026, accounts that mostly repost aren't recommended to non-followers even if each post follows guidelines. Use the repost button or collab posts to credit others — [Buffer (vendor)](https://buffer.com/resources/instagram-algorithms/)
- Format data from Buffer's 4M+ post analysis: Reels get 36% more reach than carousels; carousels get 12% more engagement overall and ~109% more engagement per person reached than Reels; single images ~34% more — [Buffer (vendor)](https://buffer.com/resources/instagram-algorithms/)
- Trial Reels show to non-followers first so formats can be tested without affecting followers' feeds. Schedulable since Feb 2026 per a secondary guide. The "Mosseri recommends them for 2026" claim is from guides, not an original post — [Buffer (vendor)](https://buffer.com/resources/instagram-algorithms/); [SocialPilot (vendor)](https://www.socialpilot.co/de/blog/instagram-reels-algorithm) (snippet only)
- Consistent posters get nearly 5x more engagement per post than occasional posters (100K+ users). Replying to comments correlates with +21% engagement. Best times from 9.6M posts: Thursday 9am, Wednesday 12pm and 6pm. Friday and Saturday weakest. Posts under 24h old get a growing share of impressions — [Buffer (vendor)](https://buffer.com/resources/instagram-algorithms/)
- Claims that carousels get 2-3x the saves of single images or Reels have no data shown — [DEV posts by a carousel-template vendor (vendor)](https://dev.to/wedgemethoddev/how-to-grow-on-instagram-with-carousels-a-data-driven-strategy-for-2026-5ajc) (snippet only; treat as unverified)
- A April 2026 paid-media playbook argues Reels outperform other formats for B2B SaaS, but that is about ads — [TripleDart (vendor)](https://www.tripledart.com/blog/instagram-ads-for-b2b-saas) (snippet only)
- Metrics to track: sends per reach, average watch time and completion per Reel (Buffer says to look at rates, not raw views) — [Buffer (vendor)](https://buffer.com/resources/instagram-algorithms/)

### Inferences
- Main metric to optimise: sends per reach on Reels, saves and sends per reach on carousels. Both are unverified weights but consistent with the Mosseri-attributed statements.
- Product-demo Reels (inbox sorted, reply drafted) built from the brand's own footage are "original". Avoid recycling trending clips or other creators' posts, given the aggregator rule.
- Use Trial Reels to test hooks on non-followers before showing followers. For a brand with few followers this is a free A/B test.
- "Send this to a creator friend" framing on carousels targets the sends signal.
- Because India and the US differ, watch time-of-day per market. Buffer's best times are not market-specific.

### Gaps
- No named faceless B2B/B2C SaaS Instagram account with follower numbers.
- Original Mosseri posts for 2026 (April aggregator change) not opened. Dates are from Buffer.
- The "sends = 3-5x likes" multiplier is unverified.
- Buffer figures are from a vendor with its own user base. They may not match DealDock's audience.

## LinkedIn company page: reach, formats, practices

### Takeaway
LinkedIn's own March 2026 announcement says Feed ranking now uses Generative Recommenders augmented by LLMs. It is reducing engagement bait, engagement pods and automation, and rewarding genuine insight. LinkedIn says nothing about company pages, carousels or documents. Vendor data consistently says personal profiles beat company pages on engagement, but numbers conflict. For a faceless brand, LinkedIn is a low-priority, low-effort channel.

### Cited Findings
- LinkedIn (12 Mar 2026): upgrading Feed ranking with Generative Recommenders plus LLMs. "Relevant to your interests, not a popularity contest." Reducing repetitive low-substance posts and engagement bait (e.g. "comment to agree"). Acting against comment automation, engagement pods and unauthorized third-party tools. "People come to LinkedIn to hear from real professionals, not automated scripts and content." Company pages, carousels and documents are not addressed — [LinkedIn News (primary)](https://news.linkedin.com/2026/ImprovingTheFeed)
- An engineering post "Engineering the next generation of LinkedIn's Feed" (Mar 12, 2026) exists. I could not read its body — [LinkedIn Engineering index (primary, not read)](https://engineering.linkedin.com/teams/data/artificial-intelligence/feed)
- Metricool 2026 study (673,658 posts, 63,108 accounts; vendor): engagement rate personal profiles 2.60% vs company pages 1.60%. Impressions per post similar. Posting frequency 3.05 vs 2.34 posts/week. Personal profiles get more comments, company pages more shares. Links: company pages impressions +51% and interactions +41%, personal profiles -27% and -20%. Carousels: 2.38 comments, 1,451 impressions per post (vs video 605). Posts with a question +77% comments. About 50% of impressions come in the first 48 hours. No methodology described — [Metricool (vendor)](https://metricool.com/linkedin-trends/)
- Other vendor figures contradict Metricool on impressions. Ordinal reports company pages ~1,300-1,400 vs personal ~9,300-9,800 impressions per post, and gives conflicting numbers in two places. Company page reach drops of "60%" and "5% of feed" are quoted without primary data — [Ordinal (vendor)](https://www.tryordinal.com/blog/linkedin-marketing-strategy) (snippet only)
- Metricool also reports a 6.1% rise in scheduled volume to company pages, cutting against a reach-collapse narrative — [search snippet, vendor, not opened]
- Dwell time as a ranking input is documented by LinkedIn engineering (2020): dwell on the feed and dwell after the click. The 2026 "Depth Score" is from third-party writers only, not confirmed — [Writtenly (secondary)](https://www.writtenlyhub.com/news/linkedin-algorithm-llm-update) (snippet only)
- Buffer: replying to comments correlates with +30% engagement on LinkedIn — [Buffer (vendor)](https://buffer.com/resources/threads-comments-engagement/)

### Inferences
- Company-page growth will be slow. Use the page as a credibility and landing presence. Post 2-3 times a week: document carousels (reuse the Instagram carousels), product updates and data posts. Don't chase engagement bait or automation, since LinkedIn says it is acting on both.
- DealDock is B2C (creators), so LinkedIn is for investors, brand-deal partners and agencies. Treat it as secondary.
- Link posts appear to be less penalised on company pages than on personal profiles (Metricool), which fits a page that drives traffic. Single vendor source.
- The faceless constraint is a bigger handicap here than elsewhere, since LinkedIn reach comes mostly from people.

### Gaps
- No LinkedIn-published guidance on company page reach or document posts in 2026.
- Conflicting vendor numbers. No independent dataset.
- The LinkedIn engineering post content was not read.
- No named startup or SaaS company-page case with numbers.

## YouTube Shorts (short note)

### Takeaway
Since 2025 Shorts count a view on start or replay with no minimum watch time. Engaged views are a separate metric that drives Partner Program earnings. Track engaged views as well as public views.

### Cited Findings
- Shorts count a view when the Short starts or replays (from 31 Mar 2025). Engaged views remain a separate metric. YouTube said recommendations are unchanged — [TechCrunch, Mar 2025](https://techcrunch.com/2025/03/26/youtube-is-changing-how-youtube-shorts-views-are-counted); [YouTube Blog](https://blog.youtube/inside-youtube/engaged-views-youtube-explained/)
- A 2026 change applies the same counting to long-form and live from 24 Aug 2026 (sources mixed on status) — [SEJ](https://www.searchenginejournal.com/youtube-changes-how-it-counts-views-on-long-form-live/502010/) (snippet only)

### Inferences
- Repurpose the Instagram Reels as Shorts (native upload, no watermark), and judge by engaged views and retention. Start only after Instagram works.

### Gaps
- No SaaS-specific Shorts data, cadence evidence or faceless-brand examples found.

## Cross-cutting notes

### Takeaway
Across all four platforms, the evidence points to the same two behaviours: reply and engage with others (strongest on Threads, strong on X below ~3K followers), and make original content with shareable or saveable value. Most of the quantified evidence is from vendors, and the faceless-brand-specific evidence is thin.

### Cited Findings
- Buffer's reply-effect ranking: Threads 42%, LinkedIn 30%, Instagram 21%, Facebook 9%, X 8%, Bluesky 5% — [Buffer (vendor)](https://buffer.com/resources/threads-comments-engagement/)
- A faceless Instagram case reporting 0 to 15,000 followers in 30 days is a vendor blog with no verification — [Blogging Wizard (vendor, snippet only)](https://bloggingwizard.com/faceless-social-media-brand/)

### Inferences
- Suggested cadence (my inference from the above, not sourced numbers): X 1-3 posts/day plus daily replies. Threads 1-3 posts/day plus a reply block. Instagram 3-5 Reels or carousels/week with Trial Reels for tests. LinkedIn 2-3/week. Shorts mirror Reels.
- Suggested main metrics: X replies and profile visits per post, then follows. Threads replies per post. Instagram sends per reach. LinkedIn comments and dwell (company page: followers and link clicks).
- Avoid: engagement-bait prompts and automated comments (LinkedIn, X thumbs-down), reposting others' content (Instagram), hashtag stuffing (Mosseri), AI-generated spammy replies, posting many times per day on X (author decay), links in X/Threads posts without testing.

### Gaps
- No verified, numbers-backed example of a faceless SaaS brand account growing on any of the four platforms. The strongest examples named in the brief could not be verified.
- Everything about faceless-vs-founder is vendor opinion.
