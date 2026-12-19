# Sound check (every video, any brand, automatic)

`/dealdock-make-video` runs this **before every preview it shows and before delivery**. A video that fails a hard check is not delivered: fix it and run the check again. Report the result table to the user with the delivery.

## How to run it
```
python "C:/Users/Nahush Patel/Desktop/DEALDOCK CONTENT MANAGER/content-head/tools/sound_check.py" <final.mp4> [--vo vo.wav] [--music music.wav] [--sfx sfx.wav] [--platform instagram]
```
- Pass the stems the build used (the voice-over, the music bed, the SFX bus) when they exist. Then it also checks the balance between them.
- Without stems, run Demucs (`python -m demucs -n htdemucs --two-stems=vocals -o <cache> <audio.wav>`) on the final mix to get voice vs the rest, and pass those as `--vo` / `--music`.
- It prints a table and writes `sound-check.json` next to the video.

## Hard checks (fail = fix before delivery)
| Check | Target | Why |
|---|---|---|
| Integrated loudness | −14 LUFS ±1 (Instagram, X and LinkedIn all normalise near this) | Too quiet sounds weak after normalisation; too loud gets turned down and squashed |
| True peak | ≤ −1.0 dBTP | Stops clipping after platform re-encoding |
| Clipping | 0 samples at full scale | Audible distortion |
| Voice over music | Voice at least 10 dB louder than the music while the voice speaks | Words must be clear on phone speakers |
| Voice over SFX | Voice at least 15 dB over the SFX bus while the voice speaks; SFX about 20 dB under the voice overall | The user found bright, constant foley "irritating" |
| Dead air | No silence over 0.6 s inside the video; the first sound within 0.3 s | A silent opening loses the 0–3 s hold |
| Ending | No abrupt cut: the music tail fades over at least 0.3 s, or ends on a beat | Peak-end rule: the last moment is remembered |

## Soft checks (warn, then use judgement)
| Check | Target |
|---|---|
| Loudness range (LRA) | 4–9 LU for speech content; over 11 means levels jump around |
| Music bed alone (no voice) | −24 to −28 LUFS short-term under the voice; may lift 3–6 dB in gaps without voice |
| SFX density | No more than about 1 SFX a second on average; no per-stroke or per-letter clicks; only actions visible on screen |
| Hiss / harsh highs | Foley is low-passed; no constant bright hiss in the 6–12 kHz band |
| Mono check | The mix still sounds right folded to mono (phone speakers): no phase cancel on the voice |
| Licence | Every music track and SFX is listed in the piece's CREDITS with its licence; no trending commercial tracks |

## Fixes for common problems
- **Too loud or too quiet:** run a two-pass `loudnorm` to I=−14, TP=−1.5, LRA=7. Measure first, then apply with `measured_*` values.
- **Music fighting the voice:** sidechain-duck the music 8–12 dB under the voice (`sidechaincompress`), or lower the bed and lift it in the gaps.
- **SFX too bright:** low-pass at 6–8 kHz, drop it 4–6 dB, and cut any SFX for something not on screen.
- **Dead air at the start:** trim the head, or start the music bed or room tone at frame 0.
