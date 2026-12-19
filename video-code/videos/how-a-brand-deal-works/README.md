# How a brand deal works

Client: DealDock (`../../CLIENT.md`)

## Brief

- Goal: an informative explainer. The 7 stages of a brand deal, with one thing to check at each stage. DealDock appears at the end as the helper.
- Format: 9:16, 1080 x 1920, 30 fps
- Length: 54 s (50.8 s of voice plus a 3 s logo sting)
- Voice: user-supplied ElevenLabs Jessica take, `assets/voiceover/jessica-brand-deal-works-v4.mp3`. The edit follows its word timings in `timing.ts`.
- CTA: DealDock logo sting. "Every deal. In view."
- References: R4 (explainer structure), R6 (morphing card), R1 and R5 (type), R2 (italic serif and highlighter), R3 (sting). See `../../reference/reels-2026-11-25/analysis/SUMMARY.md`.

## Files

| Path | Contents |
| --- | --- |
| `script.md` | Approved script and revisions |
| `assets/footage/`, `assets/graphics/` | Footage and images used in this video |
| `assets/voiceover/`, `assets/audio/` | Voiceover takes, music, sound effects |
| `notes/` | Timing, shot list, credits (`notes/credits.md`), review frames |
| `exports/` | Every delivered render. Never overwrite an approved version. |
| `versions/` | Source and Frameforge timeline snapshots before each revision |

Remotion code for this video goes in this folder. Runtime media goes in `video-assets/how-a-brand-deal-works/` and is loaded with `staticFile('how-a-brand-deal-works/<file>')`. Keep a copy of every runtime file in `assets/`.

Name exports `<Client>-<Video>-vN.mp4`. Each delivery also lands in `VIDEO/DealDock/<Name>/4 Edited Video/` (render_video.py does this).

## Status

- v1: rendered 25 Nov 2026, waiting for your review.

## How to change something

- Timings: `timing.ts`, in seconds, from the voice.
- Words, cards and layout: `HowABrandDealWorks.tsx`. There's one component per step: `Hook`, `S1` to `S7`, `Recap`, `DealDock`, `Sting`. Sound effects are in the `SFX` list.
- Stills: `cd video-studio && npx remotion still src/index.ts <CompositionId> out/f.png --frame=<n>`
- Render a new version: `python content-head/tools/render_video.py DealDockHowABrandDealWorks --name "How A Brand Deal Works" --version v7`. It renders, masters to -14 LUFS and runs the sound check. Make the music and effects first with `python video-code/videos/how-a-brand-deal-works/tools/make_audio.py`; the voice-over MP3 goes in `video-assets/how-a-brand-deal-works/voice.mp3`.

