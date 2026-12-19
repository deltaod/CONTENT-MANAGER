# LinkedIn metrics

What LinkedIn analytics shows, which number to judge each format by, and how to export. Labels as in [PLATFORM.md](PLATFORM.md).

## 1. Post analytics (member profiles)

All members have creator analytics: Content and Audience. [Official, Help, https://www.linkedin.com/help/learning/answer/a704175]

| Metric | Definition | Source |
|---|---|---|
| Impressions | Times the post was shown on screen (an estimate) | [Official, Help, https://www.linkedin.com/help/linkedin/answer/a701208] |
| Members reached | Distinct members and pages who saw it; repeats not counted | [Official, a701208] |
| In network / out of network | Share of impressions from connections and followers vs everyone else | [Official, a701208] [Press, 2026-11-03, https://www.socialmediatoday.com/news/linkedin-details-new-creator-insights-options/873675/] |
| Engagements | Reactions, comments, saves, sends and reposts, minus any removed | [Official, a701208] |
| Reactions, comments, reposts | Counts | [Official, a701208] |
| Saves | People who bookmarked the post | [Official, a701208] [Press, 2026-11-03] |
| Sends on LinkedIn | People who sent it to someone in a message | [Official, a701208] [Press, 2026-11-03] |
| Followers gained from a post | Which members followed you from this post | [Press, 2026-11-03, announced by Sam Corrao Clanon, LinkedIn] |
| Video views, watch time | Per post, shown in the post performance table | [Press, 2026-11-03] |

**Post performance table** (desktop, rolling out gradually): lists every post in a date range with its metrics side by side, including collaborative posts where you are the poster or an accepted collaborator. [Official, a704175] [Official, a701208]

**Date ranges:** past 7 days up to past 365 days; the graph and top posts fill only through yesterday. [Official, a701208] Custom ranges only in the mobile app. [Official, a704175]

**Coming:** a Monetization tab in profile analytics (opportunities, prospect suggestions, In-Stream Ads info, Creator Marketplace data). Not live yet; region not stated. [Press, 2026-11-16, https://socialmediatoday.com/news/linkedin-adds-monetization-tab-to-profile-analytics/874821] **verify**

**Creator Dashboard:** brings performance, content management and earning options into one place. Rolling out globally from 2026-10-15; on mobile, tap your profile photo top left. [Official, 2026-10-15, https://news.linkedin.com/2026/new-ways-to-build-meaningful-connections]

## 2. Audience and profile analytics (members)

| Metric | What it shows | Source |
|---|---|---|
| Total followers | Count; not affected by the date filter | [Official, a704175] |
| New followers | Growth graph for the chosen range | [Official, a704175] |
| Top demographics | Top 5 by job title, location, industry, seniority, company size, company | [Official, a704175] |
| Profile views | People who visited your profile. Free: last 90 days, basic insights. Premium: up to 365 days, full list, filters, trends | [Official, Help, https://www.linkedin.com/help/linkedin/answer/a548046] |
| Profile appearances | Times your name and headline showed in search, feeds, comments and recommendations | [Official, Help, https://www.linkedin.com/help/linkedin/answer/a7105642] |

- Full profile analytics need Premium Business and 3+ unique viewers in 7 days. [Official, a7105642]
- Browsing in private mode on a free account hides your own viewer list. [Official, a548046]
- Test (Premium): a "frequent viewer" label for people who visit your profile repeatedly. Confirmed as a test, no details. [Press, 2026-11-11, https://www.socialmediatoday.com/news/linkedin-tests-frequent-viewer-feature/874463/]

## 3. Company page analytics

Sections: Content, Visitors, Followers, Competitors, plus leads and employee advocacy reports. [Official, Help, https://www.linkedin.com/help/linkedin/answer/a551206/]

| Metric | Definition | Source |
|---|---|---|
| Impressions | Times shown. Counted when 50% of the post is on screen for 300 ms, or it is clicked | [Official, Help, https://www.linkedin.com/help/lms/answer/a564051] |
| Members reached | Distinct members and pages (estimate) | [Official, a564051] |
| Clicks | Clicks on content, company name or logo (not reactions, comments, reposts) | [Official, a564051] |
| CTR | Clicks / impressions | [Official, a564051] |
| Reactions, comments, reposts | Counts | [Official, a564051] |
| Engagement rate | (clicks + reactions + comments + shares) / impressions | [Official, a564051] |
| Video views | Watched for more than 2 seconds, organic and sponsored combined | [Official, a564051] |
| Time viewed | Total watch time, organic and sponsored combined | [Official, a564051] |
| Follows | Follow clicks on Sponsored Content only | [Official, a564051] |

- Data can take up to 48 hours; reactions and comments update in real time. Highlights go back up to 365 days. Mobile shows only the last 30 days. [Official, a564051]
- Visitor analytics: page views, unique visitors, custom button clicks, and visitor demographics (job function, location, seniority, industry, company size). Demographics need an unstated minimum of unique visitors. Seeing who visited needs a Premium Company Page. [Official, Help, https://www.linkedin.com/help/linkedin/answer/a570455]
- Pages added as collaborators on a Collaborative Post reportedly get no engagement metrics for it. [Press, 2026-07-28, https://ppc.land/linkedin-caps-collaborative-posts-at-five-and-blocks-page-engagement-metrics/] **verify**

## 4. How to export

| What | How | Format | Source |
|---|---|---|---|
| Member content and audience analytics | Export button, top right of analytics | .XLSX | [Official, a704175] [Official, a701208] |
| Member post performance table | Export; click "Load more" first to include more than the 5 most recent posts | CSV | [Official, a704175] |
| Company page analytics | Page admin view > Analytics > Content, Visitors, Followers or Competitors > Export > pick timeframe > Export | XLS | [Official, a551206] |

LinkedIn also offers an API programme for Page data. [Official, a551206]

**Routine** [Inference]: export the member post table and page content tab every Monday into the brand's tracker. Analytics stop at 365 days, so keep your own history.

## 5. Which number to judge each format by

Impressions are noisy and estimated. Judge each format by the action that format exists to cause. [Inference, built on the metric definitions above]

| Format | Primary metric | Secondary | Ignore |
|---|---|---|---|
| Text post | Comments (count and quality) | Members reached, followers gained | Reactions alone |
| Image | Saves + sends per 1,000 impressions | Comments | Impressions alone |
| Document | Saves + sends per 1,000 impressions | Members reached, followers gained | Clicks (opening the doc is counted once) |
| Poll | Votes vs reach; comments that explain votes | Followers gained | Impressions (polls inflate them, low conversation) [Vendor, AuthoredUp] |
| Video | Watch time per view; views (2s+) / impressions | Comments, followers gained | Raw view count |
| Article / newsletter | Subscribers gained; profile views after | Comments | Feed impressions |
| Event / Live | Registrations, live attendees, replay views | Followers gained | Post impressions |
| Comments (on others' posts) | Profile views and connection requests that week | Replies to your comment | None available per comment |
| Company page post | CTR (if link) or engagement rate | Follows | Impressions vs founder posts |

Rates we track per post:

- **Save + send rate** = (saves + sends) / impressions x 1,000. Best proxy for "worth keeping or sharing". [Inference]
- **Out-of-network share** = out-of-network impressions / impressions. Shows whether the post travelled beyond the founder's network. [Inference; metric from Official, a701208]
- **Follower yield** = followers gained / members reached x 1,000. [Inference]
- **Comment depth** = comments with 15+ words / all comments. Manual count. [Inference]

Benchmarks: use each account's own 90-day median, not industry averages. Vendors also measure against each profile's median. [Vendor, AuthoredUp, https://authoredup.com/blog/best-performing-content-on-linkedin]
