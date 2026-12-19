# X research sources

Where to look for X news and trends. "Opened" means I loaded it on 2026-11-26. x.com, help.x.com, business.x.com and blog.x.com blocked my tools (403), so those are listed but not opened. Open them in a normal browser.

## Official
| Source | URL | Good for | Opened |
|---|---|---|---|
| X recommendation algorithm repo (xai-org) | https://github.com/xai-org/x-algorithm | The real ranking code, weights and the dated "Notable Updates" list. Check the README monthly. | Yes |
| Repo change docs | https://github.com/xai-org/x-algorithm/tree/main/docs | Write-ups of single ranking changes (for example the mutual reply boost) | Yes (one doc) |
| Ranking weights file | https://github.com/xai-org/x-algorithm/blob/main/home-mixer/params/param.rs | Current default weights per action | Yes |
| X developer docs: counting characters | https://docs.x.com/fundamentals/counting-characters | Character weighting, URL = 23 | Yes |
| X developer docs: media | https://docs.x.com/x-api/media/quickstart/best-practices | Image and video file limits, encode settings | Yes |
| twitter-text config | https://github.com/twitter/twitter-text/blob/master/config/v3.json | Exact character weights by Unicode range | Yes |
| X Help Center | https://help.x.com | Premium features, rules, policies (paid partnerships, synthetic media) | No (403) |
| X Business | https://business.x.com | Ad specs, X's own marketing tips | No (403) |
| X Engineering blog | https://blog.x.com/engineering | Deep technical posts (rare) | No (403) |
| Under the Hood tool | https://x.com/i/jf/under_the_hood | Your own account's reach labels | No (needs login) |
| Accounts to follow on X | @XEng, @XCreators, @XBusiness, @nikitabier (head of product), @elonmusk | First word on changes, often only posted there | No (x.com blocked) |
| FTC endorsement guide (US) | https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking | Ad disclosure rules | Yes |
| ASCI influencer rules (India) | https://www.ascionline.in/social/dos-dont/ | Ad disclosure rules | Yes |

## Researchers and newsletters
| Source | URL | Good for | Opened |
|---|---|---|---|
| Nieman Lab | https://www.niemanlab.org | Links and reach for publishers, data-led pieces | Yes (2 articles) |
| App reverse-engineers on X: Nima Owji, Aaron Perris (@aaronp613), Radu Oncescu, @Iorel_X | via x.com | Early sightings of tests before launch. Treat as "testing" or "rumoured" until X confirms | No. Seen cited in SocialBee's roundup |
| Under the Hood / repo watchers | https://github.com/xai-org/x-algorithm/commits/main | See what changed in code each week | Yes (latest commit 2026-11-25) |

## Press
| Source | URL | Good for | Opened |
|---|---|---|---|
| Social Media Today, X topic | https://www.socialmediatoday.com/topic/twitter/ | Fastest reliable feed of X feature news. Best single daily check | Yes |
| TechCrunch | https://techcrunch.com | Bigger launches, policy and legal context | Yes (5 articles) |
| Engadget | https://www.engadget.com | Feature launches and creator money | Yes (3 articles) |
| Digital Trends | https://www.digitaltrends.com | Creator payout explainers | Yes (2 articles) |
| Tubefilter | https://www.tubefilter.com | Creator monetisation | Yes |
| PPC Land | https://ppc.land | Ad and algorithm analysis, quotes from X staff | Yes (2 articles) |
| IBTimes UK | https://www.ibtimes.co.uk | Covered the Oct 2026 read-time change | Yes |
| India: LiveLaw | https://www.livelaw.in | X vs Government of India court cases | Yes |
| India: ETV Bharat, Digit, Buzzincontent | https://www.etvbharat.com, https://www.digit.in, https://www.buzzincontent.com | India rules, prices, India creator news | Yes |

## Tools and vendors (commercial, label as [Vendor])
| Source | URL | Good for | Opened |
|---|---|---|---|
| Buffer resources | https://buffer.com/resources/x-premium-review/ | Large data studies (Premium vs free, formats) | Yes |
| Buffer algorithm guide | https://buffer.com/library/twitter-timeline-algorithm/ | Plain summary plus their data | Yes |
| Buffer help | https://support.buffer.com/article/561-using-twitter-with-buffer | Practical limits (threads, media, long posts) | Yes |
| SocialBee X updates | https://socialbee.com/blog/x-updates-news/ | Monthly list of X changes with links to original posts | Yes |
| PostEverywhere docs | https://posteverywhere.ai/docs/platforms/x-twitter | Poll, thread, media, alt-text limits | Yes |
| Ayrshare docs | https://www.ayrshare.com/docs/apis/post/social-networks/x-twitter | API-level limits | Yes |
| Typefully blog | https://typefully.com/blog | Writing and long-post advice. Some posts are old | Yes (2024 post) |
| Fedica | https://fedica.com/blog/how-to-find-use-x-twitter-analytics-guide/ | Where analytics live, export status | Yes |
| Brand24 | https://brand24.com/blog/twitter-analytics/ | Metric definitions | Yes |
| HeyOrca | https://www.heyorca.com/blog/x-twitter-media-specs-best-practices-2026 | Image and video sizes, monthly X news page | Yes |
| Hypefury, Hootsuite, Sprout Social | https://hypefury.com, https://blog.hootsuite.com, https://sproutsocial.com/insights/ | Tactics and benchmarks | Hootsuite blocked (403). Others not opened |

## Community
| Source | URL | Good for | Opened |
|---|---|---|---|
| Hacker News search for "x algorithm" | https://hn.algolia.com/?q=x%20algorithm | Engineers reading the repo | No |
| Reddit r/Twitter | https://www.reddit.com/r/Twitter/ | User reports of bugs and tests. Low reliability | No |

## Weekly scan (house routine, 10 minutes)
1. Social Media Today X topic page.
2. The repo README "Notable Updates" and the last week of commits.
3. @nikitabier and @XCreators on X.
4. SocialBee monthly roundup, at month end.
5. For India: LiveLaw "X Corp" and MeitY news.
Log anything new in updates-log.md with a status.

Last checked: 2026-11-26
