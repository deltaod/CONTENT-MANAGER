# DealDock

Your own product. DealDock finds promising customer conversations in the DMs, keeps them in view, drafts a reply you can edit, and you approve every send. When a sale is confirmed it keeps a clear record.

DealDock is a separate brand from Get Web Digital and Get5Star. Do not mix them unless asked. Machine readable details are in `client.json`.

## Brand

- Logo: `brand/logo/dealdock-logo.svg` (orange `#FF7A1A` "d" on ink `#191D1B` rounded tile with a tag ring; orange since 27 Nov 2026, was yellow `#F9D84A`). Preview `dealdock-logo-preview.png` still shows the old yellow.
- Animated face rig: `video-code/character/MantaScout.tsx` (19 expressions, lip sync, body acting) over `manta_scout_faceless.png`, made by `brand/characters/manta-scout/make_faceless.py`.
- Character: **Manta Scout**, internal name Dock. `brand/characters/manta-scout/manta_scout_dealdock.png` (1155 x 855, transparent background) and the original SVG wrapper. A plush purple manta ray with ear fins, cream face and belly, wide wings, stubby legs, cream goggles with lavender lenses and a cheeky wink.
- The character is never named on screen or in the voiceover.
- Animate the real artwork. `reference/videoengine/dock-character-code/DockPuppet.tsx` already does this: it draws blinks, talking, winks and expressions over the artwork and moves the whole body, so the art is never cut apart.
- Tone: friendly, clever, a little funny. Faceless and brand led.

## Rules for every video

Decided 26 Nov 2026 for all content (videos, posts, LinkedIn): faceless and brand led, no prices in content, LinkedIn as a company page, free tools only. Details in `strategy/offer-and-claims.md`.


- Use the actual logo and supplied character art.
- No founder identity or voice clone.
- Label product UI as sample data or product preview.
- No money amounts unless you ask. A price question like "What's the price?" is fine.
- The full continuous voice recording drives the edit. Never split it or change its speed to fit visuals. Spoken examples appear one by one, when they are said.
- Recorded SFX at the actual visual event, narration above effects and music.

## Voice

- Launch video: ElevenLabs Eric v2, approved 10 Nov 2026.
- Character episodes: ElevenLabs Jessica was used on a Free tier account, which is not cleared for commercial posting.

## Folder map

| Folder | Contents |
| --- | --- |
| `brand/logo/` | Logo SVG and preview |
| `brand/characters/manta-scout/` | Character artwork |
| `research/instagram-2026-11/` | Instagram algorithm, safe zones, music rights and the reel craft rules (`reel-craft-rules.md`). Read before editing any reel. |
| `reference/videoengine/` | Earlier DealDock work from the VIDEOENGINE repo: launch video plan and narration, Exposure episode, Dock puppet code and art, DealDock Remotion source. Media files were not in the repo. |
| `reference/reels-2026-11-25/` | Six reference reels studied frame by frame, with scripts, hooks and what to borrow. Read `analysis/SUMMARY.md` when planning any DealDock reel |
| `strategy/`, `platforms/`, `plan/`, `pieces/`, `analytics/` | The content head's files for DealDock (voice, audience, claims, pillars, playbook, research topics, ideas, scripts, results). See `content-head/README.md` |
| `video-code/videos/<video>/` | One folder per video (code). The `character/` rig also stays there |

## Videos

| Video | Folder | Status |
| --- | --- | --- |
| Brand deal reply | `video-code/videos/brand-deal-reply/` | Hinglish v3 (65.6 s) and English v2 (Jessica, 64.5 s), calm mix, motion graphics only, 9:16. Hinglish v1 with character kept. Edit `content.ts`, render with `tools/render.ps1` |
| How a brand deal works | `video-code/videos/how-a-brand-deal-works/` | English v6 (Jessica, 54 s) for review: coral look, plain unlabelled serum bottle (Codex image, see assets/codex/SOURCE.md), sound effects about 9 dB quieter with the harsh ones removed. Ledgers in notes/. v1 to v5 kept. R4 Bluetooth-explainer look: flat colour scenes, object actors, recap strips, sting. Render with `tools/render.ps1 -Version vN` |
| Views don't pay bills | `video-code/videos/views-dont-pay-bills/` | Script v2 only |

## Missing

- `manta_scout_editable.svg` (the vector version mentioned inside the supplied SVG) was not supplied.
- The finished launch video, Eric narration and Exposure media were stored on `E:/Codex/Projects/`, which is not on this PC.
- Instagram and X handles: not recorded anywhere yet (website is https://dealdock.io).
