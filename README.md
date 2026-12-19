# DealDock content manager

DealDock's own content system, kept separate from the multi-client VIDEO EDITOR workspace.

## Folders
The full map, the folder rules and what goes where are in [FOLDERS.md](FOLDERS.md).

```
brands/dealdock/   DealDock's rules (strategy/), platforms/, plan/, pieces/, research/, analytics/, winners/, brand/
content-head/      the engine: skills/, agents/, playbooks/, platforms/, templates/, tools/ (+ folders.json)
skills/reg/        REG, the one design skill (styles, reference images, fonts, planner, checks)
video-code/        video code (Remotion), linked into VIDEO EDITOR/motion-studio/src/clients/dealdock
video-assets/      runtime assets per video, linked into VIDEO EDITOR/motion-studio/public/clients/dealdock
examples/          finished examples
VIDEO/             the team's local work area (not in git): _Inbox/, DealDock/_STATUS.md, _Content/, _Archive/
```

New install: `python content-head/tools/folders.py init` creates every folder. Check tidiness any time with `python content-head/tools/folders.py check`.

## Image design (REG)
`skills/reg` is DealDock's one design skill: saved design styles, their reference images, the planner and the carousel rules. `dealdock-image-post` uses them for every carousel and image post. Tests (from the repo root, needs Pillow): `python -m unittest discover -s skills/reg/scripts`, or `python -m pytest skills/reg/scripts` if pytest is installed. A finished example is in `examples/usage-rights/`.

## How to use it
Talk normally in any chat: "what's pending", "give me Instagram content", "voice for G5 is done", "posted <link>", "check my Insights". Claude uses `dealdock-content-head`, which always means DealDock and asks only which platforms.

## The flow
radar → pick (scored /35) → script with 3 hooks → fact-checker + audience-panel → your voice-over → build (VIDEO EDITOR tools) → **sound check** → publish pack → you post → analytics → back into the radar.

## Memory (plain files)
- `brands/dealdock/plan/content-dna.csv`: every piece tagged, to catch near-repeats.
- `brands/dealdock/strategy/rejected-and-preferences.md`: every "no" and "always do it this way".
- `brands/dealdock/analytics/experiments.md`: A/B tests before posting, results after.

## Other clients
They stay in `C:\Users\Nahush Patel\Desktop\VIDEO EDITOR`. Nothing here is shared with them.
