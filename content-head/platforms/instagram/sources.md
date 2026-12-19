# Instagram research sources

Use in this order: Official first, then Press, then Vendor. Community is for signals and questions, never for facts.
Before adding anything to `updates-log.md`, check the log so we never re-report old news.

## Labels
| Label | Meaning | Trust |
|---|---|---|
| [Official] | Instagram, Meta, Adam Mosseri (own posts), Meta developer docs | Highest. Still check the date on the page. |
| [Regulator] | Government or legal body (FTC, MeitY) | Highest for legal rules. |
| [Self-reg] | Industry body (ASCI in India) | High for India ad rules. |
| [Press] | News outlets | Good; mark "verify" if only one outlet or no official link. |
| [Vendor] | Tool company blogs and studies | Useful for specs and benchmarks; they sell things. Always "verify". |
| [Community] | Reddit, creator posts | Signals only. Never cite as fact. |

## Official
| Source | URL | Good for |
|---|---|---|
| Instagram blog (announcements) | https://about.instagram.com/blog | Launches, official guides (e.g. Reels guide), Your Algorithm |
| Instagram for Creators blog | https://creators.instagram.com/blog | Ranking and originality rules, Trial Reels, creator tools |
| Meta Newsroom | https://about.fb.com/news/ | Policy and region-specific changes (e.g. India recommendations, Nov 2026) |
| Meta Transparency Center | https://transparency.meta.com/enforcement/taking-action/lowering-distribution-of-problematic-content/ | What gets reduced distribution; recommendation guidelines |
| Meta developer docs (Instagram API insights) | https://developers.facebook.com/docs/instagram-platform/reference/instagram-media/insights | Exact metric definitions, deprecations |
| Meta developer blog | https://developers.facebook.com/blog/ | New metrics, API changes (e.g. skip rate, 2025-12-03) |
| Meta Engineering blog | https://engineering.fb.com/ | How ranking systems work (deep dives) |
| Instagram Help Center | https://help.instagram.com/ | Rules, limits, labels. Pages often render blank for fetch tools: open in a browser. Mirror: https://www.facebook.com/help/instagram/ |
| Adam Mosseri (Instagram, Threads) | https://www.instagram.com/mosseri/ , https://www.threads.net/@mosseri | Weekly Q&A, algorithm explainers, early announcements. Cite the post, or the press report of it as [Press]. |
| @creators on Instagram | https://www.instagram.com/creators/ | Tips and policy notices (e.g. hashtag cap) |
| Edits app | https://creators.instagram.com/edits/ | Edits features |

## Regulators and self-regulation
| Source | URL | Good for |
|---|---|---|
| FTC Disclosures 101 (US) | https://www.ftc.gov/business-guidance/resources/disclosures-101-social-media-influencers | US sponsorship disclosure |
| FTC Endorsement Guides Q&A | https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking | Edge cases |
| ASCI (India) | https://www.ascionline.in/ , https://www.ascionline.in/social/ | India influencer and AI-ad labelling rules |
| ASCI influencer guidelines PDF | https://www.ascionline.in/wp-content/uploads/2023/08/GUIDELINES-FOR-INFLUENCER-ADVERTISING-IN-DIGITAL-MEDIA.pdf | Labels list, timed video disclosure |
| MeitY (India) | https://www.meity.gov.in/ | IT Rules, AI content labelling law |

## Creators and newsletters
| Source | URL | Good for |
|---|---|---|
| ICYMI by Lia Haberman | https://liahaberman.substack.com/ | Weekly platform and creator-economy debrief; often first to spot Explore/UI tests |
| Link in Bio by Rachel Karten | https://substack.com/@rachelkarten | How brand social teams actually work; format and voice ideas |
| Geekout by Matt Navarra | https://geekout.substack.com/welcome | Weekly social news round-up, leaks |
| App researchers (Alessandro Paluzzi, Radu Oncescu) | search their names on Threads/X | Unreleased features found in app code. Always "rumoured" until official. |

## Press
| Source | URL | Good for |
|---|---|---|
| Social Media Today (Instagram topic) | https://www.socialmediatoday.com/topic/instagram/ | Fastest daily coverage; reports Mosseri videos. Check the page list weekly. |
| TechCrunch | https://techcrunch.com/tag/instagram/ | Confirmed launches with Meta comment |
| The Verge | https://www.theverge.com/instagram | Launches, interviews |
| PetaPixel | https://petapixel.com/ | Creator/photo-side Instagram news |
| Engadget | https://www.engadget.com/ | Launches |
| India: Business Today, Outlook India, Inc42, Social Samosa, exchange4media | https://www.businesstoday.in/technology , https://www.outlookindia.com/ , https://inc42.com/ , https://www.socialsamosa.com/ , https://www.exchange4media.com/ | India-only tests, regulation, ASCI cases |

## Tools and vendors (studies, specs)
| Source | URL | Good for |
|---|---|---|
| Buffer | https://buffer.com/resources/ | Size guides, algorithm explainers, large data studies |
| Later | https://later.com/blog/ | Instagram how-tos, UGC rules |
| Hootsuite | https://blog.hootsuite.com/ | Size guide (blocks fetch tools; open in browser), experiments |
| Metricool | https://metricool.com/ | Reels analytics, studies |
| Sprout Social | https://sproutsocial.com/insights/ | Metric definitions |
| Kapwing | https://www.kapwing.com/resources/ | Grid crop, Story/Reel length |
| Hopper HQ | https://www.hopperhq.com/blog/ | Reel specs, safe zones |
| NapoleonCat (feature tracker) | https://napoleoncat.com/blog/instagram-new-features-and-updates/ | Running list of updates; good to cross-check the log |

## Community (signals only)
| Source | URL | Good for |
|---|---|---|
| r/InstagramMarketing | https://www.reddit.com/r/InstagramMarketing/ | Reach drops, what creators are testing |
| r/Instagram | https://www.reddit.com/r/Instagram/ | Bugs, rollouts appearing for users |
| r/socialmedia | https://www.reddit.com/r/socialmedia/ | Social managers' views across platforms |
| r/InstagramReels | https://www.reddit.com/r/InstagramReels/ | Reels-specific questions |

Subreddit URLs come from directory listings; we did not open the threads. Treat any number posted there as anecdote.

**Not opened this pass (homepages listed for convenience, confirm they resolve):** The Verge, Engadget, Later, TechCrunch tag page, Meta Engineering home, MeitY, Mosseri and @creators profiles, India press homepages, Edits page, subreddits.

## Weekly radar routine (ours)
1. Social Media Today Instagram topic page (newest 2 pages).
2. about.instagram.com blog, creators.instagram.com blog, Meta Newsroom.
3. Mosseri's latest Q&A (via SMT if not watched).
4. ICYMI newsletter.
5. India press for India-only tests and ASCI/MeitY news.
6. Compare every item against `updates-log.md`. Add only new items; update status if a test went live.

Last checked: 2026-11-26
