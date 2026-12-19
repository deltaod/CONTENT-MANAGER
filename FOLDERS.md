# DealDock folder layout

This repo serves DealDock only. The layout below is fixed. It is defined in `content-head/folders.json` and enforced by `python content-head/tools/folders.py check`.

- **tracked**: committed to git.
- **runtime**: created on each PC by `python content-head/tools/folders.py init` (setup runs it). Never committed.
- **listed**: every direct sub-folder must appear in this file. **open**: any sub-folder is allowed.

To add a folder: add it to `content-head/folders.json`, run `python content-head/tools/folders.py docs`, and commit both files together.

| Folder | Kind | Sub-folders | What it holds |
|---|---|---|---|
| `brands/` | tracked | listed | Brand files. DealDock only. |
| `brands/dealdock/` | tracked | listed | DealDock's brand rules, strategy, plans, research and analytics. |
| `brands/dealdock/analytics/` | tracked | open | Insights exports, metrics, reports and experiments |
| `brands/dealdock/brand/` | tracked | open | Logo, fonts and character art |
| `brands/dealdock/founder/` | tracked | open | Founder interview questions |
| `brands/dealdock/notes/` | tracked | open | Working notes, lessons and video plans |
| `brands/dealdock/plan/` | tracked | open | Ideas log, weekly plans, radar, content DNA, build tracker |
| `brands/dealdock/platforms/` | tracked | open | Per-platform playbooks, ideas pools and questions |
| `brands/dealdock/reference/` | tracked | open | Reference reels and earlier DealDock work |
| `brands/dealdock/research/` | tracked | open | Research reports, benchmarks and watchlists |
| `brands/dealdock/strategy/` | tracked | open | Voice, claims, audience, pillars, preferences |
| `brands/dealdock/pieces/` | runtime | open | One folder per finished image post or script: YYYY-MM-DD_slug |
| `brands/dealdock/notes/plans/` | runtime | open | Storyboard and plan files per video slug |
| `brands/dealdock/brand/characters/` | tracked | open | Docky character art |
| `brands/dealdock/brand/font-library/` | tracked | open | Fonts DealDock uses |
| `brands/dealdock/brand/logo/` | tracked | open | DealDock logo files |
| `content-head/` | tracked | listed | The content engine: skills, agents, playbooks, tools. |
| `content-head/agents/` | tracked | open | Subagent definitions |
| `content-head/platforms/` | tracked | open | Platform specs: instagram, linkedin, threads, x |
| `content-head/playbooks/` | tracked | open | Workflow, scoring, styles, sound check, rules |
| `content-head/skills/` | tracked | open | The dealdock- skills |
| `content-head/templates/` | tracked | open | Blank DealDock strategy file templates, used by dealdock-brand-setup to fill gaps |
| `content-head/tools/` | tracked | listed | Scripts: status, checks, bot, folders |
| `content-head/tools/hooks/` | tracked | open | Session hooks |
| `content-head/tools/tests/` | tracked | open | Unit tests for the tools |
| `skills/` | tracked | listed | Image design skills: reg (single images) and reg-carousel. |
| `skills/reg/` | tracked | open | REG: saved styles, reference images, planner, DealDock checks |
| `skills/reg-carousel/` | tracked | open | REG carousel entry point |
| `examples/` | tracked | open | Finished example posts |
| `video-studio/` | tracked | listed | The Remotion project that builds and renders DealDock videos |
| `video-studio/src/` | tracked | open | Studio entry: Root.tsx and shared helpers |
| `video-studio/tools/` | tracked | open | Synthesized sound-effect library and a stand-in voice for test renders |
| `video-studio/node_modules/` | runtime | open | Installed by setup (npm ci). Never committed. |
| `video-studio/out/` | runtime | open | Render output. Never committed. |
| `video-code/` | tracked | listed | DealDock video source code |
| `video-code/videos/` | tracked | open | One folder per video: video-code/videos/<slug>/ |
| `video-code/anidoodle/` | tracked | open | Drawn-in-code art engine |
| `video-code/docky-3d/` | tracked | open | Docky 3D renderer sources |
| `video-assets/` | tracked | open | Runtime assets served by video-studio: video-assets/<slug>/ |
| `VIDEO/` | runtime | listed | The team's side. Created by setup. Not committed. |
| `VIDEO/DealDock/` | runtime | open | DealDock hand-off: _STATUS.md, _Content/, one folder per video (where handoff), _Archive/ |
| `VIDEO/DealDock/_Content/` | runtime | listed | Team-facing stages |
| `VIDEO/DealDock/_Content/0 Record Voice/` | runtime | open | Voice-over MP3s dropped here, one folder per piece |
| `VIDEO/DealDock/_Content/1 This Week/` | runtime | open | This week's pieces |
| `VIDEO/DealDock/_Content/1b Cover Picks/` | runtime | open | Cover options for the team to pick |
| `VIDEO/DealDock/_Content/1b Style Picks/` | runtime | open | Style, motion and mix picks for Reels |
| `VIDEO/DealDock/_Content/2 Ready to Post/` | runtime | open | Finished pieces by platform |
| `VIDEO/DealDock/_Content/3 Drop Insights Here/` | runtime | open | Instagram Insights exports |
| `VIDEO/DealDock/_Content/4 Reports/` | runtime | open | Analytics reports |
| `VIDEO/DealDock/_Archive/` | runtime | open | Old pieces |
| `VIDEO/_Inbox/` | runtime | open | Unsorted drops |

## Where each output goes

Use `python content-head/tools/folders.py where <key> --slug <slug> --name "<Video Name>" --platform <p>`.

| Key | Path |
|---|---|
| `code` | `video-code/videos/{slug}` |
| `assets` | `video-assets/{slug}` |
| `plan` | `brands/dealdock/notes/plans/{slug}` |
| `piece` | `brands/dealdock/pieces/{slug}` |
| `voice` | `VIDEO/DealDock/_Content/0 Record Voice/{slug}` |
| `style_picks` | `VIDEO/DealDock/_Content/1b Style Picks/{slug}` |
| `cover_picks` | `VIDEO/DealDock/_Content/1b Cover Picks/{slug}` |
| `ready` | `VIDEO/DealDock/_Content/2 Ready to Post/{platform}/{slug}` |
| `handoff` | `VIDEO/DealDock/{name}` |
| `handoff_reference` | `VIDEO/DealDock/{name}/1 Reference` |
| `handoff_raw` | `VIDEO/DealDock/{name}/2 Raw Video` |
| `handoff_assets` | `VIDEO/DealDock/{name}/3 Assets` |
| `edited` | `VIDEO/DealDock/{name}/4 Edited Video` |
| `render` | `video-studio/out/{slug}` |

## Files at the repo root

- `CLAUDE.md`
- `README.md`
- `SKILL.md`
- `FOLDERS.md`
- `pyproject.toml`
- `requirements.txt`
- `setup.py`
- `setup.sh`
- `setup.ps1`
- `.gitignore`
