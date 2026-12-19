# A12. The ₹0 production stack and cross-platform repurposing

*Research date: 12 November 2026. Status: complete. Gaps are marked "unverified" in the text and collected under "Open items" at the end of the Findings.*

*Method note. WebSearch hit its shared quota midway, then was restored; the quota was respected and no workaround was used. Most facts come from direct fetches of vendor and platform pages (tagged Official or Vendor) plus search-result summaries (tagged Press or Community, mostly third-party blogs). Many vendor pages are JavaScript-rendered and returned nothing useful (Canva, Ideogram, Kling and Hailuo pricing pages, Instagram Help Center); those items are marked unverified or rest on third-party summaries rather than being filled from memory. Prices and free allowances change monthly; re-check the in-app plan screen before relying on any number.*

## Summary card

- **Edit in Instagram's Edits app.** Free, no watermark, 4K export, auto captions, cutout, Voice FX, direct publish; a free Mac version arrived 5 Nov 2026 but there is no Windows build ([CineD](http://www.cined.com/instagram-edits-for-mac-released-multi-track-timeline-lut-import-and-watermark-free-4k-export)) **[Press]**. Backups: VN (free, no watermark, Windows/Mac/iOS/Android) and DaVinci Resolve free for long edits.
- **CapCut is still blocked in India** (latest check 29 Oct 2026) ([Jitendra](https://jitendra.co/capcut-in-india/)) **[Community]**. Do not build on it, a VPN or an APK.
- **Business accounts cannot freely use trending music.** Meta: commercial music use is "prohibited" without a licence ([Meta](https://www.facebook.com/legal/music_guidelines)) **[Official]**. Use the Meta Sound Collection, your own audio, or licensed tracks, and export a **music-last** master so each platform gets its own cleared audio.
- **ElevenLabs free is non-commercial** ([Terms](https://elevenlabs.io/terms-of-use)) **[Official]**. Use the founders' voices; Gemini TTS is free in AI Studio and supports Hindi ([Google](https://aistudio.google.com/docs/speech-generation)) **[Official]**, with the caveat that free-tier inputs train Google's products.
- **Free AI video is watermarked or non-commercial** (Kling, Hailuo, Pika); Gemini's Free plan has no video, only stills; the Sora app shut on 26 Apr 2026. Treat Higgsfield's 3 days as one burst and build the month on real footage plus motion design.
- **Remotion is free for teams of up to 3** ([Remotion](https://www.remotion.dev/docs/license/pricing.md)) **[Official]**; HyperFrames is free, Apache-2.0 ([HyperFrames](https://hyperframes.heygen.com/)) **[Official]**. Use them for labelled-demo and caption shots, not whole videos.
- **Design for 9:16, the Reels overlays and the 3:4 grid together**: 1080x1920, text in the centre ~950x980 px, subtitles about 950-1,250 px from the top, cover text in the 285-1,250 px band ([Revid](https://www.revid.ai/instagram-reels-safe-zone)) **[Vendor]**.
- **Time per asset (my estimates):** 0.5-1 h (meme) to 3.5-4.5 h (two-person skit) in month one; a week of 4-5 Reels plus a carousel fits in about 13 founder-hours if batched.

**Top 3 bets for DealDock**
1. **Edits, clean-audio masters and one weekly batch day.** Nahush edits in Edits; Anshu owns demo capture, templates and claims QA.
2. **A labelled-demo kit**: seeded fictional data, a persistent "Fictional demo - sample data" chip and "Est." money labels, built once as a HyperFrames/Remotion template.
3. **A rights ledger and a two-person QA gate** (maker is never the checker).

## Findings

### 1. Editing

**Instagram Edits (recommended default).** Launched 21-22 Apr 2025 on iOS and Android ([Wikipedia](https://en.wikipedia.org/wiki/Edits_(app))) **[Press]**. Features reported in 2026:

- Free, 4K export, **no watermark**, clips up to 10 minutes, exports up to 15 minutes added Jun 2026 ([Creatorflow](https://creatorflow.so/blog/instagram-edits-app); [SocialBee tracker, 9 Nov 2026](https://socialbee.com/blog/instagram-updates-news-features/)) **[Press]**.
- Auto captions (late-Oct 2026 update added caption styles and presets; Nov 2026 added bulk caption editing), AI cutout/green screen, Cut Silences, Voice Enhance, Voice FX, beat markers ([SocialChamp](https://www.socialchamp.com/blog/instagram-edits/); SocialBee) **[Press]**.
- Carousels in Edits (Oct 2026), saved text styles and project folders (Aug 2026), "Loudness Match" and 200+ sound effects plus import of your own audio (Jun 2026) (SocialBee; Creatorflow) **[Press]**. One source says 400+ sound effects; treat the number as unverified.
- Templates exist but the library is smaller than CapCut's and "mostly focused on Instagram aesthetics" (SocialChamp) **[Press]**.
- **Edits Mac (5 Nov 2026):** multi-track timeline, keyframes, waveform and beat panel, colour wheels/curves/LUT import, 4K no-watermark export, direct publish, plus an MCP connection for AI agents. Requires Apple silicon and an Instagram account; **no Windows version** ([CineD](http://www.cined.com/instagram-edits-for-mac-released-multi-track-timeline-lut-import-and-watermark-free-4k-export)) **[Press]**. Mobile-desktop project sync is "in development".
- **Edits Plus** (paid; 200 GB cloud storage and more AI usage) is announced without a public price; the free editor stays free (Creatorflow; SocialBee) **[Press]**.
- **Bilingual captions (2 Jul 2026):** Edits adds a second, AI-translated caption language on top of auto captions, across 15 languages including Hindi, Gujarati, Bengali and Kannada ([GSMArena, Jul 2026](https://www.gsmarena.com/instagram_edits_adds_support_for_bilingual_captions_new_templates-news-73546.php); [Kompozy](https://kompozy.io/news/instagram-edits-bilingual-captions-ai-tools)) **[Press]**. No source says Edits supports Hinglish (Hindi in Latin script); the Hindi support appears to be Devanagari.
- Edits is listed on Indian app stores, unlike CapCut ([Ankit Pareek roundup, 2026](https://ankitpareek.com/best-ai-tools-editing-instagram-reels/), via search summary) **[Community]**.

Limits: no Windows build, keyframes on mobile are reported inconsistently across sources (unverified), and Hinglish caption quality is untested (see section 2).

**CapCut in India.** Banned since June 2020 under Section 69A and, per a 29 Oct 2026 check, still absent from Indian app stores with no reversal announced; a US joint venture re-launched it in the US in Jan 2026, which does not change India ([Jitendra](https://jitendra.co/capcut-in-india/); [Comparecrest](https://comparecrest.com/capcut-alternatives-india/)) **[Community]**. VPNs and modded APKs do not fix the legal status and add malware risk. Nothing found in 2025-2026 suggests a change.

**Alternatives (checked against vendor pages):**

| Tool | Cost and limits | Fit for DealDock |
|---|---|---|
| **Instagram Edits** (mobile; Mac) | Free, no watermark, 4K, publishes to IG | Default for all Reels. Nahush's daily driver. |
| **VN Video Editor** | Free, "no watermarks", 150+ templates, keyframes, auto captions, multi-track, iOS/Android/Mac/Windows ([VN](https://www.vlognow.me/)) **[Vendor]** | Best Windows-capable editor for Anshu; use for demo cuts and anything needing a desktop timeline. |
| **DaVinci Resolve (free)** | Free; 8-bit up to UHD 60 fps; AI Neural Engine, magic mask and text-based editing are Studio-only ($236) ([Blackmagic](https://www.blackmagicdesign.com/products/davinciresolve)) **[Official]** | Skits and long edits. This machine has Intel Iris Xe graphics and 23.5 GB RAM **[Observation, local]**, so expect proxy workflows. |
| **InShot** | Free tier exists; watermark and price not verified on its own page ([InShot](https://inshot.com/)) **[Vendor]** | Skip; no advantage over VN/Edits. |
| **Descript** | Free: 60 media-minutes/month, 100 one-time AI credits, **720p export with watermark** ([Descript pricing](https://www.descript.com/pricing)) **[Vendor]** | Use only to read a transcript or rough-cut; never to export a published Reel. |
| **Kapwing** | Free exports carry a watermark, 720p, 4 minutes ([Kapwing](https://www.kapwing.com/pricing)) **[Vendor]** | Skip for publishing (watermark conflicts with Instagram's original-content guidance below). |
| **Canva video** | Page returned 403; free-tier limits unverified | Use for carousels and covers; treat video as optional. |

**Watermarks matter beyond looks.** Instagram's original-content guidelines list "low-effort edits (e.g. borders, watermarks, speed changes...)" as not making content original, and unoriginal content "may be ineligible to appear in recommendations to people who don't already follow you" ([Instagram Creators](https://creators.instagram.com/original-content-guidelines)) **[Official]**. That text is about re-uploads, but a clean, watermark-free master is the safe default for every platform.

**So for DealDock:** standardise on Edits (phone) plus VN (Windows) and keep DaVinci in reserve; ban watermarked exports from the workflow; ask Nahush whether he has a Mac (Edits Mac) before planning desktop editing.

### 2. Captions

**Placement and safe zones.** Reels overlays cover the top ~14% (270 px), the bottom ~35% (about 670 px: username, caption, audio, Follow) and the right-hand button column; the roughly 950x980 px centre is safe ([Hopper HQ, 18 Sep 2026](https://www.hopperhq.com/blog/instagram-reel-size/); [PostEverywhere, 15 May 2026](https://posteverywhere.ai/blog/instagram-reels-aspect-ratio)) **[Vendor]**. One tool gives concrete bands: hook text 330-700 px from the top, subtitles centred at about 950-1,250 px, CTA never below 1,250 px, every line under ~895 px wide ([Revid, 13 Oct 2026](https://www.revid.ai/instagram-reels-safe-zone)) **[Vendor]**. Move TikTok subtitles up about 200 px when repurposing. These are third-party measurements of Meta's overlay percentages; confirm in the Edits preview and Instagram's own preview before posting.

**Style rules to test (hypotheses, not proven lifts):** 2-4 words per line, high-contrast text with a stroke or box, one highlight colour for key words, no captions that cover the speaker's mouth, burn captions in (so they survive cross-posting) and also add a plain-text caption for accessibility. There is no verified 2026 study in this pass proving a specific style wins; A/B two styles in week 2 and log retention.

**Hinglish options.**

- Instagram's built-in caption sticker: sources conflict on Hindi support, one vendor says it is "heavily English-optimised", and none show Roman-script Hinglish output ([Subanana](https://subanana.com/en/blog/how-to-add-subtitles-instagram-reels); [CapsAI](https://capsai.co/hinglish-caption-generator)) **[Vendor]**. Edits' own auto captions support Hindi among 15 bilingual-caption languages (Jul 2026), but nothing shows Latin-script Hinglish output, so test one 20-second sample before committing; if the output is Devanagari, either post Devanagari captions deliberately or retype in Roman script.
- Free/trial Hinglish tools (vendor claims, unverified): WebGPU Hinglish Subtitles (browser, Whisper on your own GPU, SRT/VTT export, no upload) ([WebGPU](https://webgpu.in/hinglish-subtitles)); Headroom (10 free minutes, five themes); CapsAI (free to try, word-level Roman-script edit); AutoCap (Devanagari, romanised or English) ([search summary](https://www.videocaptions.ai/captions-in/hinglish)) **[Vendor]**.
- Local option: Whisper is trained on 98 languages and quality follows training data per language ([Whisper model card](https://github.com/openai/whisper/blob/main/model-card.md)) **[Official]**; Hinglish accuracy is unverified. A whisper.cpp clone sits on this machine but only tiny test model files, so a real model must be downloaded **[Observation, local]**.
- **Recommended pipeline:** transcribe (Whisper or a free tool) -> paste into a Claude chat session to romanise consistently, fix brand terms ("DealDock", "DMs") and split into 2-4-word lines -> import or retype into Edits/VN -> founder proofreads Hinglish spelling. Chat time is already paid for ([PIPELINE.md](../../../../PIPELINE.md)). Remotion's caption docs describe SRT/VTT import, transcription and burned-in display if a templated look is wanted ([Remotion](https://www.remotion.dev/docs/captions/)) **[Official]**.

**So for DealDock:** one Hinglish spelling guide (one file), burned-in captions in the 950-1,250 px band, and a 20-second Edits caption test on day 1 before Nahush edits a whole week.

### 3. Voice

- **Best default: the founders' own voices.** Zero licence risk, matches the "real founders" strategy, and Instagram rewards original audio.
- **ElevenLabs.** Free plan: 10k credits/month (about 10 minutes TTS), 3 custom-voice slots, no instant voice cloning; Starter ($6/month) adds the commercial licence and instant cloning ([pricing](https://elevenlabs.io/pricing)) **[Official]**. Terms §1(c) restrict free users to non-commercial use; §4(g): "You may not provide Input or create Output for which you do not have all the rights necessary" ([Terms](https://elevenlabs.io/terms-of-use)) **[Official]**. Its voice library page does not list Hindi/Hinglish voices ([voice library](https://elevenlabs.io/voice-library)) **[Official]**. **Conclusion: not usable free for brand Reels.** If one paid tool is ever approved, Starter is the cheapest route to a commercial licence.
- **Gemini TTS (free in AI Studio).** Several Gemini Flash TTS models show "Free of charge" on the Free Tier; Hindi supported; 30 prebuilt voices plus an extended library; up to 2 speakers per request; inline tags like laugh or short pause ([AI Studio pricing](https://aistudio.google.com/docs/pricing); [speech docs](https://aistudio.google.com/docs/speech-generation)) **[Official]**. **Caveat:** free-tier content is "used to improve our products", so never send private DMs or customer data; commercial rights to outputs were not checked in the API terms, so read them before publishing.
- **Sarvam AI (Indian TTS).** ₹100 free credit on signup; Bulbul V3 ₹3 per 1,000 characters, V4 Flash ₹2 per 1,000 ([Sarvam pricing](https://www.sarvam.ai/api-pricing)) **[Official]**. At ₹3/1,000 the credit is about 33,000 characters, roughly 60 voiceovers of ~550 characters (my arithmetic). Hinglish support and commercial terms are not stated on the pricing page (unverified).
- **Free voice changers for characters.** Edits has Voice FX (listed in the app's tool bar per [Wikipedia](https://en.wikipedia.org/wiki/Edits_(app)) **[Press]**); pitch and speed in VN/DaVinci; two-character dialogue from Gemini's multi-speaker mode. Specific third-party free voice changers were not verified, so none are recommended.
- **Voice-cloning consent rules (house rule).** Clone only a voice you own, or of a person who gave written, specific, revocable consent that names DealDock, the use and the platforms. Never clone a creator, celebrity, prospect or customer. India's courts have been granting personality-rights protection against AI misuse in 2025-2026, including Delhi High Court orders for Aishwarya Rai Bachchan, Sonakshi Sinha and others ([Wikipedia, Personality rights](https://en.wikipedia.org/wiki/Personality_rights)) **[Press]**. India's IT Rules were amended on 10 Feb 2026 (effective 20 Feb 2026) to require labelling of synthetically generated content ([Wikipedia, AI regulation](https://en.wikipedia.org/wiki/Regulation_of_artificial_intelligence)) **[Press]**.

**So for DealDock:** founders' voices for talking heads and demos; Gemini TTS for AI-character skits (labelled); budget decision for Starter ($6) only if a founder's voice cannot be used.

### 4. Music and SFX (business-account rules)

- **What Meta says.** Music Guidelines: "Use of music for commercial or non-personal purposes in particular is prohibited" absent appropriate licences, and you "remain solely responsible" for posted content ([Meta](https://www.facebook.com/legal/music_guidelines)) **[Official]**.
- **What accounts get.** Summaries of Instagram's Help Center say the licensed library is for personal, non-commercial use, so certain business accounts and post types lack it, and the **Meta Sound Collection** (over 14,000 songs and sounds) is cleared for commercial use such as ads ([Lilach Bullock, Nov 2026](https://www.lilachbullock.com/instagram-music-library-business-accounts/); [Foxi Music, 2 Oct 2026](https://www.foximusic.com/blog/instagram-reels-music-copyright-legal-guide/)) **[Community/Vendor]**. I could not read Instagram's Help Center itself (JavaScript-rendered), so the exact account-type matrix is unverified. Which music you see depends on your account; verify by opening the Audio picker on the DealDock account.
- **Switching to a Creator account is not a legal fix.** One law-firm blog argues promotional content needs a commercial licence on any account type ([SRIP Law](https://sriplaw.com/blog/instagram-business-accounts-and-copyright/), via search summary) **[Community]**.
- **Scope.** Sound Collection licences cover Facebook and Instagram; they do not carry to TikTok, YouTube or LinkedIn (Foxi) **[Vendor]**. Hence the music-last rule below.
- **Paid promotion.** Third-party summaries of Meta's pages say Reels that use licensed-library music cannot be boosted and that Meta's ad specs steer to Sound Collection or original audio ([Foxi, music for Reels](https://www.foximusic.com/blog/music-for-video-reel-legal-guide-choosing-safe-tracks/); [Sirency](https://www.sirency.com/blog/instagram-music-business-account)) **[Vendor]**. Not a ₹0 issue today, but keep ad-ready audio so a good Reel can be boosted later. Sources differ on the Sound Collection size (about 14,000 vs nearly 16,000 tracks).
- **Consequences.** Muting, removal, account restrictions; muting can be retroactive (Foxi) **[Vendor]**.
- **New 2026 controls.** Instagram added a "Change audio" button (May 2026) and the ability to change the music on any post (Jul 2026) ([SocialBee](https://socialbee.com/blog/instagram-updates-news-features/)) **[Press]**, which makes a clean-master approach workable.
- **Safest approach:** (a) own audio (voice, room tone, self-made SFX); (b) Sound Collection; (c) CC0 or properly licensed tracks recorded in the rights ledger.
- **Free SFX sources.**
  - Edits' built-in SFX (200+ per SocialBee) and the Sound Collection (SFX included per Meta's naming) **[Press]**.
  - [Freesound](https://freesound.org/help/faq/): choose **CC0** (no attribution) or CC-BY (credit required); never CC-BY-NC for a brand account; login required **[Official]**.
  - [Pixabay Content License](https://pixabay.com/service/license-summary/): free, no attribution, no standalone resale, no use as trademark; sound/music specifics sit in the full terms, so read them **[Official]**.
  - [YouTube Audio Library](https://support.google.com/youtube/answer/3376882): free music and SFX in YouTube Studio; CC-licensed tracks need credit in the description; the page does not say the tracks are cleared outside YouTube, so **use them for Shorts only** **[Official]**.
  - Mixkit: its free licence text could not be read; unverified.
- **Meme SFX rights.** Viral sounds (vine boom, TV stingers, film lines) are usually clips of copyrighted recordings. A brand account should not use them. Safe route: record your own "boom" (hit a desk, layer a bass drop), use a CC0 equivalent, or use Edits/Sound Collection SFX. No film/TV clips, no trending-audio sampling (see brief guardrails).

**So for DealDock:** talking heads and demos carry no music or only a quiet Sound Collection bed; the ledger records every SFX with source URL, licence and date.

### 5. Free AI video and image generation

| Tool | Free tier (verified where marked) | Commercial / terms | India | Verdict |
|---|---|---|---|---|
| **Gemini app** | Free plan: no video; image generation with Nano Banana 2 free at "standard limits"; video needs AI Plus (₹399/month), Pro (₹1,950) ([Google subscriptions](https://gemini.google/subscriptions/); [limits](https://support.google.com/gemini/answer/16275805)) **[Official]** | Output terms not checked | INR pricing shown | Use for stills and character art. |
| **Google Flow** | Free: "limited access to Nano Banana Pro"; Flow credits start at 200/month on AI Plus ([Google AI plans](https://one.google.com/about/google-ai-plans/)) **[Official]** | Not checked | Veo/Flow list "140+ countries"; India not named | Stills only on free. |
| **Google AI Studio API** | Gemini TTS free; **Nano Banana models "Not available" on Free Tier**; free-tier content used to improve products ([pricing](https://aistudio.google.com/docs/pricing)) **[Official]** | Free tier trains on your data | Available | TTS only. |
| **Google AI student offer** | AI Plus free for one year via SheerID; availability varies, India not confirmed (Google AI plans) **[Official]** | n/a | Unverified | Check if a founder has student status. |
| **Meta AI / Vibes** | Vibes is a feed in the Meta AI app for AI videos with cross-posting to Reels ([Meta, Sep 2025](https://about.fb.com/news/2025/09/introducing-vibes-ai-videos/)) **[Official]**. Press says it was spun into a standalone app test on 5 Feb 2026 and moves to freemium with an unpublished daily or monthly cap ([TechBuzz](https://www.techbuzz.ai/articles/meta-spins-out-vibes-as-standalone-ai-video-app); [Bonega](https://bonega.ai/en/blog/meta-vibes-standalone-ai-video-social-platform-2026)) **[Press]** | Commercial terms unverified | Regional access "uneven"; India unverified | Test in-app; do not plan on it. |
| **Sora app** | Shut down 26 Apr 2026; API to end Sep 2026; only ever launched in US/Canada ([Wikipedia](https://en.wikipedia.org/wiki/Sora_(text-to-video_model))) **[Press]** | n/a | No | Not available. |
| **Kling** | Kling 4.0 launched globally Oct 2026 ([Wikipedia](https://en.wikipedia.org/wiki/Kling_AI)) **[Press]**. Free: 66 credits a day (about two short test clips), watermarked, 720p, queued behind paid users ([eesel](https://www.eesel.ai/blog/kling-ai-pricing); [aireiter](https://aireiter.com/blog/kling-ai-free-tier-2026)) **[Community]**; one June 2026 tester saw no watermark | Not for commercial use on free; paid plan needed (per third-party summaries of Kling's terms) | Unverified | Fine for private concept tests only. |
| **Hailuo (MiniMax)** | Free: a few clips a day at 720p-768p, watermarked, about 200 one-time welcome credits that expire in 3 days (sources differ) ([Atlas Cloud](https://www.atlascloud.ai/blog/tips/hailuo-ai-free-credits); [AI Tools Police](https://aitoolspolice.com/reviews/hailuo-ai/)) **[Community]** | No commercial use on free; Standard plan (about $9.99-14.99 a month) and above remove the watermark | Unverified | Same as Kling. |
| **Pika** | Free = **0 monthly credits**, top-ups only, no watermark, **no commercial licence** ([Pika](https://pika.art/pricing)) **[Vendor]** | Commercial on paid only | Unverified | Not usable free for brand content. |
| **Runway** | One-time 125 credits, limited models, watermark (internal research file, 8 Nov 2026: [production-tools.csv](../../research-v2/production-tools.csv)) | Paid tiers | Unverified | Skip. |
| **Ideogram, Canva AI** | Pages returned 403 | Unverified | Unverified | Treat as unknown; Canva fine for design. |
| **Higgsfield** | 3 days free (brief) | Check in-plan terms before publishing | Yes | Use as a one-off burst. |

**Local generation** is not realistic: no discrete GPU on this machine **[Observation, local]**.

**Disclosure and labels.** Meta labels AI content "when we detect industry standard AI image indicators or when people disclose" it, and uses an "AI info" label; the label can be more prominent for high-deception-risk content ([Meta, Apr 2024](https://about.fb.com/news/2024/04/metas-approach-to-labeling-ai-generated-content-and-manipulated-media/)) **[Official]**. During 2026 Instagram added an "AI Info" label to all posts (Jul), an "AI-generated profile" label for accounts featuring AI-generated people (Sep) ([SocialBee](https://socialbee.com/blog/instagram-updates-news-features/)) **[Press]**. I did not verify the exact creator-disclosure wording on Meta's page, so follow the brief: disclose any realistic AI video or voice, in-frame and via the label. An AI character in a clearly fictional skit is fine, but an AI person must never act as a customer giving a testimonial.

**So for DealDock:** Anshu runs the Higgsfield burst once, with a pre-approved shot list; everything else uses free Nano Banana 2 stills + motion + TTS for the "AI story" format.

### 6. Asset types

**Carousels.** Canva (free design tools; 403 on feature page, so limits unverified) and Figma Starter (free; 150 AI credits/day, 500/month on Make; file limits not stated on the pricing page) ([Figma pricing](https://www.figma.com/pricing/)) **[Official]**. Edits now also creates carousels (SocialBee). Build one 1080x1350 template (4:5) in Figma, with a labelled sample slide and a closing "Apply for the pilot" slide. Keep a 3:4-safe first slide because the grid crops to 3:4 ([Oktopost, 2026](https://www.oktopost.com/blog/instagram-grid-size-guide/), via search summary) **[Vendor]**.

**Phone screen recording for UI demos.** iPhone: Control Center record, hold to enable the microphone ([Apple](https://support.apple.com/en-us/102653)) **[Official]**. Android: Quick Settings "Screen record", with an option to show touches ([Google](https://support.google.com/android/answer/9075928)) **[Official]**. DealDock is a web app, so desktop capture (OBS or the Windows Game Bar) in a clean browser profile at 1080 px tall, then crop to 9:16 in VN, is usually cleaner than phone capture.

*Making demo data look real yet labelled:*
- Seed a fictional workspace with invented creators and brands; check handles do not exist; use plausible but unrealistic-neutral amounts (e.g. "Est. ₹18,000-₹24,000" shown as an estimate range).
- Persistent on-screen chip: **"Fictional demo - sample data"** for the whole shot, not just the first second; for money, always "Est." and never "earned"/"recovered" (estimated is not confirmed).
- Show the slide-to-send and undo window only as UI; never imply a send happened to a real person.
- Never show real DMs, real creators' handles, or live Instagram UI as if connected. Meta App Review is incomplete; do not imply Meta approval.
- Prior treatment doc already uses this pattern ("Fictional demo - sample data", "Product in development") ([generated-demo-treatment.md](../../research-v2/generated-demo-treatment.md), 9 Nov 2026).

**Text-message story generators and fake-DM mockups.** Free browser generators exist: MimicPost (exports with a "This is a fictional mockup" label), Zeoob (tells users to label results as mockups), Common Ninja (generic DM screen, PNG export), 10015.io, PostMock (watermark-free; offers a verified-badge toggle), HeyFake, AICut (also a text-story video maker) ([search summary of tool pages, Nov 2026](https://mimicpost.com/tools/instagram-dm)) **[Vendor]**. I did not read any of their terms. Several offer verified badges and "pixel-perfect" Instagram replicas, which invites impersonation, so avoid those toggles. **Recommendation:** build your own generic chat component in HyperFrames/Remotion or Figma, with the DealDock typeface and an "Illustrative example" tag; if a third-party generator is used for speed, pick one that stamps "fictional mockup" and keep the stamp visible. Rules: invented names only; never mimic a real person's chat or a real brand's offer; no Instagram logo or pixel-copy of Instagram's DM UI; do not render a message as sent by a real creator ("brand X offered ₹..."); label every mockup. FTC guidance requires disclosures "in the video itself, not only in the description" and not "buried" ([FTC Disclosures 101](https://www.ftc.gov/business-guidance/resources/disclosures-101-social-media-influencers)) **[Official]**.

**Meme templates, covers and thumbnails.** Kapwing's free tier watermarks exports ([Kapwing](https://www.kapwing.com/pricing)), so make memes in Edits/VN with your own text, or use original characters and screenshots of your own UI. Stock meme images often come from copyrighted films, shows or photos, so use them only for editorial one-offs and keep a rights note; prefer originals (founders' faces, a prop, a drawn character). Covers: design at 1080x1920, three or four words, text between 285 and 1,250 px from the top ([Revid](https://www.revid.ai/instagram-reels-safe-zone); [Hopper](https://www.hopperhq.com/blog/instagram-reel-size/)). Instagram lets you pick a frame or upload a cover; Hopper says it cannot be changed after posting while SocialBee's tracker says posted-content thumbnails became editable in Mar 2026, so confirm in-app before relying on either.

**Code-based video (Remotion / HyperFrames).**
- **Remotion:** free for "individuals and companies of up to 3 people"; larger teams pay $25 per seat per month (Creators) or $0.01 per render with a $100 monthly minimum (Automators) ([pricing](https://www.remotion.dev/docs/license/pricing.md)) **[Official]**. Two founders qualify; recheck if you add a hired editor and a third person.
- **HyperFrames:** "Free and open source", Apache-2.0, HTML-to-video, works with Claude Code via skills; the hosted connector bills via a HeyGen account ([HyperFrames](https://hyperframes.heygen.com/)) **[Official]**. The prior research recorded local package 0.8.225 (not re-tested) ([research-v2 production-research.md](../../research-v2/production-research.md)).
- **Use for:** the labelled-demo overlay pack (chips, label pills, estimate counters), caption burn-in, a chat bubble component, carousel-to-Reel conversions, and per-platform exports from one source composition.
- **Do not use for:** whole videos made of generic kinetic cards. The earlier drafts were rejected for exactly that.

### 7. Scheduling and analytics

- **Scheduling.** Instagram's native scheduler and Meta Business Suite (desktop: Content -> Create Reel -> Schedule) are free, require a professional account, allow scheduling up to 75 days ahead, and up to 25 posts a day ([Hootsuite, 29 Apr 2025](https://blog.hootsuite.com/how-to-schedule-instagram-posts/)) **[Press]**. Check that Sound Collection audio can be attached in the scheduler before relying on it (unverified); otherwise post natively.
- **Trial Reels.** Instagram's publishing docs show `trial_params` with graduation strategies "MANUAL" or "SS_PERFORMANCE" ([Meta docs](https://developers.facebook.com/docs/instagram-platform/content-publishing/)) **[Official]**; SocialBee's tracker notes Instagram limited the number of trial Reels per user for up to 30 days (Apr 2026). Use trial Reels to test hooks on non-followers at zero cost (cap permitting).
- **Analytics.** Instagram Insights (free; UI refreshed Apr 2026), Edits' in-app Reels insights and "Compare Reels" (Jun 2026) (SocialBee) **[Press]**. Free trackers: a Google Sheet or the repo's own [experiment-tracker.csv](../../experiment-tracker.csv) and [lead-attribution-template.csv](../../lead-attribution-template.csv); UTM-tagged link-in-bio to the pilot application plus a "How did you hear about us?" field.
- **What Insights shows now.** After the 26 Apr 2026 Insights redesign, share rate and **skip rate** (viewers who leave within the first 3 seconds; added Aug 2025) sit at the top of each Reel, with a views-over-time chart and a Retention card; completion rate is not native and must be derived ([Sociality.io](https://sociality.io/blog/instagram-reels-analytics/); [Babbleboxx](https://www.babbleboxx.com/post/instagram-adds-reels-retention-skip-rate-what-influencer-marketers-should-do-next); [FrameOS](https://frameos.studio/blog/how-to-read-instagram-insights)) **[Community]**. Instagram publishes no target skip rate; trackers suggest under about 30-40% is healthy and over about 50% means the hook is failing, which is unofficial, so compare each Reel with your own recent ones. Read skip rate to judge the hook and the retention curve to judge the story.
- **Metrics to log per Reel:** skip rate, average watch time, retention drop-off second, reach, shares, saves, profile visits, link taps, pilot applications. Views are not the goal; applications are.

### 8. Repurposing and specs

| Platform | Aspect and size | Length | Notes |
|---|---|---|---|
| **Instagram Reels** | 9:16, 1080x1920 (min 720x1280), MP4/MOV, H.264, AAC 128 kbps+, 30 fps (60 ok), up to 4 GB | 3 min recorded in-app; uploads reported up to 15-20 min ([Hopper, 18 Sep 2026](https://www.hopperhq.com/blog/instagram-reel-size/); [Reap, 26 Oct 2026](https://reap.video/blog/instagram-reels-size)) **[Vendor]** | Overlays: top 14%, bottom 35%, sides 6%. Profile grid shows the 3:4 centre (1080x1440). |
| **YouTube Shorts** | Vertical, max 1080p | Up to 3 minutes ([YouTube Help](https://support.google.com/youtube/answer/10059070)) **[Official]** | Use YouTube Audio Library for music here only. |
| **TikTok (international only)** | Same 9:16 master | n/a | Blocked in India since 2020; `support.tiktok.com` refused the connection from this network **[Observation]**. Do not post from India; needs a clear legal and ownership decision (unverified). |
| **LinkedIn** | 1:2.4 to 2.4:1, 256x144 to 4096x2304, 10-60 fps, up to 5 GB | 3 s-15 min ([LinkedIn Help](https://www.linkedin.com/help/linkedin/answer/a7174587)) **[Official]** | Auto-captions in 10 languages; keep edges clear. Consider 4:5 or 1:1 re-cuts. |
| **X** | MP4/MOV, H.264, up to 1200x1920 portrait or 1920x1200 landscape, 9:16, 1:1 and 16:9 all accepted; guides say about 25 Mbps max bitrate ([PostFast, Sep 2026](https://postfa.st/sizes/x/video); [Nemo](https://www.nemovideo.com/blog/twitter-video-specs-guide-2026)) **[Community]** | Consumer limits are reported as 2 min 20 s and 512 MB for free accounts; other sources quote 20 min and 8 GB (likely API docs); Premium reportedly much longer | X's own help page was unreadable (HTTP 402), so treat all numbers as unverified. Keep Reels under 2:20 for X. |

**Cross-post flow.** Export a clean master (no watermark, no music, burned-in captions, 1080x1920 H.264/AAC). Post Instagram first with Sound Collection audio added natively; for Shorts, add a YouTube Audio Library track in Studio or keep it music-free; for LinkedIn/X, re-cut with a sharper hook and a text CTA; never re-upload an Instagram-watermarked download. Include the sample-data chip on every platform. Keep a copy of each master in the shared Drive.

**Export presets.** Instagram: 1080x1920, 30 fps, H.264, about 8-12 Mbps video (my default; not a platform figure), AAC 192 kbps, loudness around -14 LUFS (convention, not a Meta requirement). FFmpeg is on PATH locally for re-encoding **[Observation, local]**.

### 9. Time per asset (planning estimates, not measured)

Assumes two founders, a phone, Edits/VN and pre-built templates. Log actual times in the tracker for the first two weeks and revise.

| Format | Month-one hours | Steady state | Notes |
|---|---|---|---|
| Talking head (30-45 s) | 2.0-2.5 | 1.25 | Script 20 min, shoot 20 min (3-5 takes), edit 40-60 min, caption proof 15 min, cover and QA 20 min |
| Two-person skit (20-35 s) | 3.5-4.5 | 3.0 | Biggest cost; shoot with another asset in the same session |
| Faceless text Reel | 1.25-1.75 | 0.75 | Template-driven in Edits/VN or HyperFrames |
| Carousel (7-9 slides) | 1.5-2.0 | 1.0 | Figma template, copy 30 min, QA 15 min |
| Demo / screen recording | 2.0-2.5 | 1.5 | Seed data 30 min, capture, callouts, labels |
| AI-generated story (stills + TTS) | 3.0-4.0 | 2.5 | Rerolls dominate; label in-frame |
| Meme Reel | 0.5-1.0 | 0.5 | Original text and SFX only |

### 10. Production SOP for one month

**Capacity assumption (to be confirmed by the founders):** about 20 founder-hours per week split roughly Nahush 12, Anshu 8. Weekly output: **4-5 Reels + 1 carousel**, plus re-cuts to Shorts and LinkedIn/X. Month total: about 18 Reels and 4 carousels.

**Week 0 (setup, about 6 hours).** Create the shared Drive and naming scheme; Figma carousel template and cover template; the "Fictional demo - sample data" overlay pack in HyperFrames/Remotion; seed fictional demo data; Hinglish spelling guide; test Edits captions with a 20-second Hinglish sample; check what the DealDock account's Audio picker shows; open the rights ledger.

**Weekly rhythm**

| Day | Who | Work |
|---|---|---|
| Mon (45 min) | Both | Review last week's tracker; pick five scripts from the backlog; Nahush owns the creative choice, Anshu owns the claims check |
| Tue | Nahush scripts and Hinglish captions text; Anshu preps demo data and screen captures | Scripts locked by evening |
| Wed (3 h) | Both on camera | Shoot day: two talking heads, one skit, B-roll, room-tone and SFX captures |
| Thu | Nahush edits in Edits; Anshu builds overlay/template shots, demo cut, carousel export | Cover images drafted |
| Fri (45 min) | Maker is not checker | QA gate, then schedule Mon-Fri posts; export per-platform re-cuts |
| Daily (15 min) | Alternate | Reply to comments and DMs manually; no automation or bulk outreach claims |
| Sat (20 min) | Anshu | Update tracker; weekly review note |

**Who does what.**
- **Nahush (creative and growth):** scripts, on-camera lead, skit direction, Edits editing, covers, memes, Hinglish caption proof, community replies.
- **Anshu (product and engineering):** product-truth check on every claim, demo seed data and screen capture, HyperFrames/Remotion templates, caption pipeline, scheduling, UTMs and tracker, rights ledger.
- **Both:** on-camera, final QA sign-off (one maker, one checker).

**Month plan.** Week 1 baseline: 3 talking heads, 1 demo, 1 faceless, 1 carousel; Week 2 caption and cover A/B tests; Week 3 add the AI-story format and the Higgsfield burst if still within access; Week 4 double down on the best two formats, retire the weakest.

**File and naming system.**

```
DD-IG/
  2026-W47/
    261118_R03_DM_inbox-labels/        (one folder per asset)
      script.md  raw/  edit/  export/  cover/  captions/  qa.md
  _templates/  _rights-ledger.csv  _tracker.csv  _hinglish-guide.md
```

File pattern: `YYMMDD_<ID>_<FMT>_<slug>_<platform>_v<N>.<ext>`, for example `261118_R03_DM_inbox-labels_ig_v2.mp4`. Format codes: `TH` talking head, `SK` skit, `FT` faceless text, `CA` carousel, `DM` demo, `AI` AI story, `ME` meme. Masters end in `_master_nomusic`. Large files live in Drive; only scripts, CSVs and notes belong in git.

**QA checklist (every asset, signed off in `qa.md`).**
- **Claims:** no invented customers, testimonials, metrics, logos or follower counts; wording stays "private pilot by application"; no claims of auto-sending, bulk or cold outreach, comment-to-DM automation, scheduling, media kits, contracts, payments, TikTok/WhatsApp or Meta approval; estimated money labelled "Est." and never presented as confirmed.
- **Labels:** every demo carries "Fictional demo - sample data" for the whole shot; every AI-generated realistic shot or voice carries an in-frame label plus Instagram's AI label; any sponsored element has a plain "ad" or "sponsored" disclosure in the video ([FTC](https://www.ftc.gov/business-guidance/resources/disclosures-101-social-media-influencers)); India's labelling rule for synthetic content (Feb 2026) respected.
- **Rights:** music only from Sound Collection, own audio or a ledger-recorded licence; no trending audio, film/TV clips, celebrity likeness or voice, or game IP; fonts and stock checked; third-party UI not copied.
- **Captions and tech:** Hinglish spelling proofed by a founder; text inside the safe zone and cover band; 1080x1920, H.264/AAC, no watermark; sound checked on phone speaker; on-screen text readable at thumbnail size.
- **Privacy:** no real DMs, usernames or customer data in any capture (including free-tier AI tools that train on inputs).

**Open items.** (1) Meta Help Center account-type matrix for music (page is JavaScript-rendered; check in the Audio picker), (2) Meta AI/Vibes and Ideogram free-tier terms in India, plus Kling and Hailuo terms from the vendors' own pages (only third-party summaries were read), (3) X's official video limits, (4) whether Edits captions output Latin-script Hinglish, (5) Gemini output commercial terms, (6) whether a founder owns a Mac, (7) whether TikTok posting from India is permissible, (8) Canva free video limits, (9) whether scheduled Reels can carry Sound Collection audio. Each needs a 10-minute in-app or primary-page check.

## Format scorecard

Ratings are my judgement for a new brand account, not measured data.

| Format | Why it works | Who watches | Viral potential 1-5 | Production effort 1-5 (5 = hardest) | Conversion potential for DealDock 1-5 | Higgsfield-suitable? | Risks and notes |
|---|---|---|---|---|---|---|---|
| Talking head (founder) | Face, voice and a point of view build trust at zero cost | Solo creators, coaches | 3 | 2 | 4 | N | Hinglish caption accuracy; avoid monologue filler |
| Two-person skit | Relatable inbox chaos, shareable | Creators, assistants, managers | 4 | 4 | 3 | Partly (B-roll) | Needs sound and timing; keep fiction clearly fictional |
| Faceless text Reel | Fast, templated, scriptable | Creators scrolling silent | 3 | 2 | 3 | N | Generic kinetic-card trap |
| Carousel | Saveable frameworks, lead-magnet fit | Coaches, managers | 3 | 2 | 4 | N | Needs a 3:4-safe first slide |
| Demo / screen recording | Shows the product loop; strongest bottom-of-funnel | Creators with DM volume | 2 | 3 | 5 | N | Label sample data; no real DMs or Meta-approval claims |
| AI-generated story | Cinematic fiction at ₹0 stills; novelty | Meme-literate creators | 3 | 4 | 2 | Y (burst) | "AI slop" allergy; label required; never a fake testimonial |
| Meme Reel | Low effort, native format | Broad creator audience | 4 | 1 | 2 | N | Template and audio rights; original SFX only |

## Content ideas for DealDock

1. **Hook:** "CapCut is banned in India. This is the free setup we actually edit with." **Concept:** screen-record the Edits plus VN workflow in 30 seconds. **Format:** demo / talking head. **Objective:** trust and reach. **Target:** solo creators in India.
2. **Hook:** "Your business account can't use trending audio. Here's what it can." **Concept:** three clear rules (Sound Collection, own audio, licensed) with a note to check your own Audio picker. **Format:** faceless text or carousel. **Objective:** reach and saves. **Target:** creators, coaches, managers.
3. **Hook:** "Hinglish captions in two minutes, free." **Concept:** transcribe, fix with a chat assistant, burn in. **Format:** tutorial screen recording. **Objective:** reach and trust. **Target:** Hinglish-speaking creators.
4. **Hook:** "Which of these DMs is the money?" **Concept:** four sample DMs (labelled sample data), viewer guesses, reveal labels. **Format:** demo. **Objective:** leads. **Target:** coaches with paid programs.
5. **Hook:** "Estimated money is not confirmed money." **Concept:** the difference between an estimate on a thread and a payment marked paid, in a labelled sample. **Format:** demo / carousel. **Objective:** trust and leads. **Target:** all ICPs.
6. **Hook:** "POV: 47 unread DMs and one of them is a brand deal." **Concept:** a founder scrolls past a pile; an original thud SFX on the key message. **Format:** meme. **Objective:** reach. **Target:** creators and assistants.
7. **Hook:** "My assistant replies in my voice. I still press send." **Concept:** a fictional creator-plus-VA skit about approval before sending, with a labelled sample draft. **Format:** skit. **Objective:** leads. **Target:** creators with assistants.
8. **Hook:** "How we label AI on our own account." **Concept:** founders show the label, the in-frame tag and why. **Format:** talking head. **Objective:** trust. **Target:** AI-sceptical creators.
9. **Hook:** "Eight DM labels every creator needs." **Concept:** brand deal, coaching lead, course question, other sale, fan, spam, personal, unsure, as a swipe carousel. **Format:** carousel. **Objective:** saves and leads. **Target:** coaches, managers.
10. **Hook:** "A brand deal sat in Message Requests for nine days." **Concept:** short AI-character fiction (labelled) told in stills plus TTS. **Format:** AI story. **Objective:** reach. **Target:** brand-deal creators.
11. **Hook:** "We make Reels for ₹0. Here's the exact stack." **Concept:** founders list the tools they used this week, with real time logs once they exist. **Format:** talking head. **Objective:** trust. **Target:** early-stage creators and founders.
12. **Hook:** "The inbox, sorted by money." **Concept:** HyperFrames template shot: sample threads re-sort by estimate, chip stays on screen. **Format:** faceless demo. **Objective:** leads. **Target:** managers.

## Sources

1. [Instagram Edits App Guide 2026 - SocialChamp, 24 Mar 2026](https://www.socialchamp.com/blog/instagram-edits/)
2. [Edits App by Instagram: How to Use It, Cost, What's New - Creatorflow, Nov 2026](https://creatorflow.so/blog/instagram-edits-app)
3. [Edits (app) - Wikipedia](https://en.wikipedia.org/wiki/Edits_(app))
4. [Instagram Edits for Mac Released - CineD, Nov 2026](http://www.cined.com/instagram-edits-for-mac-released-multi-track-timeline-lut-import-and-watermark-free-4k-export)
5. [Instagram updates, news and features - SocialBee, 9 Nov 2026](https://socialbee.com/blog/instagram-updates-news-features/)
6. [CapCut in India 2026: Banned? Status and Alternatives - Jitendra, Oct 2026](https://jitendra.co/capcut-in-india/)
7. [Is CapCut Banned in India? Status and 8 Free Alternatives - Comparecrest, 2026](https://comparecrest.com/capcut-alternatives-india/)
8. [Best AI Tools for Editing Instagram Reels in India (2026) - Ankit Pareek](https://ankitpareek.com/best-ai-tools-editing-instagram-reels/)
9. [VN Video Editor](https://www.vlognow.me/)
10. [DaVinci Resolve - Blackmagic Design](https://www.blackmagicdesign.com/products/davinciresolve)
11. [Descript pricing](https://www.descript.com/pricing)
12. [Kapwing pricing](https://www.kapwing.com/pricing)
13. [InShot](https://inshot.com/)
14. [Original content guidelines - Instagram Creators](https://creators.instagram.com/original-content-guidelines)
15. [Hinglish Subtitles Generator - WebGPU](https://webgpu.in/hinglish-subtitles); [Hinglish Caption Generator - CapsAI](https://capsai.co/hinglish-caption-generator); [Hinglish captions - VideoCaptions.ai](https://www.videocaptions.ai/captions-in/hinglish)
16. [How to Add Subtitles to Instagram Reels (2026) - Subanana](https://subanana.com/en/blog/how-to-add-subtitles-instagram-reels)
17. [Whisper model card - OpenAI](https://github.com/openai/whisper/blob/main/model-card.md)
18. [Remotion captions docs](https://www.remotion.dev/docs/captions/)
19. [ElevenLabs pricing](https://elevenlabs.io/pricing); [Terms of Use](https://elevenlabs.io/terms-of-use); [billing docs](https://elevenlabs.io/docs/overview/administration/billing); [Voice library](https://elevenlabs.io/voice-library)
20. [Gemini speech generation docs](https://aistudio.google.com/docs/speech-generation); [Gemini API pricing](https://aistudio.google.com/docs/pricing)
21. [Sarvam AI pricing](https://www.sarvam.ai/api-pricing)
22. [Personality rights - Wikipedia](https://en.wikipedia.org/wiki/Personality_rights); [Regulation of artificial intelligence - Wikipedia](https://en.wikipedia.org/wiki/Regulation_of_artificial_intelligence)
23. [Meta Music Guidelines](https://www.facebook.com/legal/music_guidelines)
24. [Instagram Music Library for Business Accounts - Lilach Bullock, Nov 2026](https://www.lilachbullock.com/instagram-music-library-business-accounts/)
25. [Can You Use Copyrighted Music on Instagram? - Foxi Music, 2 Oct 2026](https://www.foximusic.com/blog/instagram-reels-music-copyright-legal-guide/)
26. [Instagram Business Accounts and Music Copyright Lawsuits - SRIP Law](https://sriplaw.com/blog/instagram-business-accounts-and-copyright/)
27. [Freesound FAQ](https://freesound.org/help/faq/); [Pixabay license summary](https://pixabay.com/service/license-summary/); [YouTube Audio Library help](https://support.google.com/youtube/answer/3376882)
28. [Gemini subscriptions](https://gemini.google/subscriptions/); [Gemini Apps usage limits](https://support.google.com/gemini/answer/16275805); [Google AI plans](https://one.google.com/about/google-ai-plans/)
29. [Introducing Vibes - Meta, Sep 2025](https://about.fb.com/news/2025/09/introducing-vibes-ai-videos/)
30. [Sora - Wikipedia](https://en.wikipedia.org/wiki/Sora_(text-to-video_model)); [Kling AI - Wikipedia](https://en.wikipedia.org/wiki/Kling_AI); [Veo - Wikipedia](https://en.wikipedia.org/wiki/Veo_(text-to-video_model))
31. [Pika pricing](https://pika.art/pricing)
32. [Meta's approach to labeling AI-generated content, Apr 2024](https://about.fb.com/news/2024/04/metas-approach-to-labeling-ai-generated-content-and-manipulated-media/)
33. [FTC Disclosures 101 for Social Media Influencers](https://www.ftc.gov/business-guidance/resources/disclosures-101-social-media-influencers)
34. [Figma pricing](https://www.figma.com/pricing/)
35. [Record the screen on iPhone - Apple Support](https://support.apple.com/en-us/102653); [Record your Android screen - Google](https://support.google.com/android/answer/9075928)
36. [Remotion license pricing](https://www.remotion.dev/docs/license/pricing.md); [HyperFrames](https://hyperframes.heygen.com/)
37. [How to schedule Instagram posts - Hootsuite, 29 Apr 2025](https://blog.hootsuite.com/how-to-schedule-instagram-posts/)
38. [Instagram content publishing - Meta for Developers](https://developers.facebook.com/docs/instagram-platform/content-publishing/)
39. [Instagram Reel Size - Hopper HQ, 18 Sep 2026](https://www.hopperhq.com/blog/instagram-reel-size/); [Instagram Reels Size and Specs - Reap, 26 Oct 2026](https://reap.video/blog/instagram-reels-size); [Reels Safe Zone - Revid, 13 Oct 2026](https://www.revid.ai/instagram-reels-safe-zone); [Reels aspect ratio - PostEverywhere, 15 May 2026](https://posteverywhere.ai/blog/instagram-reels-aspect-ratio); [Instagram grid size guide - Oktopost](https://www.oktopost.com/blog/instagram-grid-size-guide/)
40. [YouTube Shorts upload help](https://support.google.com/youtube/answer/10059070)
41. [LinkedIn video help](https://www.linkedin.com/help/linkedin/answer/a7174587)
41a. [Instagram Edits adds bilingual captions - GSMArena, Jul 2026](https://www.gsmarena.com/instagram_edits_adds_support_for_bilingual_captions_new_templates-news-73546.php); [Kompozy](https://kompozy.io/news/instagram-edits-bilingual-captions-ai-tools)
41b. [Kling AI pricing 2026 - eesel](https://www.eesel.ai/blog/kling-ai-pricing); [Kling AI free tier 2026 - aireiter](https://aireiter.com/blog/kling-ai-free-tier-2026); [Hailuo free credits - Atlas Cloud](https://www.atlascloud.ai/blog/tips/hailuo-ai-free-credits); [Hailuo AI review 2026 - AI Tools Police](https://aitoolspolice.com/reviews/hailuo-ai/)
41c. [Meta spins out Vibes - TechBuzz](https://www.techbuzz.ai/articles/meta-spins-out-vibes-as-standalone-ai-video-app); [Meta Vibes goes standalone - Bonega](https://bonega.ai/en/blog/meta-vibes-standalone-ai-video-social-platform-2026)
41d. [X video size, Sep 2026 - PostFast](https://postfa.st/sizes/x/video); [Twitter/X video specs 2026 - Nemo](https://www.nemovideo.com/blog/twitter-video-specs-guide-2026)
41e. [Fake Instagram DM generator - MimicPost](https://mimicpost.com/tools/instagram-dm); [Zeoob](https://zeoob.com/generate-instagram-chat/); [Common Ninja](https://www.commoninja.com/free-tools/social-media/fake-instagram-dm-generator)
41f. [Instagram Reels analytics 2026 - Sociality.io](https://sociality.io/blog/instagram-reels-analytics/); [Skip rate and retention - Babbleboxx](https://www.babbleboxx.com/post/instagram-adds-reels-retention-skip-rate-what-influencer-marketers-should-do-next); [How to read Instagram Insights 2026 - FrameOS](https://frameos.studio/blog/how-to-read-instagram-insights)
41g. [Music for Instagram Reels legal guide - Foxi Music](https://www.foximusic.com/blog/music-for-video-reel-legal-guide-choosing-safe-tracks/); [Instagram business account music - Sirency](https://www.sirency.com/blog/instagram-music-business-account)
42. Internal: [research-v2 production-research.md](../../research-v2/production-research.md), [production-tools.csv](../../research-v2/production-tools.csv), [generated-demo-treatment.md](../../research-v2/generated-demo-treatment.md), [PIPELINE.md](../../../../PIPELINE.md)
43. **[Observation]** Local machine facts (Intel Iris Xe, 23.5 GB RAM, FFmpeg 9.0 on PATH; whisper.cpp test-stub models) and `support.tiktok.com` connection refused from this network, 12 Nov 2026.
