# Open-source Claude Code skills scan, 8 Dec 2026

Method: stars, licence, last push read from the GitHub API (api.github.com/repos/<owner>/<repo>) on 2026-12-08. Bash and gh were unavailable, so I used WebFetch on the API. Items marked (search only) were not verified on the repo page. Rules: free only, no paid APIs, no posting or auto-engagement bots. Every skill can run shell commands: read SKILL.md and any scripts/hooks before installing.

## Verified repos

| Repo | Stars | Licence | Last push | Status for DealDock |
|---|---|---|---|---|
| github.com/anthropics/skills | 205,760 | none declared (per-skill licences vary; some doc skills are source-available) | 2026-12-04 | INSTALLED (anthropic-skills). Check per-skill LICENSE before reuse. |
| github.com/obra/superpowers | 334,762 | MIT | 2026-12-08 | INSTALLED |
| github.com/remotion-dev/skills | 8,992 | none declared | 2026-12-07 | INSTALLED (remotion skills) |
| github.com/remotion-dev/remotion | 78,364 | NOASSERTION (Remotion licence: free for individuals and teams of up to 3, company licence needed above that) | 2026-12-08 | Engine already used. Check team size against the licence. |
| github.com/anthropics/claude-plugins-official | 49,414 | Apache-2.0 | 2026-12-08 | Marketplace of vetted plugins. Browse for new ones. |
| github.com/coreyhaines31/marketingskills | 65,121 | MIT | 2026-12-06 | NEW (the installed "marketing plugin" is a different one) |
| github.com/AgriciDaniel/claude-seo | 35,131 | MIT | 2026-12-01 | NEW. 29 sub-skills, 20 sub-agents. Extensions for live data may need paid APIs: skip those. |
| github.com/thedotmack/claude-mem | 122,203 | Apache-2.0 | 2026-12-08 | NEW. Persistent memory via hooks. |
| github.com/heygen-com/hyperframes | 97,349 | Apache-2.0 | 2026-12-08 | NEW as a repo. HTML-to-MP4 video, free Studio app. A HyperFrames MCP and /brag skills exist in this setup, but the repo's own skills are not listed as installed. |
| github.com/hesreallyhim/awesome-claude-code | 59,636 | NOASSERTION | 2026-12-08 | Directory only. Use it to discover, not install. |
| github.com/ComposioHQ/awesome-claude-skills | 81,236 | none | 2026-09-18 | Directory. Several Composio entries need a Composio account or API: avoid those. |
| github.com/travisvn/awesome-claude-skills | 16,035 | none | 2026-04-28 | Directory, stale (no push for 7 months). Skip. |
| github.com/vercel/satori | 14,263 | MPL-2.0 | 2026-12-08 | Library, not a skill. HTML/CSS to SVG, then PNG with resvg. Fast, no browser, but only a CSS subset (flexbox). |
| github.com/motion-canvas/motion-canvas | 20,828 | MIT | 2026-07-02 | Library. Slow since July. We already have Remotion, GSAP and manim, so low value. |
| github.com/SYSTRAN/faster-whisper | 27,341 | MIT | 2026-11-25 | Library for captions. Free, local. Likely already used by the video pipeline. |
| github.com/m-bain/whisperX | 26,585 | BSD-2-Clause | 2026-11-21 | Library. Word-level timestamps for captions. Free, local. |
| github.com/BayramAnnakov/claude-reflect | 2,019 | MIT | 2026-10-03 | NEW. Records corrections and preferences and syncs them to CLAUDE.md. |
| github.com/severity1/claude-code-auto-memory | 160 | MIT | 2026-04-18 | Auto-maintains CLAUDE.md. Small and 8 months quiet. |
| github.com/marcolang/marketing-skills | 73 | none | 2026-04-07 | Has instagram-carousel (HTML to 1080x1350 PNG). Tiny, no licence. Pattern only. |
| github.com/jeevanbavandla/instagram-carousel-skill | 16 | MIT | 2026-04-15 | Carousel to PNG via Playwright. Tiny. Pattern only. |

Notes on the star counts: they are what the API returned today. Anthropic's, superpowers' and claude-mem's counts are very large, so I would re-check on the repo page before quoting them outside the team.

## Found by search only (not verified on GitHub)
- tenfoldmarc/carousel-suite-skill (Puppeteer carousel render), qwwiwi/agentos-skills-public (carousel-instagram, loads Google Fonts at render time), jezweb/claude-skills (social-media-posts, about 946 stars per an aggregator), whawkinsiv/claude-code-skills (hooks and copywriting, about 230 stars), seranking/seo-skills (SE Ranking, likely needs their account), infrasity-labs/dev-gtm-claude-skills, severity1 and maddygoround claude-reflect (March 2026), claude-engram (20alexl), STRML memory-spec gist.

## Ranked top 10 NEW to add

1. coreyhaines31/marketingskills (writing, SEO, analytics, CRO). MIT, 65k stars, pushed 2 days ago. Copywriting, social, analytics-tracking, SEO skills in one pack. Overlaps with the installed social-media-skills, so install only the copywriting, page-CRO, analytics-tracking and ai-seo skills.
2. thedotmack/claude-mem (memory and hooks). Apache-2.0, very active. Captures session activity and injects context in later sessions. Risk: it compresses with an AI model and runs a background worker, so confirm it works with the Claude subscription and needs no paid API key. It would overlap with DealDock's desk.db and MEMORY.md, so pilot it on the content manager only.
3. heygen-com/hyperframes repo skills (video). Apache-2.0. HTML-to-MP4 fits the code-drawn video style and the free Studio app needs no API. Check that the rendering path does not call HeyGen's paid cloud.
4. BayramAnnakov/claude-reflect (memory and hooks). MIT. Turns the team's corrections ("not that colour, not that hook") into CLAUDE.md rules. This matches the existing rejected-and-preferences.md habit. Review the hook scripts first: it writes to CLAUDE.md files.
5. AgriciDaniel/claude-seo (SEO). MIT, 35k stars. For the website and blog, plus AI-search (GEO) audits. Use the free parts only and skip the live-data extensions.
6. anthropics/claude-plugins-official (discovery). Check its marketplace for vetted plugins before taking random repos. Install nothing blindly.
7. m-bain/whisperX (captions, video). BSD-2. Word-level timing for burned-in captions, local and free. Needs a GPU for speed, fine on CPU for short reels. Skip diarization (needs a Hugging Face token). Use only if faster-whisper timing is not good enough.
8. vercel/satori (IG carousel design). MPL-2.0. A fast HTML/CSS-to-PNG path with no headless browser, useful for bulk quote cards and data cards. Limited CSS, so keep Playwright for complex slides.
9. marcolang/marketing-skills instagram-carousel and jeevanbavandla/instagram-carousel-skill (carousel design). Do not install. Read their SKILL.md as a pattern for 1080x1350 export and compare with image-post. Both are tiny.
10. hesreallyhim/awesome-claude-code (discovery and hooks ideas). Browse its hooks and slash-command sections for QA and session-hygiene ideas. Not an install.

Where each fits: research and writing (1), memory and hooks (2, 4), video (3, 7), SEO and analytics (1, 5), carousel design (8, 9), QA (none verified in this scan; add a lint or check hook via the plugin-dev hook-development skill instead).

## Avoid
- travisvn/awesome-claude-skills: no push since April 2026, no licence.
- ComposioHQ/awesome-claude-skills: useful list, but many entries route through Composio's hosted service (account and API key). No licence on the repo.
- Any skill that posts, schedules or auto-engages (auto-like, auto-DM, auto-follow, Selenium or unofficial-API posting). Against policy. Note this includes some entries in marketing and growth packs: delete those skills after install.
- Tiny repos with no licence (marcolang/marketing-skills: 73 stars, none) and skills that fetch remote fonts or scripts at render time.
- seranking/seo-skills and the claude-seo live-data extensions: depend on paid or account-gated data.
- motion-canvas: duplicates Remotion, GSAP and manim, and slowed down after July.
- Already installed, so nothing to do: anthropics/skills, superpowers, remotion skills.

## Install checklist
Clone into an empty folder, read every SKILL.md plus anything in scripts/ and hooks/, look for curl or wget downloads, network calls and writes outside the project, pin a commit, then copy only the skills needed. Hooks (claude-mem, claude-reflect) run on every session, so test them in a throwaway project first.
