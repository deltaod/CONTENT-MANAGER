---
name: dealdock-make-video
description: DealDock only (the DEALDOCK CONTENT MANAGER workspace). The one routine for DealDock's content video (Reel, short, explainer, ad). It runs strategy, a fresh topic, the script with 3 hooks, checks, the style rotation, the build with the shared VIDEO EDITOR tools and delivery. Use for "make a reel for DealDock", "next video", "make a video about…".
---

# /dealdock-make-video

ROOT = the repo root (the folder holding the top-level `SKILL.md`). B = `ROOT/brands/dealdock`. EDITOR = `C:\Users\Nahush Patel\Desktop\VIDEO EDITOR` (shared video tools only, no DealDock data). Start with the dealdock-content-head router (`ROOT/content-head/skills/dealdock-content-head/SKILL.md`). A video means the platform is Instagram (Reels) unless the user names another one.


**Product content:** if the piece is about DealDock itself, first read the "Product sources" block at the top of `B/strategy/offer-and-claims.md` and open the PRD and app docs it names. Every product claim must match them.

1. **Topic.**
   - If the user hasn't chosen an idea, run `/dealdock-content-radar` for the video platform.
   - Use the idea's row in `B/plan/ideas-log.md`.
   - Relevance test: would the brand's **buying** audience (`B/strategy/audience.md`) care? If only casual scrollers would, drop it.
2. **Script.** Run `/dealdock-script-writer` (it first runs the `dealdock-benchmark-scout`: 10+ top brands in the same format). It writes 3 hooks, the voice-over block and the picture plan, then the dealdock-fact-checker and dealdock-audience-panel checks. **Stop here until the user drops the voice-over MP3** in `ROOT/VIDEO/DealDock/_Content/0 Record Voice/<piece>/` (or sends it), unless they say to reuse an existing one.
3. **Style.** Use the next unused style for this brand (`ROOT/content-head/playbooks/video-styles.md`). Tell the user which one, and mark it In progress.
4. **Build.**
   - Run the build in EDITOR (the shared video tools) with the `video-director-pipeline` skill (`EDITOR/.claude/skills/video-director-pipeline/SKILL.md`). Its plan files go to `B/notes/plans/<video-slug>/`.
   - After the storyboard is approved, create the code folder `ROOT/video-code/videos/<video-slug>/` (the editor sees it as `EDITOR/motion-studio/src/clients/dealdock/videos/<video-slug>/`; import it in `EDITOR/motion-studio/src/Root.tsx`), runtime assets in `ROOT/video-assets/<video-slug>/`, the hand-off `ROOT/VIDEO/DealDock/<Name>/` with `1 Reference`, `2 Raw Video`, `3 Assets`, `4 Edited Video`, and add the video to `B/client.json` `videos`.
   - Render from EDITOR/motion-studio (its node_modules). Write nothing DealDock-specific anywhere else in EDITOR.
   - Use the style's own skill if it has one.
   - Follow `EDITOR/AGENTS.md` for voice, copy, sound and delivery rules.
   - Video spec: 9:16, 1080×1920. Text inside the platform's safe zone (`ROOT/content-head/platforms/instagram/specs.md`). Sound rules per video-styles.md.
   - Review loop: a contact sheet and key stills.
5. **Sound check (automatic, every preview and every final render).**
   - Run `python ROOT/content-head/tools/sound_check.py <video.mp4> --vo <vo> --music <music bed> --sfx <sfx bus> --platform <p>`. Use the stems from the build. If there are none, split the mix with Demucs first.
   - The checks and fixes are in `ROOT/content-head/playbooks/sound-check.md`: −14 LUFS, true peak, clipping, voice ≥10 dB over music, SFX well under the voice, no dead air, a clean ending, licences.
   - **Any FAIL: fix the mix and run it again.** Never deliver a failing video. Listen to the WARN items and fix them, or say why they're fine.
   - Include the result table in the delivery message.
6. **Deliver.**
   - Put the mp4 in `ROOT/VIDEO/DealDock/<Name>/4 Edited Video/`, then send it with SendUserFile. Include the poster, the .srt and the credits.
   - Mark the style Done. Set the ideas log to `built`. Add a calendar row with status `built`.
7. **Next.** Run `/dealdock-publish-pack` for the platform in scope. Add a Trial Reel when the opening is untested. News posts within 48 h.

Turning viewers into buyers (when it fits, never forced): a free tool or template behind "comment <WORD>", or an email or WhatsApp list. The brand appears inside the story of a problem, never as an ad read. Check every claim against `B/strategy/offer-and-claims.md`.
