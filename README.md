# DealDock content manager

DealDock's own content system, in one repo. It serves **DealDock only**. Anyone on the DealDock team can clone it, run one setup command, then plan, research, write and design carousels, and build, render and sound-check Reels, with nothing else installed or linked.

## First run

You need **Node.js 20+**, **Python 3.11+** and **ffmpeg** (with ffprobe) on the PC. Then:

```
git clone https://github.com/deltaod/CONTENT-MANAGER.git
cd CONTENT-MANAGER
python content-head/tools/setup.py
```

Setup checks those three tools, runs `npm ci` in `video-studio/`, installs `requirements.txt`, copies the skills and agents into `.claude/` and creates the working folders (`folders.py init`, then `check`). It is safe to run again. `python content-head/tools/setup.py --check` only reports what is missing; `--heavy` also installs speech-to-text, voice separation and OCR (large downloads, optional).

Not in the repo, by design: the voice-over MP3s (the team records or supplies them) and any API keys or bot tokens (set them as environment variables on the PC that needs them).

Open a chat in this folder and talk normally: "what's pending", "give me Instagram content", "make a Reel about net terms". Claude uses `dealdock-content-head`.

## Folders
The fixed layout is in [FOLDERS.md](FOLDERS.md) (generated from `content-head/folders.json`). `python content-head/tools/folders.py check` must report 0 problems. In short:
```
CLAUDE.md, SKILL.md   rules and entry point for every chat opened here
content-head/         the engine: skills, agents, playbooks, platforms, templates, tools
brands/dealdock/      CLIENT.md, client.json, strategy/, platforms/, plan/, pieces/, analytics/, research/, brand/
skills/reg/           REG: DealDock's one design skill (images and carousels)
video-studio/         the Remotion project that renders DealDock videos (npm ci installs it)
video-code/           DealDock's video code, one folder per video
video-assets/         runtime assets for those videos (voice, music, sfx, images)
VIDEO/DealDock/       your side: _STATUS.md, _Content/, one folder per video, _Archive/
```

New install: `python content-head/tools/folders.py init` creates every folder. Check tidiness any time with `python content-head/tools/folders.py check`.

## Image design (REG)
`skills/reg` is DealDock's one design skill: saved design styles, their reference images, the planner and the carousel rules. `dealdock-image-post` uses them for every carousel and image post. Tests (from the repo root, needs Pillow): `python -m unittest discover -s skills/reg/scripts`, or `python -m pytest skills/reg/scripts` if pytest is installed. A finished example is in `examples/usage-rights/`.

## Video
`dealdock-make-video` runs the whole Reel routine: script with 3 hooks, the team's voice-over, style picks, build in `video-studio/`, render, sound check, delivery. Rules: `content-head/playbooks/video-rules.md`. Allowed styles: `content-head/playbooks/video-styles.md`. Render: `python content-head/tools/render_video.py <CompositionId> --name "<Name>" --version v1`.

## The flow
radar → pick (scored /35) → script with 3 hooks → fact-checker + audience-panel → your voice-over → style picks → build → **sound check** → publish pack → you post → analytics → back into the radar.

## Tests
```
python -m unittest discover -s skills/reg/scripts
python -m unittest discover -s content-head/tools/tests -p "test_folders.py"
cd video-studio && npm run typecheck
```

## Memory (plain files)
- `brands/dealdock/plan/content-dna.csv`: every piece tagged, to catch near-repeats.
- `brands/dealdock/strategy/rejected-and-preferences.md`: every "no" and "always do it this way".
- `brands/dealdock/analytics/experiments.md`: A/B tests before posting, results after.

## Scope
This repo is DealDock-only. Nothing from any other brand or client belongs here.
