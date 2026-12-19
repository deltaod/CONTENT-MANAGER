# Safe, free ways to collect winners: Threads, X, LinkedIn (research, 9 Dec 2026)

Rules applied: no paid APIs, no unofficial bots or logged-in automation, no risky scraping. A human doing a manual pass is allowed. Free official APIs are allowed.

Confidence key: CONFIRMED = read on an official page today. PARTLY = official page silent, or only secondary sources. UNSURE = check before relying.

## 1. Threads (official Threads API)

Sources (fetched 9 Dec 2026):
- Keyword search: https://developers.facebook.com/docs/threads/keyword-search (also .../documentation/threads/keyword-search.md)
- Profiles / profile discovery: https://developers.facebook.com/docs/threads/threads-profiles
- Retrieve posts (profile_posts): https://developers.facebook.com/documentation/threads/retrieve-and-discover-posts/retrieve-posts.md
- Docs index: https://developers.facebook.com/documentation/threads/llms.txt

### (a) Keyword search
- Permissions: `threads_basic` plus `threads_keyword_search`. CONFIRMED.
- Without `threads_keyword_search` approved, search covers only the authenticated user's own posts. With it, public posts are searchable. CONFIRMED.
- Endpoint: GET keyword_search with `q`, `search_type=TOP` (default, most popular) or `RECENT`, plus `since` / `until` (Unix time or date, not earlier than 1688540400). CONFIRMED.
- Limit: 2,200 queries per rolling 24 hours per user, across all apps. Repeats count, empty results do not. CONFIRMED.
- Fields in the doc examples: id, text, media_type, permalink, timestamp, username, has_replies, is_quote_post, is_reply. `owner` is not returned. The page does NOT list like_count or replies_count for search results. PARTLY: it points to the Media docs for fields, so it may be possible to request `like_count`, `reply_count`, `views`. Test on a live token before planning around it.
- App Review: the page does not describe the process. Permission has to be approved before public search works; in dev mode you can test via Graph API Explorer. UNSURE on exact steps (usually: Meta app, Business verification, App Review with a screencast and use-case text). Check the app dashboard.

### (b) Reading other public profiles' posts and counts
- Permissions: `threads_basic` plus `threads_profile_discovery`. CONFIRMED.
- Endpoints: profile lookup (username, name, bio, follower count, verification, plus aggregate engagement for the past 7 days: likes, quotes, reposts, views) and `GET /profile_posts?username=<exact handle>` for a profile's posts. CONFIRMED.
- Standard access only works for @meta, @threads, @instagram, @facebook. Other accounts need approval (Advanced access / App Review). The pages do not say this outright; this is inferred from the "standard access" wording. PARTLY.
- Only public profiles with 100+ followers are returned. Limit: 1,000 requests per rolling 24 hours. CONFIRMED.
- Per-post like counts of other users: NOT confirmed. The profile_posts page says "same fields as own posts except owner" but does not list like_count/replies/reposts/views. Own-post fields (via insights) do include them, but per-post insights for other people's posts are not documented. UNSURE. The 7-day aggregate likes/reposts/views on the profile lookup is confirmed and is enough for a rough "account normal", not for per-post winners.

### Verdict and plan
1. Apply for `threads_keyword_search` + `threads_profile_discovery` (free). Treat approval as uncertain; Meta may reject a "competitor research" use case. Describe it honestly as content research on public posts, no storage of personal data beyond handle, URL and counts.
2. While waiting, or if per-post counts are missing, use the manual pass in section 4.
3. Do not use third-party Threads scrapers or logged-in bots.

## 2. X (Twitter)

Sources:
- X API pricing: https://docs.x.com/x-api/getting-started/pricing (fetched via search 9 Dec 2026)
- Pay-per-use summaries: https://opentermsarchive.org/en/memos/x-replaces-its-dollar200-entry-level-api-plan-with-a-pay-per-use-model/ , https://heise.de/-11169806 , https://gigazine.net/gsc_news/en/20260209-x-api-pay-per-use
- Operators (official API doc, notes web names differ): https://docs.x.com/x-api/posts/search/integrate/operators
- Third-party operator guides (unofficial): https://www.autotweet.io/blog/x-advanced-search-operators-2026 , https://typefully.com/blog/twitter-x-advanced-search

### Official API
- There is no usable free read tier for new developers. Per the sources, the free tier closed to new sign-ups on 6 Feb 2026; the model is pay-per-use credits (about $0.005 per post read, $0.01 per user read). Legacy Basic was migrated to pay-per-use from 1 June 2026. The "500 reads free" figures on older blogs are out of date. PARTLY (secondary sources; I could not open the official pricing numbers myself).
- Existing free users were reportedly given a one-time $10 voucher. Not available to us. UNSURE.
- Conclusion: paid, so out of scope. Use the manual route.

### Free manual methods (logged-in human, own browser)
Search at https://x.com/search-advanced or type the operators in the search box, then use the "Top" tab (or "Latest").

Exact operators (web search; PARTLY confirmed by third-party guides, X's own help pages do not publish them; the official API docs confirm `min_faves` / `min_retweets` are web names, and that the API uses `min_likes` / `min_reposts`):
- One account's top posts: `from:handle min_faves:100 -filter:replies since:2026-12-01`
- Own-content only, no retweets: `from:handle -filter:replies -filter:nativeretweets`
- Raise the bar for big accounts: `from:handle min_faves:500`; lower for small ones: `min_faves:20`
- Reposts/replies: `min_retweets:20`, `min_replies:10`
- Several accounts at once: `(from:a OR from:b OR from:c) min_faves:50 since:2026-12-01 -filter:replies`
- Date window: `since:YYYY-MM-DD until:YYYY-MM-DD` (until is usually exclusive; test it)
- Format filters: `filter:media`, `filter:images`, `filter:videos`, `filter:links`, `-filter:links` for text-only
- Topic discovery: `"buying a house" OR "home loan" min_faves:200 lang:en since:2026-11-01`
- Operators can break or change without notice. If min_faves stops working, fall back to the Top tab and read counts by eye. UNSURE on long-term stability.

Other free features:
- X Lists (free, any account): put the ~35 watch handles in a private List. Open the list, read its timeline weekly. Does not sort by engagement, but is one page.
- X Pro / TweetDeck: now behind X Premium (paid) per general reporting; not verified today, so skip. UNSURE.
- X Analytics (https://x.com/i/account_analytics): shows only our own account's posts. Useful for our own baseline, not for competitors.

Risk: logged-in manual searching is normal use. Do not run scripts, auto-scrolling bots or scraper extensions on x.com; X's terms prohibit scraping and it can ban the account.

## 3. LinkedIn

Sources:
- Marketing API restricted uses: https://learn.microsoft.com/en-us/linkedin/marketing/restricted-use-cases
- Prohibited software and extensions: https://www.linkedin.com/help/linkedin/answer/a1341387
- Context on scraping law: https://news.bloomberglaw.com/ip-law/linkedin-battles-online-scrapers-in-perpetual-struggle-over-data
(All from a search run 9 Dec 2026; I did not open the User Agreement itself.)

### Official API
- No free official way to read other people's posts. Member posts are only retrievable by the author (authorised member); company page posts need an admin role on that page. Reading other members' posts is tied to a closed permission (`r_member_social`, per a third-party blog; not confirmed on LinkedIn's own docs). Conclusion: none for us.
- Our own company page analytics (own posts only) is available manually and is useful for our baseline.

### Manual methods (human, logged in)
- Search: type a topic, choose Posts, filter "Date posted: Past week", "Sort by: Top match" (or Latest); filter "From member" for a named person, or "Content type" (images, videos, documents) when shown. Filters shift between UI versions. UNSURE.
- Profile > Activity > Posts (or Company page > Posts): read the last 10 posts and their reaction/comment/repost counts. LinkedIn shows reactions and comments, repost counts, and views only to the author (impressions are NOT public, except for videos in some cases). So `views_if_shown` is usually blank.
- Follow the watch accounts and set the feed to "Recent"; or use Save post (bookmark) on winners and read the Saved list at https://www.linkedin.com/my-items/saved-posts/.
- Hashtag/company page feeds: free to open and read.

### Browser extensions
- LinkedIn's help page says it does not allow bots or other unauthorised automated means, and names scraping and automation extensions. Extensions that "export what you are viewing" still sit in this prohibited-software area. ToS risk is real: account restriction is the common outcome; lawsuits have targeted commercial scrapers, not individual readers. Recommendation: do not use any extension on a company account. A teammate copying counts by hand into the CSV carries no such risk. PARTLY (policy text from search summary).

## 4. The 15-minute weekly pass (X, LinkedIn, Threads)

Who/when: one teammate, Wednesday before the 10:00 research run. Use a normal browser, logged in as themselves. No scripts, no extensions. 5 minutes per platform, top 3-5 posts per platform worth logging, plus a skim of the rest.

CSV: `winners/<platform>-YYYY-Www.csv` with columns
`date,handle,url,format,hook_first_line,likes,comments,reposts,views_if_shown`
- date = post date (YYYY-MM-DD). format = text / image / carousel / video / thread / poll / link. hook_first_line = first line pasted exactly. Counts as shown (write 1.2K as 1200; leave blank if not shown, never guess). Also add 1 column to the file if useful: `account_normal_note` (typical likes for that account) so the 30% cut is relative to the account's normal.

### X (5 min)
1. Open the private List of watch handles. Note last-week window.
2. In search, paste: `(from:a OR from:b OR from:c ...) min_faves:50 since:<last Wednesday> -filter:replies`. Split the 35 handles into 3 searches of about 12 (query length limit). Click the Top tab.
3. For small accounts, repeat with `min_faves:15`.
4. For each post that is clearly above its account's normal, open it, copy URL, log counts (likes, replies, reposts, views are shown under the post on X).
5. Optional topic sweep: `"home loan" OR "EMI" OR "rent agreement" min_faves:200 lang:en since:<date>`.

### LinkedIn (5 min)
1. Search each priority handle's profile > Activity > Posts, or use Search > Posts > "From member" and Date posted "Past week". Prefer 8-10 key accounts, not all 35; for the rest rely on the Recent feed skim.
2. Read reactions, comments, reposts under each post. Log those above the account's normal.
3. Do not log impressions (not public). Leave views blank unless a video shows view count.
4. Save winners with the bookmark so they are easy to reopen.

### Threads (5 min)
1. Until API approval: open each priority profile on threads.com/threads.net logged in, read the last week's posts, log likes, replies, reposts (counts show under the post; views appear on the post detail).
2. Use search for topics (threads.com search, "Top" tab) for 2-3 keywords from `platforms/threads/sources.md`.
3. Once `threads_keyword_search` is approved, the API can find candidates (TOP, last 7 days) and a human only checks counts.

### Cut and log
- Keep the top 30% by engagement relative to the account's normal (e.g. likes / account's median of last 10). If an account has fewer than 5 posts, keep only those at 2x or more its typical.
- Weekly output feeds `platforms/<p>/outliers.md`; note the hook pattern and format.

## 5. Uncertain items to verify
1. Whether like_count/reply_count are returned for other users' posts in Threads keyword_search and profile_posts. Test with a real token.
2. Whether `threads_profile_discovery` and `threads_keyword_search` get approved for our use case (and the exact App Review steps).
3. Current X pay-per-use numbers and caps (sources disagree on 2M vs 3M reads/month); irrelevant unless budget changes.
4. Stability of `min_faves` etc. on X web search (unofficial).
5. Current LinkedIn search filter names.
