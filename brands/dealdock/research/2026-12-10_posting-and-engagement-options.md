# Posting and engagement options: Threads, X, LinkedIn (researched 10 Dec 2026)

Scope: official APIs, browser/computer-use automation risk, free tools, read-only browsing. Nothing was signed up for or posted. Items marked **UNVERIFIED** could not be confirmed on a primary page; check before relying on them. Several vendor blogs are used only where flagged as secondary.

---

## 1. THREADS

### Official API (Meta Threads API)
- Capabilities listed in Meta's docs: publishing single posts and carousels, retrieving media/profiles, managing replies, mentions, insights, webhooks, keyword search. Source: https://developers.facebook.com/docs/threads
- Post limit: "Threads profiles are limited to 250 API-published posts within a rolling 24-hour period" (a carousel counts as one). Replies: 1,000 per rolling 24h. Deletions: 100 per 24h. Source: https://developers.facebook.com/docs/threads/overview
- Rate-limit formula: "Calls within 24 hours = 4800 * Number of Impressions" (min 10 impressions). Source: https://developers.facebook.com/docs/threads/overview
- Permissions named in the get-started page: threads_basic, threads_content_publish, threads_manage_replies, threads_read_replies, threads_manage_insights. Needs "A Meta app created with the Threads use case." Source: https://developers.facebook.com/docs/threads/get-started
- App Review: "each permission must first be approved through the App Review process, and your app must be published" for users other than testers. Testers (added under App roles as Threads Tester) can grant permissions at any time. Source: https://developers.facebook.com/docs/threads/get-started . Implication: our own account added as a Tester should be able to publish without review (the page does not say this outright; **UNVERIFIED** for production use, test it).
- Business verification: the Threads use-case page lists business verification before publishing the app; access verification gives admins 60 days to complete it. Meta's docs give no review turnaround figure. Sources: https://developers.facebook.com/docs/development/create-an-app/threads-use-case , https://developers.facebook.com/docs/development/release/access-verification/
- Manage replies on our own posts: hide/unhide top-level replies via `/manage_reply`. Source: https://developers.facebook.com/docs/threads/reply-management . Replying to others' posts: the reply-management page only documents our own posts; replying to other people's posts through the API is **UNVERIFIED** (the docs fetched do not state it either way).
- Keyword search: needs `threads_keyword_search`. Without approval "the search is performed only on posts owned by the authenticated user"; after approval public posts are searchable. Limit 2,200 queries per rolling 24h. Source: https://developers.facebook.com/docs/threads/keyword-search
- Like, repost/quote, follow, DM: not listed in the Threads API capability list. Source: https://developers.facebook.com/docs/threads . So: no via API.
- Price: no price shown in the Threads docs fetched (API appears free). Source: https://developers.facebook.com/docs/threads
- Already in use: DealDock's Telegram bot publishes to Threads via Meta's API (see project CLAUDE.md).

### Browser automation / computer use: ToS and reports
- Meta Terms of Service 3.2: "You may not access or collect data from our Products using automated means (without our prior permission)." Applies even when logged in. Source: https://www.facebook.com/terms?locale=en_US
- Threads/Instagram supplemental terms page could not be read (returned only a heading): https://help.instagram.com/769983657850450 . No Threads-specific wording quoted.
- Real incident, Oct 2026: Meta wrongly suspended the No Kings Coalition Instagram account for about 90 minutes after what Meta's Andy Stone said was a tool linked to Anthropic's Claude reading "profiles, posts, and hashtags far faster than a person would, in short, intense bursts", which looked like bot traffic. Tool not named; not confirmed as Claude in Chrome. Source: https://thenextweb.com/news/meta-claude-no-kings-instagram-suspension (also https://www.eweek.com/news/meta-claude-no-kings-instagram-suspension/ , not directly readable).
- 2026 reports of "automation" restrictions: a developer forum thread about a Meta Business Portfolio restricted for automation that "mimics human activity", appeal denied (ads-side, not Threads posting). Source: https://developers.facebook.com/community/threads/1438234438064193/ . Meta's AI moderation also wrongly disabled some Threads accounts in 2026: https://www.emarketer.com/content/meta-s-automated-moderation-wrongfully-restricts-instagram--threads-accounts . Anecdotal.
- No source found stating Playwright/computer use on Threads specifically is banned or allowed beyond the general automated-means clause.

Risk (honest, our judgment from the above):
- Post (human-approved, one at a time, via browser): medium-low. The API is available and free, so there is no reason to take it.
- Comment/reply: medium (one at a time) to high (bulk).
- Like: medium. Follow: medium-high. DM: not on Threads via API; browser DM is not applicable or high.
- Bulk/unattended any action: high. Meta scores behaviour (speed, bursts), not tool name.

### Read-only with a spare logged-in account
- Meta ToS 3.2 bars automated collection "without our prior permission" even when logged in. Source: https://www.facebook.com/terms?locale=en_US
- Risk: low if a human browses by hand; medium if an agent drives the browser (speed/burst pattern, see No Kings incident above); high for scraping. Prefer the official keyword-search endpoint for research (see above).

---

## 2. X (TWITTER)

### Official API (pay-per-use is the self-serve model)
- Pricing page (official): Post create $0.015 per request; Post create with URL $0.200; Post create (summoned) $0.010; DM interaction create $0.015; User interaction create $0.015; Interaction delete $0.010; Bookmark $0.005. Reads per resource: Posts $0.005, Users $0.010, DM events $0.010, Following/followers $0.010, Likes $0.001, Owned reads $0.001. Source: https://docs.x.com/x-api/getting-started/pricing.md
- No free tier on that page. Free credits: "$20 in X API credits" after saving a card and a first purchase; first auto-recharge matched up to $50. Pay-per-use cap "3 million Post reads per monthly billing cycle"; you can set a spend limit. Source: https://docs.x.com/x-api/getting-started/pricing.md . (Third-party guides say the free tier is gone for new developers and give a $10 voucher; secondary, https://opentweet.io/x-api-pricing . Another source says write prices took effect 20 Apr 2026, unconfirmed.)
- Price per like/follow/repost is not named on the pricing page; the closest is "User interaction create" $0.015. **UNVERIFIED** mapping. Like/follow create endpoints still listed on pay-per-use in the overview: https://docs.x.com/x-api/overview
- Replies via API are restricted: announced 23 Feb 2026, a reply through POST /2/tweets is blocked unless the original author has mentioned or quoted your account; applies to all self-serve tiers incl. pay-per-use. Sources: https://piunikaweb.com/2026/02/24/x-api-blocks-automated-spam-replies/ , https://roboin.io/article/en/2026/02/24/x-limits-api-based-automated-replies-to-combat-engagement-farming/ (secondary; the official changelog https://docs.x.com/updates/changelog dates it differently, May 2026). Replying to comments on our own posts and to posts that @mention us should still work (secondary: https://opentweet.io/how-to/fix-x-api-reply-restriction ).
- Quote-posting: "Quote-posting (using the `quote_tweet_id` parameter) requires an Enterprise plan." Source: https://docs.x.com/x-api/posts/create-post
- Create post fields (text, media, thread by replying to own post, reply settings): https://docs.x.com/x-api/posts/create-post
- Read mentions, search: reads are billed per resource (see pricing above); search has no listed price (counts endpoints $0.005 recent / $0.010 all). Source: https://docs.x.com/x-api/getting-started/pricing.md
- Approval time: self-serve developer console with card; no manual review mentioned on the pricing page. Rate limits per endpoint were not retrieved (**UNVERIFIED**).
- Rough cost for DealDock: 1 post/day = about $0.45/month; own-data reads at $0.001 each. Cheap.

### Automation rules and ToS
- X developer guidelines: "Non-API automation (scraping, browser automation) results in permanent suspension." Automated accounts rule: "No scraping, browser automation, or unofficial methods. Violations result in permanent suspension." Source: https://docs.x.com/developer-guidelines.md
- Same page: "Likes must be directly initiated by the authenticated user" (no auto or bulk liking); "No bulk, aggressive, or automated following"; replies "Only if user engaged first"; "These activities will get your app suspended or permanently banned. There are no exceptions." Source: https://docs.x.com/developer-guidelines.md
- Help-centre automation rules (could not be opened, 403, but appear in search results as updated April 2026): https://help.x.com/en/rules-and-policies/x-automation
- Human-approved and one at a time: still "browser automation" by the letter of the clause, because the clause bans the method, not the volume.
- No specific 2025-2026 named-account ban story for Claude/computer use on X was found in this research.

Risk per action via browser/computer-use on X:
- Post: medium (the clause says permanent suspension for browser automation; enforcement of low-volume, human-paced posting is uncertain; but the API costs about 1.5 cents, so no reason).
- Reply/comment: high (reply rules are the strictest; API itself restricts it).
- Like: high (explicitly "directly initiated" by the user). Follow: high. DM: high.
- Bulk/unattended: very high.

### Read-only with a spare logged-in account
- Developer guidelines: "No scraping, browser automation, or unofficial methods" - reading by agent is covered. Source: https://docs.x.com/developer-guidelines.md
- Risk: low for a human reading by hand on a spare account; medium-high if an agent drives it or scrapes. Use API reads (about $0.005 per post) instead.

---

## 3. LINKEDIN

### Official API
- Personal profile, self-serve: add the "Share on LinkedIn" product in the Developer Portal to get `w_member_social` ("Required to create a LinkedIn post on behalf of the authenticated member"). Supports text, article/URL, image and video shares via /v2/ugcPosts. Rate limit: Member 150 requests per day, Application 100,000 per day (UTC). Source: https://learn.microsoft.com/en-us/linkedin/consumer/integrations/self-serve/share-on-linkedin
- Comments API: create/read/edit/delete comments, including nested replies. Permission table lists `w_member_social_feed` ("Post, comment, and react on posts on behalf of an authenticated member") and `w_organization_social_feed` for pages. Image in an inline comment is not supported; a 429 "creation rate limit exceeded for member" applies per minute. Source: https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/comments-api
- A community report shows 403 errors when trying to comment or like with only w_member_social on a self-serve app, suggesting commenting is not truly self-serve. Source: https://community.make.com/t/403-permissions-error-linkedin-repost-like-commenting/88270 (anecdotal; **UNVERIFIED**).
- Company page: needs Community Management API. "Our Community Management APIs are only available to registered legal organizations for commercial use cases only"; business email (personal emails fail), legal name, address, website, privacy policy; a super admin of the Page must verify the app. Development tier first, then a Standard-tier application with a screen recording. Rejected apps cannot reapply; you must create a new app. No review turnaround stated. Source: https://learn.microsoft.com/en-us/linkedin/marketing/community-management-app-review
- Like, repost, follow, DM, keyword search of others' posts: reactions API exists (https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/reactions-api) but is under the Community Management permissions; `r_member_social_feed` (reading) is "Restricted... granted to select developers only". DM and follow are not offered in the self-serve APIs reviewed. Keyword search of public posts: not offered. Source: https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/comments-api
- Price: no API fee shown in the docs fetched.

### Automation rules and ToS
- LinkedIn Help, "Prohibited software and extensions": "we don't permit the use of unauthorized third party software, including "crawlers", bots, browser plug-ins/extensions" "or AI agents that copy data, modify the appearance of, or automate activity on LinkedIn's website." Such tools include ones "Performing actions on LinkedIn automatically or via your interaction with the tool." Source: https://www.linkedin.com/help/linkedin/answer/a1341387
- User Agreement 8.2 (Don'ts): "Use bots or other unauthorized automated methods to access the Services" (covers automated messaging, likes, shares); "Overlay or otherwise modify the Services or their appearance". Section 3.4: "LinkedIn reserves the right to restrict, suspend, or terminate your account if you breach this Contract." Source: https://www.linkedin.com/legal/user-agreement
- Automated-activity help page (suspension and re-enabling by removing the automation software): https://www.linkedin.com/help/linkedin/answer/90586
- Reports: vendor blogs claim extension-based automation restriction rates of roughly 23% to 40% within 90 days; unverified and from vendors with a commercial interest. Sources: https://www.zeliq.com/blog/linkedin-automation-2026 , https://dev.to/dspv/how-does-linkedin-detect-automation-complete-detection-guide-2026-4pgf , https://cleverly.co/blog/why-linkedin-automation-tools-get-your-account-banned-and-what-to-do-instead . No named case of a Claude/computer-use LinkedIn ban was found.

Risk per action via browser/computer-use on LinkedIn (our judgment):
- Post: medium-high (the policy names "AI agents" explicitly; a personal profile is exposed). Use the API instead (self-serve).
- Comment/reply: high (the main thing LinkedIn detects; "automate activity").
- Like: high. Follow/connect: very high. DM: very high.
- Bulk/unattended: very high, and a restriction hits the founder's personal profile, not just a brand page.

### Read-only with a spare logged-in account
- Policy bars tools that "copy data" and bots accessing the Services (above). A human reading by hand is fine. Agent-driven reading or scraping: high risk of restriction on the account, and a spare account is the one that gets flagged (new, no history). Source: https://www.linkedin.com/help/linkedin/answer/a1341387

---

## 4. FREE / OPEN-SOURCE TOOLS THAT USE OFFICIAL APIs

- Postiz: open source (AGPL-3.0), self-hostable, supports X, LinkedIn, LinkedIn Page and Threads via OAuth. Notes in its platform docs: LinkedIn comments text-only; X "who can reply" settings; thread parts. No engagement/auto-reply features listed. Hosted plans reported from about $29/month for 5 channels (secondary); self-host needs about 4 GB RAM and your own server cost. Sources: https://docs.postiz.com/general/platforms/overview.md , https://www.hostinger.com/applications/postiz , https://railway.com/deploy/postiz-social-scheduler (cost estimate secondary).
- Buffer free plan: up to 3 channels, 10 scheduled posts per channel; includes X, LinkedIn, Threads; free plan allows one scheduled thread per channel. Source: https://support.buffer.com/article/595-features-available-on-each-buffer-plan . No engagement automation.
- Mixpost: open-source claim and Threads support NOT confirmed in this research (**UNVERIFIED**). Comparison page: https://www.blotato.com/blog/mixpost-vs-postiz
- n8n: built-in LinkedIn node supports only "create post"; comments and other actions need the HTTP Request node with the same LinkedIn credentials. No official Threads node found; X node exists (operations not confirmed); Threads via HTTP Request to Meta's API. Sources: https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.linkedin/ , https://n8n.io/integrations/linkedin/and/twitter , https://nordflux.de/en/insights/automating-social-media-with-n8n-what-linkedin-can-do-and-instagram-cant
- Metricool (paid, noted for limitations by platform): LinkedIn inbox sync of messages and follow/unfollow, Threads edit/polls, X multi-account. Source: https://help.metricool.com/api-limitations-per-social-network-n7zlr.md
- Character limits for planning: LinkedIn post 3,000 and comment 1,250; X 280; Threads 500. Source: https://docs.upload-post.com/resources/character-limits (secondary).
- None of these tools bypass the platform rules: replying to other people's posts on X is blocked at the API level for everyone; LinkedIn company-page API access needs the legal-entity approval for everyone.

---

## 5. WHAT THE EVIDENCE SUPPORTS (recommended setup)

1. Threads: keep the existing Meta API bot for posting (free). Add `threads_manage_replies` and `threads_read_replies` for our own comments, and `threads_keyword_search` for research once approved. Own account as Tester needs no review for testing. Replies to others: prepare drafts, a human sends them in the app.
2. X: API for posts and replies to our own thread comments and to mentions, at $0.015 per post; no browser automation. Replies to other people are API-blocked and browser automation is banned by clause; a human sends them by hand using drafts from the desk.
3. LinkedIn: personal profile posts via the self-serve Share on LinkedIn product (150 requests per day cap), which is the only low-risk automated path. Company page API needs a legal-entity application (business email, Page super admin, screencast) with unknown turnaround. Comments and replies by a human, with drafts prepared by Claude. No Claude-in-Chrome or Playwright on LinkedIn; its policy names "AI agents".
4. Computer use / browser agents: use only for read-only research by a human-paced agent on a spare account, if at all, and expect it to violate the letter of X and LinkedIn terms. The Meta/No Kings incident shows speed alone triggers bot flags.
5. Scheduler: Postiz self-hosted or Buffer free for scheduling if the desk wants a calendar; they add no engagement capability the APIs do not already give.

Open items to confirm directly: X per-endpoint rate limits and like/follow write prices; Threads reply-to-others via API; LinkedIn comment permission on self-serve apps; Meta review turnaround; Mixpost status.
