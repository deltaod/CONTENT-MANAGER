# Reel craft rules (distilled 23 Nov 2026)

Practical rules for editing Reels, from the saved research (`source/`) and the user's feedback on the Brand deal reply reel (v2, 22 Nov 2026): *the sound effects overpowered the voiceover, there were too many of them, and the constant waves and beats made it hard to keep attention.*

## 1. What Instagram rewards

- Ranking signals are **watch time, likes per reach and sends per reach**. Sends matter most for reaching non-followers. ([platform-mechanics.md](source/platform-mechanics.md), §1, Mosseri Jan 2025 and Oct 2026)
- **Skip rate** (viewers who leave in the first 3 seconds) and **share rate** are now at the top of each Reel's Insights. The hook has to land within 2 seconds. (production-stack, §6)
- Reels that are muted, watermarked, low resolution or mostly text are shown less. (platform-mechanics, §1)
- So the goal is a viewer who **understands and stays to the end**, not maximum activity. Every effect has to help the viewer follow the voice.

## 2. Safe zones (1080 x 1920)

- Instagram's UI covers the **top ~270 px**, the **bottom ~670 px** (username, caption, audio, Follow) and the **right-hand button column** (roughly x > 950 from y 1000 down). (production-stack, §2)
- Keep all text and key visuals inside **y 270 to 1250** and **x 60 to 960**. Backgrounds and decoration can run full bleed.

## 3. Motion pacing

- Decorative or simultaneous motion adds extraneous load and hurts recall; segment the explanation and let the viewer read. Trigger motion at real meaning points, not on a fixed schedule. (Web research: e-learning and data-video studies, practitioner guidance; Mayer coherence and segmenting principles)
- The rubric's failure mode: "text vanishes before reading; cuts interrupt comprehension"; the success mode: "transitions support meaning and the viewer has time to read, with no dead air or frantic motion". ([production-quality-rubric.md](source/production-quality-rubric.md))
- Rules applied from v3 on:
  - **One clear change per spoken idea** (roughly every 2 to 4 s), not every second.
  - **Camera moves only on a section change.** No continuous drifting, wobbling or punch-in on every word.
  - **Backgrounds change at section boundaries only**, about one every 3 to 5 s, with calm patterns (slow or still). No expanding "wave" rings behind text.
  - **Few, slow floating elements**, low contrast, never crossing text.
  - **Screen shake only on the 3 biggest hits.** No white flashes.
  - Text stays on screen long enough to read twice.

## 4. Sound mix

- Set the voice first; it is the loudest element and must stay intelligible on a phone speaker. (Web research: Storyblocks, Adorama, iZotope, Epidemic Sound)
- Reference levels (guidelines, not rules): dialogue about -12 to -15 dB, music about -18 to -22 dB, effects about -10 to -20 dB; music roughly 12 dB under the voice; duck music by about 6 to 12 dB while speaking. Over-ducking by 15 to 20 dB on every line sounds clumsy. (Storyblocks, Adobe forum, CapCut guide; vendor numbers are starting points)
- Rules applied from v3 on:
  - **About one effect per section**, only where something meaningful happens on screen (a stamp, a send, a reveal). No whip on every transition, no typing clicks loop, no risers or rumbles under speech.
  - Effects sit **under the voice**: they are also ducked while she speaks, and placed in the gaps between phrases where possible.
  - Music is a **soft bed**: no kick on every beat, no claps, about 12 dB under the voice and ducked further while she speaks.
  - Master: -14 LUFS integrated, true peak below -1.5 dBTP (convention, not a Meta requirement).
- Music rights: business accounts should use own audio, Meta Sound Collection or CC0/licensed tracks; keep a no-music master so music can be added natively. (production-stack, §4)

## 5. Before posting

- Watch once with sound on a phone speaker and once silent; check the hook, every transition and the last frame inside the safe zone. ([production-quality-rubric.md](source/production-quality-rubric.md))
- After posting, log skip rate, average watch time, retention drop-off second, share rate and saves.

## Sources (web research, 23 Nov 2026)

- [Storyblocks: how to balance audio in Premiere Pro](https://www.storyblocks.com/resources/tutorials/how-to-balance-audio-premiere-pro)
- [Adorama: mastering audio levels](https://www.adorama.com/alc/mastering-audio-levels/)
- [CapCut: audio ducking for clear dialogue](https://www.capcut.com/create/audio-ducking-for-clear-dialogue-in-video)
- [Adobe community: voice-over and music settings](https://community.adobe.com/t5/premiere-pro-discussions/help-with-audio-settings-for-voice-over-and-music/m-p/12039105)
- [iZotope: mixing techniques for video](https://www.izotope.com/en/learn/mixing-audio-for-video-part-4-mixing-techniques)
- [Epidemic Sound: getting the volume right](https://epidemicsound.com/blog/how-to-get-the-volume-right-in-your-videos)
- [The eLearning Coach: animations for learning](https://theelearningcoach.com/media/animations-for-learning/)
- [Colossyan: simplicity and clarity in video](https://www.colossyan.com/posts/simplicity-clarity-why-better-video-isnt-about-more-visuals/)
- [CapCut: explainer pacing](https://www.capcut.com/create/ai-video-generation-explainer-content-pacing-metaphors)
- [Springer: data-video segmentation study](https://link.springer.com/10.1007/s10639-024-13292-9)
