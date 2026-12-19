# LinkedIn: how the platform works now

Brand-neutral. For small brands posting to India and US audiences in English, usually from a founder's personal profile, sometimes from a company page.

**Labels.** [Official] = LinkedIn newsroom, Engineering blog, Help, or a named LinkedIn employee. [Research] = a peer-reviewed or arXiv paper written by LinkedIn staff. [Press] = trade press. [Vendor] = a tool company or an independent analyst's study. [Inference] = our reading, not stated by any source. **verify** = single-source, vendor-only, or conflicting. Check it before you rely on it.

Full links are in [sources.md](sources.md). Dated changes are in [updates-log.md](updates-log.md).

---

## 1. The feed in one paragraph

LinkedIn rebuilt its feed in 2026. One LLM-based retrieval system now finds candidate posts by matching what a post is about to what a member's profile and history say they care about. A transformer ranker then orders those posts by predicting what the member will do. LinkedIn says the aim is relevance to professional interests, "not a popularity contest". It is also cutting engagement bait, pods, automation and generic AI content. [Official, 2026-03-12, https://news.linkedin.com/2026/ImprovingTheFeed] [Official, 2026-03-12, https://www.linkedin.com/blog/engineering/feed/engineering-the-next-generation-of-linkedins-feed]

Scale: more than 1.4 billion members, and time spent viewing feed content up about 15% year on year. [Press, 2026-10-29, Microsoft earnings call coverage, https://socialmediatoday.com/news/linkedin-increases-user-time-members-and-creator-ads/873266]

---

## 2. What the ranker predicts

LinkedIn's March 2026 engineering post splits predicted actions into two groups. [Official, 2026-03-12, https://www.linkedin.com/blog/engineering/feed/engineering-the-next-generation-of-linkedins-feed]

| Group | Actions |
|---|---|
| Passive | click, skip, long dwell |
| Active | like, comment, share |

- The scores are combined with weights. **LinkedIn has not published the weights.** [Research, 2026-09-16 (v3), Feed-SR paper by LinkedIn staff, https://arxiv.org/html/2602.12354]
- That paper says the new ranker has served most feed traffic for over three months. It defines long dwell as staying on a post past a time threshold that depends on post type. [Research, 2026-09-16, https://arxiv.org/html/2602.12354]
- Inputs to the model include post format, author headline, company, industry, engagement counts, recency and affinity. Popularity is called a strong signal. LinkedIn says it audits so posts from different creators compete "on equal footing". [Official, 2026-03-12, engineering post above]

### Dwell time

- LinkedIn measures two kinds of dwell: time on the feed (counting starts once at least half the post is on screen) and time after a click. [Official, 2020-05-12, https://www.linkedin.com/blog/engineering/feed/understanding-feed-dwell-time]
- A "skip" (dwell below a threshold) lowers a post's score. [Official, 2020-05-12, same]
- Long dwell is still a named objective in 2026. [Official, 2026-03-12] [Research, 2026-09-16]
- **What it means for us** [Inference]: the first screen must stop the scroll. Formats that hold attention (documents, readable long text, video watched past the first seconds) earn dwell. Padding does not, because people skip it.

### The "see more" expansion

- A click is a predicted passive action. LinkedIn has **not** said whether tapping "see more" counts as a click. [Official, 2026-03-12, engineering post] **verify**
- [Inference] Expanding a post keeps it on screen longer, so it at least adds dwell time.
- LinkedIn reportedly started showing longer text previews before the "more" link in late October 2026. No length given, no LinkedIn statement. [Press, 2026-10-27, https://socialmediatoday.com/news/linkedin-tests-simplified-ui/872969] **verify**
- Cut-off length is not documented by LinkedIn. Vendor estimate: about 210 characters on desktop, about 140 on mobile. [Vendor, AuthoredUp, page updated 2026, https://authoredup.com/blog/linkedin-character-limit] **verify**. Test on a phone.

### Comments vs reactions

- LinkedIn lists likes, comments and shares together as "active" actions. It does not say comments outweigh reactions. [Official, 2026-03-12]
- To be recommended outside the author's network, a post first needs at least one like, comment or share from someone not connected to the author. [Official, 2026-11-09, Profile Relevance, https://www.linkedin.com/blog/engineering/feed/profile-relevance-boosting-feed-relevance-with-llms-at-linkedin]
- Vendor studies say comments, especially substantive ones, drive more reach than likes. This is widely repeated but not confirmed by LinkedIn. [Vendor, various] **verify**
- Comment *quality* now matters by LinkedIn's own account: suspected AI comments are ranked lower in the "most relevant" sort (see section 4). [Official, 2026-11, https://www.linkedin.com/posts/hsrinivasan1_we-are-not-slowing-down-on-reducing-ai-slop-share-7527062264584245249-710j/]
- Authors can pin a helpful comment. [Official, 2026-10-15, https://news.linkedin.com/2026/new-ways-to-build-meaningful-connections]

### Relevance and topic authority

- Profile Relevance (Nov 2026) builds a summary of each member from public profile data (headline, summary, skills, work history, education) and matches posts on topic, location, job title, company, industry, seniority and education. It is aimed at surfacing posts from people the member does not follow. [Official, 2026-11-09, Profile Relevance post]
- Post embeddings come from post text, titles, video transcripts and author metadata such as location. [Official, 2026-11-09, same]
- LinkedIn's example: its LLM retrieval links related topics a keyword system would miss. [Press, 2026-03-12, https://www.socialmediatoday.com/news/linkedin-updates-its-feed-algorithm/814638/]
- "Topic authority" is a vendor term, not a LinkedIn term. [Vendor, 2026-05-07, https://melaniegoodmanlinkedinconsultant.substack.com/p/linkedin-algorithm-2026-reach-topic-authority] **verify**
- **What it means for us** [Inference]: keep the founder's headline, About and experience aligned with the 2 to 3 topics the brand posts about. Say the topic in words in the post, and in the spoken words of a video (transcripts are read).

### Timeliness

- LinkedIn says the new system adapts quickly to new interests, and timely posts should gain traction faster. Overall reach per post may fall while relevance rises. [Press, 2026-03-12, SMT, above]
- Vendor: about half of a post's lifetime impressions arrive within 48 hours. [Vendor, Metricool, 2026-04-14, https://metricool.com/press-release-linkedin-study-2026/] **verify**

---

## 3. Links in posts

- LinkedIn has **never published** a rule that downranks external links. [Inference from absence across all official sources read]
- Organic posts with links show smaller preview images. LinkedIn said this helps members "stay on LinkedIn". [Press, 2024-05-30, https://www.socialmediatoday.com/news/linkedin-updates-link-previews-in-organic-posts-with-smaller-images/717571/]
- Vendor studies disagree on size of any penalty:

| Study | Finding | Label |
|---|---|---|
| van der Blom, Algorithm Report 2026 (1.3M posts) | one body link: about 18.8% lower median reach | [Vendor, cited 2026-05-07, Goodman substack] **verify** |
| van der Blom, Nov 2026 update (Pages) | one link: 0.86x reach of no-link posts | [Vendor, cited Nov 2026, https://pettauer.net/en/linkedin-company-pages-in-2026-what-the-november-algorithm-update-shows/] **verify** |
| Ordinal (in-house data) | about 26.5% loss overall; mostly on company pages; personal profiles "penalty-light" | [Vendor, 2026, https://www.tryordinal.com/blog/linkedin-link-penalty-study] **verify** |

- **Rule we use** [Inference]: put the value in the post. If the link is the point, add it in the first comment or an edit after early engagement, and accept fewer clicks. On a company page, avoid body links unless clicks matter more than reach.

---

## 4. Pods, automation and AI content

| Behaviour | What LinkedIn says | Source |
|---|---|---|
| Engagement pods | Working to make them ineffective | [Official, 2026-03-12, ImprovingTheFeed] |
| Comment automation, unauthorized tools | Curbing them | [Official, 2026-03-12, same] |
| Bots, auto-like, auto-comment, auto-share, tools that game the algorithm | Banned under User Agreement 8.2. Accounts can be restricted or closed | [Official, Help, https://www.linkedin.com/help/linkedin/answer/a1341387] |
| "Comment YES if you agree", recycled click-driven posts, videos that don't match the text | Being reduced | [Official, 2026-03-12] |
| Generic AI posts ("AI slop") | Less likely to spread beyond the poster's network. Early tests found such content 94% of the time | [Official, 2026-05-20/06-04, https://news.linkedin.com/2026/keeping-conversations-real-on-linkedin] |
| AI-assisted writing | Allowed, if it reflects your own voice and view | [Official, same] |
| Suspected AI comments | New classifiers rank them lower in "most relevant". Tests showed over 20% fewer views of slop comments. Creators will be notified mainly about high-quality comments. Rolling out "soon" | [Official, Hari Srinivasan, CPO, Nov 2026, post above] [Press, 2026-11-15, https://www.socialmediatoday.com/news/linkedin-cracks-down-on-ai-generated-comments/874707/] |
| Member reports | "Seems like AI slop" report option on posts and comments, in test and ramping | [Press, 2026-08-02, https://www.socialmediatoday.com/news/linkedin-offers-the-option-to-report-ai-slop/826781/] |
| LinkedIn's own AI writer | "Rewrite with AI" removed; replaced by a Post Proofreader for eligible Premium members | [Press, 2026-09-20, https://www.socialmediatoday.com/news/linkedin-ditches-post-enhancement-launches-post-proofreader/830851/] |

- LinkedIn's VP of Engineering said expanded classifiers on out-of-network posts detect slop with 94% precision. [Press, 2026-10-08, Tim Jurka, https://www.socialmediatoday.com/news/linkedin-exec-offers-insight-into-the-battle-against-ai-slop/832576/]
- No false-positive rate has been published. [Press, same coverage] **verify**
- Vendor: fully AI-written Page posts had 20 to 30% less reach; AI-assisted showed no reported penalty. [Vendor, van der Blom Nov 2026 via Pettauer] **verify**
- LinkedIn may cap how many posts a member or Page makes in a period and limit posts it sees as inauthentic or automated. [Official, Help, https://www.linkedin.com/help/linkedin/answer/a528176]

**Rules we use:** no pods, no auto-comment tools, no AI-drafted comments. AI can help edit, never write the founder's opinion. Every post must contain something only this founder or brand could say.

---

## 5. Personal profile vs company page

| Point | Finding | Label |
|---|---|---|
| Engagement rate | Personal profiles 63% higher than company pages; similar impressions per post | [Vendor, Metricool, 673,658 posts, 2026-04-14] **verify** |
| Same-text test | Personal post reached 2.74x as far as the Page post, but personal profiles had much bigger audiences (median 9,385 vs 2,053 followers) | [Vendor, van der Blom Nov 2026 via Pettauer] **verify** |
| Page reach trend | 2.8% of followers per post (2024) down to 1.6% (mid-2026) | [Vendor, same] **verify** |
| Recent six months (Mar to Aug 2026) | Page reach down 7.3%, personal down 14.9% | [Vendor, same] **verify** |
| Employee reposts | Unchanged reshares add little; employees writing their own words got 7.7x the engagement | [Vendor, same] **verify** |
| Reshares on profiles | Reshares reach about 0.29x of a profile's median | [Vendor, AuthoredUp, 2026-11-05 update, https://authoredup.com/blog/best-performing-content-on-linkedin] **verify** |

- Collaborative Posts (live globally since 2026-07-23): a member or Page can add up to five co-authors who must accept. Works on most formats. Useful for founder + company page co-posts. [Official, https://news.linkedin.com/2026/introducing-collaborative-posts-now-available-to-members-and-company-pages-on-linkedin] Pages added as collaborators reportedly get no engagement metrics. [Press, 2026-07-28, https://ppc.land/linkedin-caps-collaborative-posts-at-five-and-blocks-page-engagement-metrics/] **verify**

**Rule we use** [Inference]: founder profile is the main channel. The company page gets the founder's best posts as Collaborative Posts, plus product news, hiring and proof. Never ask employees to reshare without adding their own line.

---

## 6. Newsletters and articles

- Any member can create a newsletter if they have access; Page super and content admins can publish one for a Page. [Official, Help, https://www.linkedin.com/help/linkedin/answer/111414]
- Every new edition sends push, in-app and email notifications to subscribers. Followers of a member or Page with a newsletter get an automatic invite to subscribe. [Official, Help, same] [Official, Help, https://www.linkedin.com/help/linkedin/answer/97500]
- You can invite connections and followers when you create it. [Official, Help, 111414]
- Articles (and newsletter editions in the feed) get limited feed reach: 0.69x a profile's median. [Vendor, AuthoredUp, 2026-11-05] **verify**
- **Rule we use** [Inference]: a newsletter is an owned-audience asset (email notification), not a reach tool. Start one only if the brand can ship on a fixed cadence for 3+ months. Promote each edition with a native feed post, not just the auto-share.

---

## 7. Video tab

- Full-screen video, the video tab and the video carousel are mobile only and "may not be available to all members". You cannot post directly to them. Any video may be picked based on relevance and performance. [Official, Help, https://www.linkedin.com/help/linkedin/answer/a6290168]
- A late-October UI test moves "video" under a "More" tab on desktop. [Press, 2026-10-27, SMT simplified UI] **verify**
- Video performance is mixed. Vendor data says video reach sits below a profile's median (0.86x) and fell 36% year on year, though videos over 3 minutes did better (1.21x). [Vendor, AuthoredUp, 2026-11-05] Metricool says video adoption "outpaced performance". [Vendor, 2026-04-14] **verify**
- Paid video and creator ads are growing (paid video ads up 25%, creator ads up 63%, year on year). [Press, 2026-10-29, earnings coverage]
- US-only test: In-Stream Ads pay select US creators when pre-roll ads run before their videos. [Official, 2026-10-15, https://news.linkedin.com/2026/new-ways-to-build-meaningful-connections]

---

## 8. Follows vs connections

- Up to 30,000 first-degree connections. Followers are unlimited. At 30,000, Follow becomes the default button. [Official, Help, https://www.linkedin.com/help/linkedin/answer/a567364]
- New metrics split impressions into in-network and out-of-network. [Official, Help, https://www.linkedin.com/help/linkedin/answer/a701208]
- Network feed test: a tab showing only connections and people you follow, beside "For You". Testing in select markets starting with the US, India, UK and Australia. [Official, 2026-10-15, https://news.linkedin.com/2026/new-ways-to-build-meaningful-connections] Earlier alternative-feed tests did not lead to wide launches. [Press, 2026-09-20, https://www.socialmediatoday.com/news/linkedin-tests-network-tab-to-encourage-engagement-among-connections/830853/]
- **Rule we use** [Inference]: set the founder's profile button to Follow once growth is the goal, but keep connecting with real ICP people. If the Network feed ships, a relevant connection base becomes more valuable.

---

## 9. India vs US

| Topic | India | US | Source |
|---|---|---|---|
| Market size | LinkedIn's second-largest market; passed 100M members in Feb 2023. Current counts vary widely by source (about 120M to 210M) | Largest market | [Press, 2023-02-08, https://telanganatoday.com/linkedin-crosses-100-million-members-in-india-its-2nd-largest-market]; current figure **verify** |
| Creator monetization (In-Stream Ads, Advice Sessions) | Not available | Test (In-Stream Ads, invited creators) and live (Advice Sessions, Business Premium) | [Official, 2026-10-15] |
| Creator Dashboard | Rolling out globally | Rolling out globally | [Official, 2026-10-15] |
| Network feed test | Included | Included | [Official, 2026-10-15] |
| Creator Marketplace (brands find creators, in Campaign Manager) | Region not stated by LinkedIn | Region not stated by LinkedIn | [Official, 2026-06-10, https://news.linkedin.com/2026/how-b2b-brands-can-drive-impact-with-creators-and-stronger-creat]; region **verify** |
| Best posting time | Vendor data normalised to local time zone; 3 to 8 pm weekdays, Wed 4 pm top slot | Same | [Vendor, Buffer, 2026-09-09, https://buffer.com/resources/best-time-to-post-on-linkedin/] **verify** |

[Inference] One post rarely suits both IST and ET peaks. Pick the primary market for each post, or alternate days.

---

Last checked: 2026-11-26
