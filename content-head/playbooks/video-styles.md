# DealDock video styles

> **Superseded 19 Dec 2026:** the old rule "use the next unused style in list order" (a fixed rotation through 198 styles, with a Google Sheet tracking position) is gone. Style is now chosen by the content of each piece. See "How a style is chosen" below.

This list is the source of truth for what DealDock may use. Every style is faceless, has no mascot or founder face, and can be built as code in `video-studio/` (Remotion): drawn UI, type, shapes and object actors. The Google Sheet tab "Video Styles" may keep used / next notes, but it does not decide what is allowed. This file does.

The numbers are the original style numbers, kept so older notes and the Sheet still match. Names and the one-line "good for" notes are the team's; the original style skills (lemo-opuscar, saas-motion-video and others) are **not** in this repo, so a style is built from its name and its note here plus `content-head/skills/video-director-pipeline/SKILL.md`.

## How a style is chosen

1. After the script is approved, read the piece (topic, hook, number of beats, whether it shows an inbox, a timeline, numbers or a story).
2. Shortlist **3 or 4** styles from the table that fit that content. Prefer styles not yet used (check `brands/dealdock/client.json` `videos` and the Sheet's Video Styles tab). Say why each fits in one line.
3. Offer the team numbered picks in `VIDEO/DealDock/_Content/1b Style Picks/<piece>/` (`python content-head/tools/post_review.py styles <piece>` builds the pack):
   - **Style 1–4** (the shortlist).
   - **Motion 1–3:** 1 light (slow, few moves, calm), 2 medium (steady, one move per beat), 3 heavy (fast, layered, many moves).
   - **Mix 1–4:** 1 graphics only; 2 graphics + stock footage; 3 graphics + AI images; 4 all three.
4. **Stop.** Do not storyboard or build until the team has picked a Style, a Motion and a Mix.
5. Record the chosen style in the Sheet (Video Styles tab) and `client.json` after delivery.

## Allowed styles

| # | Style | Group | Good for |
|---|---|---|---|
| 6 | Visual investigation | Documentary & news | Detective-board investigations: a claim, the clues, the verdict. Reference build in `video-code/videos/detective-board-*`. |
| 7 | Briefing board | Documentary & news | A brief laid out on a board: what a brand asked for, line by line. |
| 15 | Whiteboard | Explainers & diagrams | Step-by-step explainers drawn live (how a deal moves from first message to paid). |
| 17 | Sketchnote | Explainers & diagrams | Checklists and quick tips, hand-lettered notes appearing one by one. |
| 18 | Blueprint | Explainers & diagrams | How a deal inbox is organised: labelled structure, callouts. |
| 19 | Iso infographic | Explainers & diagrams | The flow of one deal as a small isometric map. |
| 24 | Teardown | Explainers & diagrams | Pull a brand email apart piece by piece: what to read, what to question. |
| 25 | Assembly line diagram | Explainers & diagrams | A deal moving through stages on a belt, one check per stage. |
| 27 | Instruction manual | Explainers & diagrams | Numbered how-to: set up a reply, review a draft. |
| 28 | Dataviz | Explainers & diagrams | Real numbers made visible. Only figures DealDock can source; never prices. |
| 31 | Spreadsheet | Explainers & diagrams | Ledger and tracking talk: rows filling in, totals updating. |
| 32 | Pictogram motion | Explainers & diagrams | Simple icons doing one job each. Good for fast 15 s tips. |
| 33 | Telestrator | Explainers & diagrams | Circle and annotate a sample email or screenshot, sports-replay style. |
| 83 | Countdown | Retro, digital & game | Deadlines and payment terms: a clock that makes the wait felt. |
| 84 | Desktop flythrough | Retro, digital & game | Fly through a stack of drawn windows to show a workflow. |
| 85 | Living screencast | Retro, digital & game | A drawn product walkthrough that behaves like a screen recording. |
| 88 | Bauhaus shapes | Design & 3D | Bold shapes and primary colours for a strong opinion or myth-bust. |
| 89 | Swiss motion | Design & 3D | Type-led, grid-tight statements. Fast and clean for hot takes. |
| 94 | Glass product | Design & 3D | A glass card or object as a hero for one product moment. |
| 96 | Text flash cuts | Design & 3D | Rapid word flashes for high-energy hooks and lists. |
| 97 | Dark keynote | Design & 3D | Dark stage, one big idea per beat. Announcements and launches (only live features). |
| 116 | Cmd-K Keyboard Symphony | SaaS motion: Product UI | A command palette finding the next action. Speed and keyboard feel. |
| 119 | Light Mode Data HUD | SaaS motion: Product UI | Light, data-dense dashboard readout for the closed-deal ledger. |
| 120 | OS Window Choreography | SaaS motion: Product UI | Drawn app windows sliding and stacking. Workflow stories. |
| 121 | Inbox Choreography | SaaS motion: Product UI | Messages arriving, sorting and getting a draft reply. The closest to DealDock's own inbox story. |
| 122 | Calendar Timeline Scrub | SaaS motion: Product UI | Scrubbing a timeline of dates: terms, deadlines, follow-ups. |
| 123 | Form Field Macro | SaaS motion: Product UI | Extreme close-up of one form field being filled. One detail, one lesson. |
| 125 | Split Flap Board | SaaS motion: Typography & graphic systems | Departure-board flips for statuses and countdowns. |
| 126 | Thermal Receipt | SaaS motion: Typography & graphic systems | A receipt printing line by line. Good for 'what a deal actually adds up to' (no prices). |
| 128 | Proofreaders Redline | SaaS motion: Typography & graphic systems | Proofreader's marks fixing a contract or reply line. |
| 143 | Editors Pass | SaaS motion: Metaphor concepts | An editor's pass over a draft: cut, keep, tighten. Voice-matched drafts story. |
| 152 | Clean Product Film | SaaS motion: Signature directions | Clean product film: calm, premium, minimal motion. |
| 154 | Editorial Data | SaaS motion: Signature directions | Editorial data pages: a headline number and a short caption. |
| 156 | Bento Grid | SaaS motion: Signature directions | A bento grid of small tiles filling in one by one. Summaries and recaps. |
| 157 | Workflow Canvas | SaaS motion: Signature directions | Nodes and lines on a canvas: how a deal passes between steps. |
| 158 | Mobile Notifications | SaaS motion: Signature directions | Phone notification stacks as the hook. Pairs with DM stories. |
| 161 | Isotype Unit Chart | SaaS motion: Data storytelling | Rows of unit icons that make one proportion obvious. |
| 163 | Sankey Leak | SaaS motion: Data storytelling | A flow splitting into branches; where time or attention leaks. |
| 167 | Trace Waterfall | SaaS motion: Data storytelling | A timeline of one request broken into bars. Shows where a deal waits. |
| 182 | One Take Oner | SaaS motion: Camera & edit grammar | One continuous camera move through a drawn world. A calm walkthrough. |
| 183 | Match Cut | SaaS motion: Camera & edit grammar | One shape becomes the next. Smooth bridges between ideas. |
| 184 | Split Screen | SaaS motion: Camera & edit grammar | Two panels side by side: before and after, brief versus reply. |

## Left out on purpose
- **Hand-made art, cartoon and comic, mythology, pixel and retro-game styles** (about 90 styles). They need illustrated characters or a drawing engine the DealDock videos do not use.
- **Character and mascot styles** (Mascot Agent, Living Widgets, Felt Puppet Show, Sticker Cast, Mood Blob, Pocket Pet, Night Owl, Kaomoji Terminal). DealDock is faceless: no mascot, no Manta Scout, no founder face.
- **Footage-led documentary, news and film-look styles.** They depend on photographic footage DealDock does not shoot.
- **Hardware-ad grammar, art-movement pastiche and novelty effects** that do not carry a DealDock message.
The earlier 198-style master list is in git history if a style is ever wanted back. A style may be added here only if it passes the same three tests: faceless, buildable in `video-studio/`, no licence we cannot meet.

## Quality bar for every style
- Apple or ElevenLabs-grade motion with real depth and believable devices. Flat 2D clip-art is rejected.
- Sound: soft foley only for actions on screen, about 20 dB under the voice, ducked while it speaks; voice about 10 dB over the music; master at -14 LUFS. Details and checks in `sound-check.md`.
- Always follow `video-rules.md` for the first 3 seconds, hooks, captions, length and ending.
