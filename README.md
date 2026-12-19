# DealDock content manager

DealDock's own content system, kept separate from the multi-client VIDEO EDITOR workspace.

## Folders
```
DEALDOCK CONTENT MANAGER/
  CLAUDE.md          rules for every chat opened here
  content-head/      the engine, DealDock-only
    skills/          dealdock-content-head (router), dealdock-content-radar, dealdock-idea-bank,
                     dealdock-script-writer, dealdock-make-video, dealdock-publish-pack, dealdock-repurpose,
                     dealdock-analytics-review, dealdock-content-research, dealdock-brand-setup
    agents/          dealdock-trend-scout, -content-auditor, -fact-checker, -audience-panel, -data-analyst, -competitor-watch
    playbooks/       workflow, scoring, formats-and-hooks, rules, video-styles, sound-check, content-dna
    platforms/       instagram/ linkedin/ x/
    templates/brand/ blank strategy files
    tools/           status.py, sound_check.py, install-dealdock.ps1
  brands/dealdock/   CLIENT.md, client.json, strategy/, platforms/, plan/, pieces/, analytics/, research/, brand/
  video-code/        DealDock's video code (Remotion), linked into VIDEO EDITOR/motion-studio/src/clients/dealdock
  video-assets/      DealDock's runtime assets, linked into VIDEO EDITOR/motion-studio/public/clients/dealdock
  VIDEO/DealDock/    your side: _STATUS.md, _Content/, projects, _Archive/
  VIDEO/_Inbox/      unsorted drops
```

## Image design (REG)
`skills/reg` and `skills/reg-carousel` hold DealDock's saved design styles, their reference images and the carousel planner. `dealdock-image-post` uses them for every carousel and image post. Tests: `python -m pytest skills/reg/scripts/test_prepare_plan.py`. A finished example is in `examples/usage-rights/`.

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
