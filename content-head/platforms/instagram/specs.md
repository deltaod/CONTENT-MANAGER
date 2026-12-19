# Instagram specs (Nov 2026)

Labels as in `PLATFORM.md`. Instagram does not publish one official spec sheet for organic posts; many numbers below come from vendor guides. Anything marked verify: test in the app before a big post.

## Sizes and aspect ratios

| Placement | Ratio | Pixels | Notes | Source |
|---|---|---|---|---|
| Feed portrait (default pick) | 4:5 | 1080 x 1350 | Buffer calls it the recommended feed size. | [Vendor], 2026-03-17, https://buffer.com/resources/instagram-image-size/ |
| Feed tall | 3:4 | 1080 x 1440 | Matches the grid tile, so no grid crop. | [Vendor], 2026-03-17, Buffer |
| Feed square | 1:1 | 1080 x 1080 | | [Vendor], Buffer |
| Feed landscape | 1.91:1 | 1080 x 566 | Weak on mobile; avoid. | [Vendor], Buffer |
| Profile grid tile | 3:4 | (crop) | Grid went rectangular in Jan 2025. Every post is centre-cropped to 3:4 on the grid; full post shows when opened. | [Press], 2025-01-23, https://petapixel.com/2025/01/23/instagram-swaps-square-profile-grids-for-rectangles/ (rectangle); [Vendor], 2025-12-30, https://www.kapwing.com/resources/instagrams-new-grid-layout-size-and-dimensions-2025/ (3:4) verify ratio, no official number opened |
| Reels | 9:16 | 1080 x 1920 | 720 px wide is a stated minimum; above 1080p does not help. | [Vendor], 2026-09-18, https://www.hopperhq.com/blog/instagram-reel-size/ |
| Stories | 9:16 | 1080 x 1920 | Leave about 250 px clear top and bottom. | [Vendor], Buffer |
| Reel cover | 9:16 full, shown 3:4 on grid | 1080 x 1920 | Grid crop to 1080 x 1440 cuts about 240 px top and 240 px bottom. Keep title in the centre band. | [Vendor], 2026-09-18, Hopper |
| Carousel | first slide sets the shape | 1080 x 1350 or 1080 x 1440 | Keep all slides the same ratio; crop yourself. | [Vendor], Buffer |
| Profile photo | 1:1, shown as circle | 320 x 320 | Keep subject centred. | [Vendor], Buffer |
| Long-form "Features" (test) | horizontal | not published | US test only. | [Press], 2026-10-27, https://www.androidheadlines.com/2026/10/instagram-features-tests-90-minute-long-form-videos.html |

**Practical choice (ours):** make feed images and carousels at **1080 x 1440 (3:4)** if the grid look matters, or **1080 x 1350 (4:5)** if you also run them as ads (check 3:4 support in Ads Manager first). Keep key content inside the central 3:4 area of every 4:5 or 9:16 frame.

## Safe zones for 9:16 (Reels, Stories)

Meta publishes margins for **ads** only; there is no official organic number. Use the ad margins as a safe default. ([Vendor], 2026-09-18, Hopper, citing Meta's 9:16 safe-zone guidance) verify on device.

| Zone (1080 x 1920) | Keep clear | Why |
|---|---|---|
| Top | 14%, about 270 px | profile name, close button |
| Bottom | 35%, about 670 px | caption, audio, CTA |
| Right side, lower part | about 230 px wide, up to 40% height | like / comment / share / send rail |
| Left and right edges | 6%, about 65 px each | cropping on different phones |
| Ads with disclaimers | bottom 40% | extra disclaimer text |

Centred safe box is about 950 x 980 px. Put captions/subtitles just above the bottom 35%, not at the very bottom. Also keep the title inside the 3:4 centre crop so the grid cover works.

## Lengths and limits

| Item | Limit | Source |
|---|---|---|
| Reel (recorded/edited in app) | 3 s to 3 min | [Official], 2026, https://about.instagram.com/blog/tips-and-tricks/how-to-make-instagram-reels ; [Press], 2025-01-18, https://www.socialmediatoday.com/news/instagram-officially-expands-reels-length-3-minutes/737766/ |
| Reel (uploaded file) | Vendor reports up to 15 min, some accounts 20 min; some accounts capped at 90 s | [Vendor], 2026-09-18, Hopper verify |
| Reel file size | 4 GB | [Vendor], Hopper verify |
| Story video | 60 s per clip; longer gets trimmed or split | [Vendor], 2026-02-27, https://www.kapwing.com/resources/how-to-post-60-second-instagram-story/ verify |
| Story edit window | 15 min after posting (text, music, stickers, drawings) | [Press], 2026-11-19, https://petapixel.com/2026/11/19/you-can-edit-stories-on-instagram-now/ |
| Carousel | up to 20 items, photo/video mix | [Press], 2024-08-08, https://www.macrumors.com/2024/08/08/instagram-20-photos-carousel-posts/ |
| Live | widely reported 4 h; not verified | verify |
| Features (long-form, test) | up to 90 min | [Press], 2026-10-26, https://www.socialmediatoday.com/news/instagram-rolls-out-limited-features-test-in-the-us/872825/ |
| Caption | 2,200 characters; about 125 characters (or 2 lines) show before "more" | [Vendor], 2026-04-17, https://www.sendible.com/insights/instagram-character-limit ; Instagram says the first two lines show before "more": [Press], 2026-08-23, https://www.socialmediatoday.com/news/instagram-stresses-the-importance-of-captions/828554/ |
| Bio | 150 characters | [Vendor], Sendible |
| Username | 30 characters | [Vendor], Sendible |
| Hashtags | **5 max** per post and Reel (caption); rolled out gradually from Dec 2025 | [Press], 2025-12-18, https://www.socialmediatoday.com/news/instagram-implements-new-limits-on-hashtag-use/808309/ ; [Press], 2025-12-19, https://www.businesstoday.in/technology/news/story/no-more-hashtag-stuffing-instagram-limits-hashtag-usage-to-just-5-per-reel-and-post-507444-2025-12-19 verify official post |
| Collaborators | up to 5 per feed post, Reel or carousel; not Stories | [Official], https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-media/collaborators.md |
| Notes | 60 characters, 24 h (3 days on posts/Reels), video note 2 s | [Vendor], 2024-06-25, https://buffer.com/resources/instagram-notes/ verify |

## Alt text
- Add it under Advanced settings when posting, or edit it later (menu path from common practice, verify in app).
- Limit is unclear: one vendor says about 100 characters recommended, 1,000 technical maximum (API). ([Vendor], 2026-04-17, Sendible) verify.
- **House rule (ours):** 1-2 plain sentences: who/what is shown, any on-image text, no hashtags.

## Cover image
- Upload a custom 1080 x 1920 cover with the title inside the central 3:4 band; Instagram also lets you change the cover after posting. ([Official], 2026, Reels guide: caption, cover, tags and location are editable after posting)
- You can adjust how a post previews on the grid. ([Press], 2025-01-23, PetaPixel, user tip) verify menu name.

## Music rules

| Account / use | What you can use | Source |
|---|---|---|
| Personal / creator accounts | Licensed music library in the app (availability varies by account type and country). | widely reported, verify in app |
| Business accounts and commercial posts | Some business accounts and post types do not get the licensed library; Meta's **Sound Collection** (royalty-free) is the safe option and is cleared for commercial use such as ads. | Help Center page did not render for us; reported via search, verify. [Vendor] guides agree. |
| Boosting or running a Reel as an ad | Use royalty-free Sound Collection tracks; Meta's Audio API offers them to replace copyrighted music before promoting. Assets carry an "ads eligible" flag. | [Official], https://developers.facebook.com/docs/instagram-platform/content-publishing/audio-api/ |
| Brand ads made from creator content | Brands can strip copyrighted music or stickers when turning creator posts into ads (Creator Marketing Hub). | [Press], 2026-09-15, https://www.socialmediatoday.com/news/meta-adds-more-creator-partnership-tools/830480/ |
| Changing music later | Replace Audio on feed posts and carousels, in-app library only; not yet Reels/Stories (reported). | [Press], 2026-07-21, https://techcrunch.com/2026/07/21/instagram-now-lets-you-swap-out-the-music-in-your-old-posts/ |
| Cross-posting | Do not assume any Instagram music licence carries to TikTok, YouTube or LinkedIn. | (ours, cautious default) |

**House rule (ours):** brand accounts use original audio, voiceover, or Sound Collection. Never export a Reel with trending licensed music and re-upload it elsewhere.

Last checked: 2026-11-26
