# Brand deal reply (DealDock reel)

Client: DealDock (`../../CLIENT.md`). 9:16, 1080 x 1920, 30 fps, 65.5 s. Voice: user supplied Priya take.

**v3 (23 Nov 2026) is the calm version**: about one effect per section, ducked under the voice, a soft music bed, backgrounds and camera moves only at section changes, everything inside Instagram's safe zone. Rules in `../../research/instagram-2026-11/reel-craft-rules.md`.

**v2 was motion graphics only (no character)**: background and transition change per section, floating elements, camera move about every second, more sound effects. v1 with the character is kept in `versions/*-v1-with-character.*.txt` and `exports/DealDock-Brand-Deal-Reply-v1.mp4`.
Two voice versions share one design:

| Version | Voice | Edit | Composition | Render |
| --- | --- | --- | --- | --- |
| Hinglish | Priya (`assets/voiceover/priya-brand-deal-v1.mp3`) | `content.ts` | `DealDockBrandDealReply` | `tools/render.ps1 -Version v4` |
| English | Jessica (`assets/voiceover/jessica-brand-deal-en-v1.mp3`, 62.4 s) | `content-en.ts` | `DealDockBrandDealReplyEN` | `tools/render-en.ps1 -Version v3` |

Backgrounds, transitions, screen shakes and sound effects are built from each version's timings in `cues.ts`, so a change there applies to both.

## How to change something

Almost everything you would want to change is in **`content.ts`** (Hinglish) or **`content-en.ts`** (English):

| To change | Edit in `content.ts` |
| --- | --- |
| Any on-screen word, the brand name, chat messages, templates, keyword chips | `TX` |
| When a section starts (seconds in the voiceover) | `T` |
| Smaller moments: a card landing, a stamp, a tap | `M` |
| Background look, transition and floating elements per section | `cues.ts` (both versions), or edit `SCENES` at the bottom of one content file |
| Screen shakes and sound effects | `cues.ts` (both), or push to `SFX` in one content file |

Backgrounds: ink yellow purple white red green pink grey sky. Transitions: circle slide bars glitch zoom cut.
Floating elements: heart play eye question dot ring bell chat star x check box calendar clock wallet sweat plane cloud bookmark plus spark.

Word highlights are set next to each line in `BrandDealReply.tsx` (`hl={[...]}`). If you change a highlighted word in `TX`, change it there too.
Colours (`C`, `THEMES`) and the scene layouts are in `BrandDealReply.tsx`. The character rig is still available for other DealDock videos in `../../character/MantaScout.tsx`.

## Preview while editing

```powershell
cd motion-studio
npx remotion studio
```

Open `DealDockBrandDealReply`. Saving `content.ts` updates the preview straight away.

## Render a new version

```powershell
.\motion-studio\src\clients\dealdock\videos\brand-deal-reply\tools\render.ps1 -Version v2
```

It snapshots the source into `versions/`, renders, masters loudness, saves `exports/DealDock-Brand-Deal-Reply-v2.mp4` plus a copy in `data/exports/`, and runs QA. It refuses to overwrite an existing version.

## Other files

| Path | Contents |
| --- | --- |
| `script.md` | Approved voiceover script |
| `notes/timing.md` | Beat by beat timing, visuals and mascot acting |
| `notes/voice-timing.json`, `notes/voice-env.json` | Hinglish Whisper transcript, voice envelope |
| `notes/voice-timing-en.json`, `notes/voice-env-en.json` | English Whisper word timings, voice envelope |
| `notes/credits.md` | Asset sources and licences |
| `assets/voiceover/` | Original Priya MP3 (never edited) |
| `assets/audio/` | Music and sound effects (copies of the runtime files) |
| `tools/make_audio.py` | Rebuilds voice envelope, v1 sound effects and music |
| `tools/make_music_soft.py` | Rebuilds the soft music bed used from v3 |
| `tools/make_sfx_v2.py` | Rebuilds the extra v2 effects (whip, glitch, sparkle, bell, swoosh, plane, tap, rumble) |
| `tools/stills.mjs` | Renders review stills at chosen seconds |

Runtime media lives in `motion-studio/public/clients/dealdock/brand-deal-reply/`. Keep it in sync with `assets/`.
