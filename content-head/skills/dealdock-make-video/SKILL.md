---
name: dealdock-make-video
description: DealDock only (this repo). The one routine for DealDock's content video (Reel, short, explainer, ad). It runs strategy, a fresh topic, the script with 3 hooks, checks, the team's style picks, the build and render in the in-repo video-studio, the sound check and delivery. Use for "make a reel for DealDock", "next video", "make a video about…".
---

# /dealdock-make-video

ROOT = the repo root (the folder this repo was cloned into). B = `ROOT/brands/dealdock`. Everything for video lives in this repo: code in `video-code/`, assets in `video-assets/`, the render project in `video-studio/`. First run on a new PC: `python content-head/tools/setup.py`. Start with the dealdock-content-head router (`ROOT/content-head/skills/dealdock-content-head/SKILL.md`). A video means Instagram (Reels) unless the user names another platform.

**Where files go: always ask `folders.py`**, never guess a path: `python content-head/tools/folders.py where <key> [--slug S] [--name N]`.

| What | `where` key | Resolves to |
|---|---|---|
| Plan files | `plan --slug S` | `brands/dealdock/notes/plans/S` |
| Video code | `code --slug S` | `video-code/videos/S` |
| Video assets | `assets --slug S` | `video-assets/S` |
| Voice-over drop | `voice --slug S` | `VIDEO/DealDock/_Content/0 Record Voice/S` |
| Style picks | `style_picks --slug S` | `VIDEO/DealDock/_Content/1b Style Picks/S` |
| Hand-off | `handoff --name N` | `VIDEO/DealDock/N` |
| Final mp4 | `edited --name N` | `VIDEO/DealDock/N/4 Edited Video` |
| Raw renders | `render --slug S` | `video-studio/out/S` |

Rules that never bend: the voice-over gate (no build without the team's MP3), the sound check on every render (any FAIL = fix), no prices, no features that are not live, faceless (no mascot, no Manta Scout, no founder face), Claude never posts. Details: `ROOT/content-head/playbooks/video-rules.md`.

**Product content:** if the piece is about DealDock itself, first read the "Product sources" block at the top of `B/strategy/offer-and-claims.md` and open the PRD and app docs it names. Every product claim must match them.

1. **Topic.**
   - If the user hasn't chosen an idea, run `/dealdock-content-radar` for the video platform.
   - Use the idea's row in `B/plan/ideas-log.md`.
   - Relevance test: would the brand's **buying** audience (`B/strategy/audience.md`) care? If only casual scrollers would, drop it.
2. **Script.** Run `/dealdock-script-writer` (it first runs `dealdock-benchmark-scout`). It writes **3 hooks** from different formulas, the voice-over block and the picture plan, then `dealdock-fact-checker` and `dealdock-audience-panel` run. The first 3 seconds, captions, safe zone, length and ending follow `video-rules.md`. **Stop here until the team drops the voice-over MP3** in the `voice` folder (or sends it), unless they say to reuse an existing one.
3. **Style picks (chosen by content, not by rotation).** *The old "next unused style" rotation rule is superseded as of 19 Dec 2026.*
   - Read the finished script and shortlist **3 or 4** styles from `ROOT/content-head/playbooks/video-styles.md` that fit this content. Prefer styles not yet used (`B/client.json` `videos`, and the Sheet's Video Styles tab if you can read it). One line each on why it fits.
   - Build the pick pack in the `style_picks` folder: numbered **Style** options, **Motion 1-3** (1 light, 2 medium, 3 heavy) and **Mix 1-4** (1 graphics, 2 graphics + stock, 3 graphics + AI images, 4 all), as `style.png`, `motion.png`, `mix.png`, `options.json`; then `python content-head/tools/post_review.py styles <piece>`.
   - **Stop until the team has picked a Style, a Motion and a Mix.** Mockups and picks are never postable.
4. **Build and render, only in `video-studio/`.** Follow `ROOT/content-head/skills/video-director-pipeline/SKILL.md`: storyboard (stop for approval) -> code in the `code` folder, assets in the `assets` folder, composition registered in `video-studio/src/Root.tsx` -> typecheck, stills, preview -> render with `python content-head/tools/render_video.py <CompositionId> --name "<Name>" --version v1 ...`. Do not use any tool outside this repo.
5. **Sound check (automatic, every preview and every final render).** `render_video.py` runs `python content-head/tools/sound_check.py <video.mp4> --vo <vo> --music <music> --sfx <sfx> --platform instagram`. Targets and fixes: `ROOT/content-head/playbooks/sound-check.md` (-14 LUFS, true peak, clipping, voice at least 10 dB over music, no dead air, clean ending, licences). **Any FAIL: fix the mix and render a new version.** Never deliver a failing video. Handle WARN items or say why they are fine. Put the result table in the delivery message.
6. **Deliver.**
   - The mp4 is in the `edited` folder (render_video.py put it there). Send it with SendUserFile with the poster, the .srt and the credits.
   - Add the video to `B/client.json` `videos`, set the ideas log to `built`, add a calendar row with status `built`, record the style as used.
7. **Next.** Run `/dealdock-publish-pack` for the platform in scope. Add a Trial Reel when the opening is untested. News posts within 48 h.

Turning viewers into buyers (when it fits, never forced): a free tool or template behind "comment <WORD>", or an email or WhatsApp list. The brand appears inside the story of a problem, never as an ad read. Check every claim against `B/strategy/offer-and-claims.md`.
