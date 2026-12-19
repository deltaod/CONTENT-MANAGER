# DealDock video rules

The rules every DealDock Reel, short or explainer follows: voice, copy, sound, safe zones and delivery. They apply on top of `rules.md`, `formats-and-hooks.md`, `sound-check.md` and `brands/dealdock/strategy/` (which win on product truth).

> **Where this came from.** These rules were collected from DealDock's own files in this repo (CLAUDE.md, the strategy folder, the Instagram pack, sound-check.md, the notes of the three built videos). The shared rules file of the old multi-client editor workspace was not available when this repo became standalone, so nothing was copied from it. If the team has a DealDock rule that is missing, add it here.

## Always true
- **Faceless.** No founder face, no presenter, no mascot, no Manta Scout. Motion graphics, drawn UI and objects only.
- **No prices.** Never show or say a price, plan name or discount.
- **Only live features.** Live today: Instagram DMs and email, a value-sorted inbox, a review queue, voice-matched drafts with human approval, and the closed-deal ledger. Never claim scam detection, invoices, payment reminders, nudges, auto-send or "coming soon". Check `brands/dealdock/strategy/offer-and-claims.md`.
- **Claude never posts.** It prepares files; the team posts. Reels with trending audio are posted by hand.
- **Real names only with permission.** Sample brands, creators and amounts on screen are labelled "Example".

## Voice-over
- The voice is **supplied by the team** (recorded or a cleared voice). A video is not built until the MP3 sits in `VIDEO/DealDock/_Content/0 Record Voice/<piece>/`. Never generate a voice and call it final.
- An AI voice carries the AI label when posted (`rules.md`).
- Build the edit from the voice's real word timings, not from the script's guessed timings.
- Read it aloud first: short sentences, one idea per line, numbers spoken plainly.

## First 3 seconds
- Sound within 0.3 s; no logo, no greeting, no brand name first.
- The first frame already shows the hook as large text and a clear moving subject.
- Cold open in 2-3 s, then stakes, then the turn (`formats-and-hooks.md`, "Script spine").

## Hooks
- Every video has **3 hooks** from different formulas (`formats-and-hooks.md`). The audience panel ranks them; the team picks; the runner-up may be tested as a Trial Reel.

## On-screen text and captions
- Captions are burned in for every spoken line (many watch with sound off), high contrast, 2 lines at most, 5-7 words a line.
- Keep every caption and key graphic inside the 9:16 safe box: nothing in the top 14%, the right 12% or the bottom 35% (`platforms/instagram/specs.md`, "Safe zones"). Captions sit just above the bottom 35%.
- Keep the title inside the 3:4 centre crop so the grid cover works.
- Text stays up long enough to read twice. Type never smaller than 44 px at 1080 wide.

## Length and ending
- Reels: 15-45 s for tips and stories, up to about 60 s for explainers (`platforms/instagram/formats.md`). Cut anything that does not earn its seconds.
- End on the best line, then a short call to action ("Save this", "Send this to a creator friend", or the "Comment PILOT" keyword when it fits). No outro, no long logo sting. A 2-3 s logo sting is allowed on explainers.
- The music tail fades over at least 0.3 s or ends on a beat. No abrupt cut.

## Sound
- Master to **-14 LUFS, true peak -2 dBTP** (the render script does this; the sound check allows up to -1 dBTP).
- Voice at least 10 dB over the music while it speaks; SFX about 20 dB under the voice, only for actions on screen, no per-letter clicks.
- Music and effects are original or properly licensed; list each in the piece's credits with its licence. This repo's own effects and music beds are synthesized (`video-studio/tools/sfx_lib.py`) and carry no licence to track. No trending commercial tracks.
- **Every render goes through `content-head/tools/sound_check.py`. Any FAIL = fix the mix and run it again.** Never deliver a failing video.

## Picture
- 9:16, 1080 x 1920, 30 fps, H.264, yuv420p.
- Motion quality: real depth and believable devices. Flat 2D clip-art is rejected.
- Stock footage or AI images appear only when the team picked that Mix; credit and licence them.
- The Instagram glyph is shown unmodified and only to mark that a sample chat is Instagram.

## Delivery
- Never overwrite an approved export. Each delivery is a new version name.
- Hand-off folder: `VIDEO/DealDock/<Video Name>/4 Edited Video/` (use `python content-head/tools/folders.py where edited --name "<Video Name>"`).
- Include the sound-check table, the credits and the poster frame with the delivery message.
