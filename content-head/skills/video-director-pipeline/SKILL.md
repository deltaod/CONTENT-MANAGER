---
name: video-director-pipeline
description: DealDock only (this repo). Plans and builds a DealDock Reel as code in video-studio, from an approved script, a team-supplied voice-over and a picked Style, Motion and Mix, through storyboard, build, render and review. Used by dealdock-make-video; do not use for other brands.
---

# video-director-pipeline (DealDock)

Written for this repo from DealDock's own build notes (`video-code/videos/*/README.md` and `notes/`). **Licence note:** the video engine is Remotion (`video-studio/package.json`). Remotion is free for individuals and companies of up to three people; a larger company needs a Remotion company licence (https://www.remotion.dev/license). Check this before the team grows. Nothing else here is copied from another client or third party; effects and music beds are synthesized in `video-studio/tools/sfx_lib.py`.

Inputs you must have before building: the approved script (3 hooks, voice-over block, picture plan), the team's voice-over MP3, and the team's picks for Style (from `content-head/playbooks/video-styles.md`), Motion (1 light, 2 medium, 3 heavy) and Mix (1 graphics, 2 + stock, 3 + AI images, 4 all). If any is missing, stop and ask. The rules in `content-head/playbooks/video-rules.md` apply to every step.

## 1. Plan (files in `python content-head/tools/folders.py where plan --slug <slug>`)
- `brief.md`: goal, one viewer, the one thing to remember, the chosen Style / Motion / Mix, length.
- `timing.md`: word timings from the voice (use `ffprobe` and a transcript; whisper if installed with `setup.py --heavy`). Cut points follow the voice.
- `storyboard.md`: one row per beat: time, voice line, picture, on-screen text, sound. Faceless: drawn UI, type, shapes, objects.
- Show the storyboard to the team and **stop for approval**.

## 2. Build (code in `video-code/videos/<slug>/`, assets in `video-assets/<slug>/`)
- Folders via `python content-head/tools/folders.py where code --slug <slug>` and `where assets --slug <slug>`. Never link or duplicate folders.
- Code: `<Name>.tsx` (composition), `content.ts` / `timing.ts` (copy and timings), `README.md`, `script.md`, `notes/`. Copy the closest existing video as a starting point (`brand-deal-reply` for a chat/inbox story, `how-a-brand-deal-works` for a stepped explainer, `detective-board-v5` for an investigation).
- Load files only with `staticFile("<slug>/<file>")`; `video-assets/` is the public folder.
- Register the composition in `video-studio/src/Root.tsx` (id `DealDock<Name>`, 1080 x 1920, 30 fps).
- Voice goes in `video-assets/<slug>/voice.mp3`. Music and effects: a small `tools/make_audio.py` in the video folder that calls `video-studio/tools/sfx_lib.py` (copy `how-a-brand-deal-works/tools/make_audio.py`).
- Add the video to `brands/dealdock/client.json` `videos`, and its hand-off folder `VIDEO/DealDock/<Name>/` with `1 Reference`, `2 Raw Video`, `3 Assets`, `4 Edited Video` (`folders.py where handoff --name "<Name>" --create`).

## 3. Check while building
- `cd video-studio && npm run typecheck`
- Stills: `npx remotion still src/index.ts <CompositionId> out/<slug>/f.png --frame=<n>`; look at the first frame, the hook, a mid beat and the end at phone size. Text inside the safe box.
- Preview a few seconds: `python content-head/tools/render_video.py <CompositionId> --name "<Name>" --version preview --frames 0-90 --no-master`.

## 4. Render, master, sound check
`python content-head/tools/render_video.py <CompositionId> --name "<Name>" --version v1 --vo <voice.mp3> --music <music> --sfx <sfx folder>`
It renders, masters to -14 LUFS / -2 dBTP, writes the mp4 to `VIDEO/DealDock/<Name>/4 Edited Video/` and runs the sound check. **Any FAIL means fix and render a new version.** Keep versions: a new `--version` each time; copy `content.ts` and the composition into `versions/` first when the edit changes a lot.

## 5. Review
Make a contact sheet and key stills, run the audience panel on the cut, then hand over (`dealdock-make-video` step 6).

## Styles
Only styles in `content-head/playbooks/video-styles.md` are allowed. Build each from its name and "good for" note. Never add a face, mascot or Manta Scout; never show a price or a feature that is not live.
