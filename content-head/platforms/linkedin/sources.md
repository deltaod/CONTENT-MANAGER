# LinkedIn research sources

Where to look for LinkedIn news and trends, and what each source is good for. Every source below was opened on 2026-11-26 unless marked. Labels as in [PLATFORM.md](PLATFORM.md).

**Trust order:** Official > Research (LinkedIn staff papers) > Press > Vendor/analyst. A vendor number is a lead, not a fact, until a second source agrees.

## 1. Official (LinkedIn)

| Source | URL | Good for |
|---|---|---|
| LinkedIn Pressroom | https://news.linkedin.com | Launch announcements with regions and status (test vs live). Check the FAQ at the bottom; it can differ from the main text |
| LinkedIn Engineering blog, Feed | https://www.linkedin.com/blog/engineering/feed/engineering-the-next-generation-of-linkedins-feed | How ranking actually works (signals, model inputs). Most reliable source on the algorithm |
| Engineering: Profile Relevance (2026-11-09) | https://www.linkedin.com/blog/engineering/feed/profile-relevance-boosting-feed-relevance-with-llms-at-linkedin | Out-of-network recommendation, profile and topic matching |
| Engineering: dwell time (2020-05-12) | https://www.linkedin.com/blog/engineering/feed/understanding-feed-dwell-time | Definition of dwell and skip |
| LinkedIn Help Center | https://www.linkedin.com/help/linkedin | Specs, limits, analytics definitions, export steps. Some pages are years old; check "last updated" |
| LinkedIn Marketing Blog | https://www.linkedin.com/business/marketing/blog | Company page and B2B guidance, LinkedIn's own research summaries |
| Hari Srinivasan, CPO (LinkedIn posts) | https://www.linkedin.com/posts/hsrinivasan1_we-are-not-slowing-down-on-reducing-ai-slop-share-7527062264584245249-710j/ | First word on feed, AI slop, comment changes. Follow his profile |
| Tim Jurka, VP Engineering | quoted in https://www.socialmediatoday.com/news/linkedin-exec-offers-insight-into-the-battle-against-ai-slop/832576/ | How detection systems work |
| Sam Corrao Clanon, creator product lead | quoted in https://www.socialmediatoday.com/news/linkedin-details-new-creator-insights-options/873675/ | Creator analytics and dashboard changes |
| Microsoft quarterly earnings | coverage: https://socialmediatoday.com/news/linkedin-increases-user-time-members-and-creator-ads/873266 | Member count, time spent, video and creator ad growth (each quarter; LinkedIn revenue is no longer a separate line) |

## 2. Research papers (LinkedIn staff)

| Source | URL | Good for |
|---|---|---|
| Feed-SR sequential ranker (arXiv 2602.12354, CIKM 2026) | https://arxiv.org/html/2602.12354 | What the ranker predicts (long dwell, contributions), deployment status |

## 3. Researchers and newsletters

| Source | URL | Good for | Caution |
|---|---|---|---|
| Richard van der Blom, Algorithm Insights | https://www.richardvanderblom.com/ | Largest independent LinkedIn dataset (site claims 1.3M+ posts). Format, link, Page vs profile findings | Full report is paid; numbers reach us second-hand. Correlation, not cause |
| Ritchie Pettauer (Nov 2026 update summary) | https://pettauer.net/en/linkedin-company-pages-in-2026-what-the-november-algorithm-update-shows/ | Clear write-up of van der Blom's company page findings | Second-hand |
| Melanie Goodman substack | https://melaniegoodmanlinkedinconsultant.substack.com/p/linkedin-algorithm-2026-reach-topic-authority | Practitioner summary of 2026 report | Mixes sources; part paywalled |
| Lindsey Gamble | https://www.lindseygamble.com | Creator-economy feature tracking across platforms, incl. LinkedIn tests | Not LinkedIn-specific |

## 4. Press

| Source | URL | Good for |
|---|---|---|
| Social Media Today, LinkedIn tag | https://www.socialmediatoday.com/topic/linkedin/ | Fastest reliable coverage of every LinkedIn test and launch. Check weekly |
| PPC Land | https://ppc.land | Detailed reads of LinkedIn announcements vs Help pages; spots gaps and conflicts |
| Tubefilter | https://www.tubefilter.com | Creator monetization angle |
| Blog du Modérateur (French) | https://www.blogdumoderateur.com | European angle on tests |
| TechCrunch | https://techcrunch.com | Bigger launches (not opened in this pass) |

India press: Indian business press covers LinkedIn India milestones (for example, 100M members in Feb 2023: https://telanganatoday.com/linkedin-crosses-100-million-members-in-india-its-2nd-largest-market). No India-specific LinkedIn trend source was found. **gap**

## 5. Tools and vendors (their own data)

| Source | URL | Good for | Caution |
|---|---|---|---|
| AuthoredUp | https://authoredup.com/blog/best-performing-content-on-linkedin | Format multipliers vs each profile's median (3M+ posts); post length; character limits (https://authoredup.com/blog/linkedin-character-limit) | Personal profiles only; sells a LinkedIn tool |
| Metricool LinkedIn study 2026 | https://metricool.com/press-release-linkedin-study-2026/ | Pages vs profiles, formats, "invisible interactions" (673,658 posts) | Two-month windows only |
| Buffer best time to post | https://buffer.com/resources/best-time-to-post-on-linkedin/ | Timing by local time zone (4.8M posts) | Buffer users only |
| Ordinal link study | https://www.tryordinal.com/blog/linkedin-link-penalty-study | Link penalty by account type | Undated; sample size not stated |
| Brandwatch hashtags | https://www.brandwatch.com/blog/linkedin-hashtags/ | Hashtag behaviour changes | Dated 2024-12-02 |
| Taplio on Shield wind-down | https://taplio.com/blog/shield-alternatives | Note: Shield (LinkedIn analytics tool) is winding down per its founders, citing Google and LinkedIn | Written by a competitor; Shield's own page could not be opened **verify** |

## 6. Community

| Source | Good for | Caution |
|---|---|---|
| LinkedIn staff profiles (Srinivasan, Jurka, Corrao Clanon, design lead Sarah Alpern) | Early signals before press | Posts lack dates when scraped; screenshot and date them |
| Comment sections under staff posts | Who already sees a test, and where | Anecdotal |
| Your own analytics exports | The only data that fits your audience | Small samples; compare to your own median |

## Weekly routine (15 minutes)

1. Social Media Today LinkedIn tag: scan the week. [Inference]
2. LinkedIn Pressroom: any new post? Read the FAQ for regions.
3. Srinivasan's profile: any feed or creator change?
4. Log anything new in [updates-log.md](updates-log.md) with status and region.
5. Re-check any **verify** item that a new source now confirms.
