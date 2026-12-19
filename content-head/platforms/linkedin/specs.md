# LinkedIn specs

Labels as in [PLATFORM.md](PLATFORM.md). LinkedIn Help pages are the [Official] source, but several are years old. Where Help is silent, we use a vendor figure and mark it **verify**. Test in the composer before a big post.

## Character limits

| Field | Limit | Source |
|---|---|---|
| Post | 3,000 characters | [Official, Help, https://www.linkedin.com/help/linkedin/answer/a528176] |
| Visible before "see more" | about 210 desktop, about 140 mobile. Line-based in practice; media posts cut earlier | [Vendor, AuthoredUp, https://authoredup.com/blog/linkedin-character-limit] **verify** |
| Comment | 1,250 characters (vendor-tested Mar 2026; other sources say up to 1,750) | [Vendor, AuthoredUp] **verify** |
| Profile headline | 220 characters; about 60 to 70 visible in search and invites | [Vendor, AuthoredUp] **verify** |
| Profile About | 2,600 characters | [Vendor, AuthoredUp] **verify** |
| Article title / body | 150 / about 110,000 characters | [Vendor, AuthoredUp] **verify** |
| Company page description / tagline | 2,000 / 120 characters | [Vendor, AuthoredUp] **verify** |
| Poll question / option | 140 / 30 characters, 2 to 4 options | [Vendor, AuthoredUp]; options count [Official, Help, https://www.linkedin.com/help/linkedin/answer/a522948] |
| Connection request note | 300 characters | [Vendor, AuthoredUp] **verify** |

Note: characters include spaces, emojis and line breaks. [Vendor, AuthoredUp]

## Images

| Spec | Value | Source |
|---|---|---|
| Formats | GIF, JPEG, PNG, WEBP; HEIF/HEIC on iOS | [Official, Help, https://www.linkedin.com/help/linkedin/answer/a564109] |
| Max resolution | 36 megapixels | [Official, same] |
| File size | 5 MB per photo upload on the photo-sharing page; a general 100 MB cap on the media-types page. Use 5 MB to be safe | [Official, Help, https://www.linkedin.com/help/lms/answer/a527229] [Official, a564109] **verify** |
| Minimum size | 552 x 276 px; at least 1080 px wide recommended | [Official, a527229] |
| Aspect ratio | 3:1 to 4:5 (wider is centred and cropped) | [Official, a527229] |
| Multi-image | up to 20 photos; max ratio 4:5 (for example 640 x 800) | [Official, a527229] |
| Alt text | Add per image with the ALT button | [Official, a527229] |
| Our default | 1080 x 1350 (4:5) portrait | [Inference; portrait led engagement in Vendor, AuthoredUp] |

## Video (member posts)

| Spec | Value | Source |
|---|---|---|
| File size | 75 KB to 5 GB | [Official, Help, https://www.linkedin.com/help/linkedin/answer/a548372] |
| Length | 3 seconds (2 on mobile app) to 15 minutes. Some Help pages say 10 minutes when uploading from the mobile app | [Official, a548372] **verify** mobile limit |
| Aspect ratio | 1:2.4 to 2.4:1 | [Official, a548372] |
| Resolution | 256 x 144 to 4096 x 2304 | [Official, a548372] |
| Frame rate / bit rate | 10 to 60 fps / 192 Kbps to 30 Mbps | [Official, a548372] |
| Formats | MP4, MOV, WEBM, MKV and others | [Official, a548372] [Official, a564109] |
| Captions | Attach an SRT file before posting (desktop steps documented) | [Official, Help, https://www.linkedin.com/help/linkedin/answer/a552177] |
| Cropping | Tall videos may be cropped; wide ones fitted, depending on device | [Official, Help, https://www.linkedin.com/help/linkedin/answer/a6290168] |
| Our default | 1080 x 1920 (9:16) or 1080 x 1350 (4:5), MP4 H.264, burned-in captions plus SRT | [Inference] |

## Video (company pages)

| Spec | Value | Source |
|---|---|---|
| Length | 3 seconds to 10 minutes | [Official, Help, https://www.linkedin.com/help/linkedin/answer/a1311816] (page last updated about 4 years ago) **verify** |
| File size, ratio, resolution, frame rate | same as members | [Official, same] |
| Note | Page says AVI, QuickTime and MOV no longer supported, which conflicts with the member page. Use MP4 | [Official, a1311816 vs a548372] **verify** |

## Documents (PDF carousels)

| Spec | Value | Source |
|---|---|---|
| Formats | PDF, PPT, PPTX, DOC, DOCX | [Official, Help, https://www.linkedin.com/help/linkedin/answer/a518909] |
| Max size / pages | 100 MB / 300 pages | [Official, same] |
| Word limit | 1,000,000 words | [Official, a564109] |
| Title | Required at upload | [Official, a518909] |
| Editing | You can edit the description, not the document | [Official, a518909] |
| Prep | Flatten layered PDFs; one page size throughout; animations show as static; links should be secure | [Official, a518909] |
| Download | Anyone who can see the post can download it as a PDF | [Official, a518909] |
| Our default | 1080 x 1350 pages, 6 to 10 pages, under 10 MB, fonts embedded | [Inference] |

## Live

- Needs 150+ followers and/or connections, 30+ day old account, good standing; third-party streaming tool. [Official, Help, https://www.linkedin.com/help/linkedin/answer/a568503]

## Hashtags

- LinkedIn Help has no current article on hashtag reach for posts. [Inference from search]
- Hashtags on profiles, pages and articles are no longer clickable; in posts they still work. Recommendation dropped to "one or two at most". [Vendor, Brandwatch, 2024-12-02, https://www.brandwatch.com/blog/linkedin-hashtags/] **verify**
- Whether you can still follow hashtags is disputed across sources. **verify**
- Vendor claims of a reach effect conflict. **verify**
- **Our rule** [Inference]: 0 to 3 specific hashtags at the end. Put keywords in the text instead, since the ranker reads the text.

## Links

- Organic posts with links show smaller link-preview images. [Press, 2024-05-30, https://www.socialmediatoday.com/news/linkedin-updates-link-previews-in-organic-posts-with-smaller-images/717571/]
- Any reach penalty is vendor-measured and disputed. See [PLATFORM.md](PLATFORM.md) section 3.
- Documents: hyperlinks inside PDFs should be secure (https). [Official, a518909]
- **Our rule** [Inference]: on a company page, link in the first comment. On a founder profile, a single body link is acceptable when clicks are the goal.

## Mentions

- Type @ and the name; add the company name to narrow common names. The person gets email and app notifications. [Official, Help, https://www.linkedin.com/help/linkedin/answer/a525082/mention-people-in-your-posts]
- You don't have to be connected, but LinkedIn may limit mentions of non-connections. Some members turn mentions off. You can edit a post or comment to add a mention later. [Official, same]
- No maximum number is documented. [Official, same]
- Collaborative Posts: up to 5 co-authors (members or Pages), who must accept. [Official, 2026-07-23, https://news.linkedin.com/2026/introducing-collaborative-posts-now-available-to-members-and-company-pages-on-linkedin]
- **Our rule** [Inference]: mention only people who are in the story or will genuinely care. Mass tagging for reach reads as spam.

## Post settings

- Visibility: Anyone, Connections only, or Group. Comments: Anyone, Connections only, or Off. Drafts and scheduling are built in. Brand partnership toggle labels paid posts. [Official, Help, https://www.linkedin.com/help/linkedin/answer/a528176]
