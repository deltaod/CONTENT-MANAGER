# X specs

Labels follow PLATFORM.md. Where sources disagree, both are shown and marked "verify". help.x.com and business.x.com blocked my tools (403), so the official numbers here come from X's developer docs and open-source config.

## Characters
| Item | Limit | Label |
|---|---|---|
| Post, free account | 280 weighted characters | [Official, undated](https://docs.x.com/fundamentals/counting-characters) |
| Post, Premium (long post) | 25,000 characters | [Vendor, 2026-10-23](https://posteverywhere.ai/help/platforms/x-character-limits), [Vendor, undated](https://support.buffer.com/article/561-using-twitter-with-buffer) |
| Long post, timeline view | First 280 characters, then "Show more" | [Vendor, undated](https://support.buffer.com/article/561-using-twitter-with-buffer) |
| Basic tier long posts | Buffer lists Basic as included | [Vendor, undated](https://support.buffer.com/article/561-using-twitter-with-buffer). verify |
| Article | Premium. No length limit stated in sources I opened | [Press, 2026-01-07](https://ppc.land/x-opens-articles-to-all-premium-users-ending-exclusive-pricing-tier/) |

## How characters count
| What | Counts as | Label |
|---|---|---|
| Latin letters, numbers, punctuation | 1 each | [Official, undated](https://docs.x.com/fundamentals/counting-characters) |
| Hindi (Devanagari) and other scripts up to U+10FF | 1 per code point. A vowel sign is its own code point | [Official, config v3](https://github.com/twitter/twitter-text/blob/master/config/v3.json) |
| Emoji | 2 each | [Official, undated](https://docs.x.com/fundamentals/counting-characters) |
| Chinese, Japanese, Korean | 2 each | [Official, undated](https://docs.x.com/fundamentals/counting-characters) |
| Any URL | 23, however long (wrapped by t.co) | [Official, undated](https://docs.x.com/fundamentals/counting-characters), [Official, config v3](https://github.com/twitter/twitter-text/blob/master/config/v3.json) |
| Attached media | 0 | [Official, undated](https://docs.x.com/fundamentals/counting-characters) |
| Auto @mentions at the start of a reply | 0. Mentions you type count normally | [Official, undated](https://docs.x.com/fundamentals/counting-characters) |
| Hashtags | Count normally, including # | [Official, undated](https://docs.x.com/fundamentals/counting-characters) |

Tip: a post with one link has 257 characters left for text (280 minus 23).

## Images
| Item | Spec | Label |
|---|---|---|
| Formats | JPG, PNG, GIF, WEBP | [Official, undated](https://docs.x.com/x-api/media/quickstart/best-practices) |
| Max file size, image | 5 MB | [Official, undated](https://docs.x.com/x-api/media/quickstart/best-practices) |
| Max file size, GIF | 15 MB, 1280 x 1080 or smaller, 350 frames or fewer | [Official, undated](https://docs.x.com/x-api/media/quickstart/best-practices) |
| Max pixels | 8192 x 8192 | [Vendor, undated](https://support.buffer.com/article/561-using-twitter-with-buffer) |
| Media per post | Up to 20 photos and videos (since 2026-11-12). Older docs and tools say 4 images | [Press, 2026-11-13](https://digitaltrends.com/social-media/x-now-lets-you-share-up-to-20-photos-and-videos-in-a-single-post), [Vendor, undated](https://support.buffer.com/article/561-using-twitter-with-buffer), [Vendor, undated](https://www.ayrshare.com/docs/apis/post/social-networks/x-twitter). verify mixed photo and video in app |
| GIFs per post | 1 | [Vendor, undated](https://support.buffer.com/article/561-using-twitter-with-buffer) |
| Suggested sizes | 1200 x 675 (16:9). 1080 x 1080 (1:1). 4:5 for more feed space. Keep key content centred because previews can crop | [Vendor, 2026](https://www.heyorca.com/blog/x-twitter-media-specs-best-practices-2026). No official pixel size found |
| Article cover | 2000 x 800 (5:2) | [Vendor, undated](https://posteverywhere.ai/docs/platforms/x-twitter). verify |

## Video
| Item | Free | Premium | Label |
|---|---|---|---|
| Length, in app | 2 min 20 s | Longer. Figures differ: 125 min (API docs), 2.5 h, 4 h | [Vendor, undated](https://posteverywhere.ai/docs/platforms/x-twitter), [Vendor, undated](https://www.ayrshare.com/docs/apis/post/social-networks/x-twitter), [Official, undated](https://docs.x.com/x-api/media/quickstart/best-practices). verify |
| Length, API upload | 0.5 s to 20 min | 0.5 s to 125 min | [Official, undated](https://docs.x.com/x-api/media/quickstart/best-practices) |
| File size, API | 8 GB | 16 GB | [Official, undated](https://docs.x.com/x-api/media/quickstart/best-practices) |
| File size, common tool limit | 512 MB | 512 MB | [Vendor, undated](https://support.buffer.com/article/561-using-twitter-with-buffer) |
| Playback quality | 720p | 1080p upload and playback | [Official, undated](https://docs.x.com/x-api/media/quickstart/best-practices) |

Free accounts: the in-app limit (2:20) and API limit (20 min) disagree. Plan for 2:20 until you test it in the composer.

**Recommended encode** ([Official, undated](https://docs.x.com/x-api/media/quickstart/best-practices)):
- MP4, H.264 High Profile, AAC-LC audio, 128 kbps or more.
- 30 or 60 fps (60 max). Progressive scan, YUV 4:2:0.
- 1280 x 720 (landscape), 720 x 1280 (portrait), 720 x 720 (square). Premium can upload 1080p.
- Aspect ratio between 1:3 and 3:1. Mono or stereo only.

**For our Reels:** 1080 x 1920 vertical. Burn in captions. Under 3 minutes if aiming at Video Kickstart rules ([Press, 2026-11-01](https://www.socialmediatoday.com/news/x-launches-new-bonus-program-for-video-creators/873404/)). 2 minutes or more if you want clips made ([Press, 2026-11-10](https://www.socialmediatoday.com/news/x-adds-video-clipping/874341/)).

## Threads
| Item | Spec | Label |
|---|---|---|
| Parts per thread | 25 after the first post in scheduling tools. X's own cap not confirmed | [Vendor, undated](https://support.buffer.com/article/561-using-twitter-with-buffer), [Vendor, undated](https://posteverywhere.ai/docs/platforms/x-twitter). verify |
| Each part | Its own character limit (280 free) | [Vendor, undated](https://posteverywhere.ai/docs/platforms/x-twitter) |
| Thread and Article | Can't be combined in one publish | [Vendor, undated](https://posteverywhere.ai/docs/platforms/x-twitter) |

## Polls
- 2 to 4 options, 25 characters each, 5 minutes to 7 days. No media ([Vendor, undated](https://posteverywhere.ai/docs/platforms/x-twitter)). verify.

## Alt text
- Up to 1,000 characters per image ([Vendor, undated](https://www.ayrshare.com/docs/apis/post/social-networks/x-twitter), [Vendor, undated](https://posteverywhere.ai/docs/platforms/x-twitter)).
- Add it by clicking the image in the composer ([Vendor, undated](https://support.buffer.com/article/561-using-twitter-with-buffer)).
- House rule: 1 to 2 plain sentences. Say what the image shows and any text on it. Don't stuff keywords.

## Hashtags
- Musk, Dec 2024: hashtags aren't needed and "look ugly". The same report cites X Help advice of no more than two per post ([Press, 2024-12-17](https://www.fox5dc.com/news/hashtags-x-elon-musk-says-please-stop-using-them)).
- Buffer advises one or two relevant hashtags ([Vendor, 2026-02-24](https://buffer.com/library/twitter-timeline-algorithm/)).
- Topic feeds use Grok labels, not hashtags ([Press, 2026-04-22](https://techcrunch.com/2026/04/22/hands-on-with-xs-new-ai-powered-custom-feeds/)).
- House rule: 0 by default. At most 1, and only for a live event tag people actually follow. Disclosure tags such as #ad don't count toward this.

## Labels in the composer
- Paid Partnership: flag icon in composer, or add after posting ([Press, 2026-03-02](https://techcrunch.com/2026/03/02/x-ads-paid-partnership-labels-for-creators-so-they-can-ditch-the-hashtags/)).
- Made with AI: same flag menu, reported live on web from 2026-03-02 ([Press, 2026-03-02](https://piunikaweb.com/2026/03/02/x-twitter-made-with-ai-paid-partnership-labels-live/)). verify.

Last checked: 2026-11-26
