# Folder map and folder hygiene

This is the one official layout of the DealDock content manager. Every install uses the same folders, and every task works inside them. The machine-readable copy is [`content-head/folders.json`](content-head/folders.json). Change the two together.

## Set up (once, after cloning or installing)

```
python content-head/tools/folders.py init
python content-head/tools/folders.py check
```

`init` creates every missing folder, including the team's local work area `VIDEO/`, and adds `VIDEO/` to `.gitignore`. It never moves or deletes anything. Run it again at any time; it only adds what is missing.

## Rules (folder hygiene)

1. **Use the folders below, never new ones.** Put every file in the folder this map gives for it. Ask `python content-head/tools/folders.py where <kind>` when unsure (for example `where piece`, `where ready`, `where research`). A genuinely new kind of folder is added to `folders.json` and to this map first, in the same change.
2. **Nothing loose at the repo root.** Only `README.md`, `CLAUDE.md`, `SKILL.md`, `FOLDERS.md`, `pyproject.toml` and `.gitignore` live there.
3. **Dated names for dated work.** Pieces, research notes, radar reports, batches and raw results are named `YYYY-MM-DD_<slug>` (lowercase, hyphens). Week plans are `YYYY-W##`. Video folders are `<video-slug>` in kebab-case, and the same slug is used in `video-code/videos/` and `video-assets/`.
4. **One master copy.** Brand rules live only in `brands/dealdock/strategy/` (and `CLIENT.md`, `client.json`). Other files link to them instead of copying them. No `- Copy`, `(1)` or `final-final` files.
5. **Versions, not copies.** A new version of a piece is `-v2`, `-v3` in its own folder; older versions go to the piece's `versions/` folder or to `VIDEO/DealDock/_Archive/`.
6. **Scratch stays outside.** Temporary files, test renders and downloads go to the system temp folder, never into the repo. Delete scratch when the task ends.
7. **Finished pieces move forward.** A piece moves through the `_Content` stages in order. After it is posted or dropped, move it to `_Archive`. Sort `VIDEO/_Inbox` into its folders; don't leave it full.
8. **Check before you finish.** End every task that adds, moves or deletes files with `python content-head/tools/folders.py check`. Fix every PROBLEM before reporting the task done. Mention any notes you leave.

## The map

### Repo root

| Folder | What goes in it |
|---|---|
| `brands/` | Brand data. DealDock only. |
| `content-head/` | The engine: skills, agents, playbooks, platform packs, templates, tools. Holds `README.md` and `folders.json`. |
| `skills/` | The design skill. |
| `video-code/` | DealDock video code. |
| `video-assets/` | Runtime assets per video: `<video-slug>/` matching `video-code/videos/`, plus `character/` (the logo). |
| `examples/` | Finished examples to compare against. |
| `VIDEO/` | **Local work area for the team (not in git).** Created by `init`. |

### DealDock (`brands/dealdock/`)

| Folder | What goes in it |
|---|---|
| `brands/dealdock/` | `CLIENT.md`, `client.json` and the folders below. |
| `brands/dealdock/strategy/` | Brand rules, the master copy: voice, audience, claims, pillars, idea rubric, rejected and preferences. |
| `brands/dealdock/platforms/` | One folder per platform: |
| `brands/dealdock/platforms/instagram/` | Instagram playbook, sources, questions, outliers, ideas pool. |
| `brands/dealdock/platforms/threads/` | Threads, the same set. |
| `brands/dealdock/platforms/x/` | X, the same set plus the X voice and reply targets. |
| `brands/dealdock/platforms/linkedin/` | LinkedIn, the same set. |
| `brands/dealdock/plan/` | Ideas log, content DNA, build tracker, team to-do, dated plan documents. |
| `brands/dealdock/plan/radar/` | Radar reports `YYYY-MM-DD_<platforms>.md`, or inside `instagram/`, `threads/`, `x/`, `linkedin/`. |
| `brands/dealdock/plan/weeks/` | Week plans `YYYY-W##.json`. |
| `brands/dealdock/plan/batches/` | Batch plans `YYYY-MM-DD_<slug>.md`. |
| `brands/dealdock/plan/codex-imagegen-queue/` | Job files for the Telegram to Codex ImageGen bridge (tool state). |
| `brands/dealdock/pieces/` | One folder per piece being made, `YYYY-MM-DD_<slug>/`: brief, copy, script, checks, prompts. |
| `brands/dealdock/research/` | Dated research notes and reviews `YYYY-MM-DD_<slug>.md`, plus `benchmarks/`, `reports/`, `research_notes/`, `seo/`, `style-previews/`, `watchlists/`, `instagram-2026-11/`. |
| `brands/dealdock/analytics/` | `metrics.csv`, `experiments.md` and the folders below. |
| `brands/dealdock/analytics/raw/` | Raw results exactly as received, `YYYY-MM-DD_<platform>_<what>`. |
| `brands/dealdock/analytics/reports/` | Weekly reports `YYYY-W##_<platforms>.md`. |
| `brands/dealdock/analytics/instagram/` | Instagram account snapshots and learnings. |
| `brands/dealdock/winners/` | Winners library: posts that beat the normal, per platform. |
| `brands/dealdock/brand/` | Brand files: |
| `brands/dealdock/brand/logo/` | DealDock logo files. |
| `brands/dealdock/brand/characters/` | Brand characters. Only Docky is in use. |
| `brands/dealdock/brand/style-library/` | Archive of past post designs and their prompts. Not a source of new design (that is `skills/reg/`). |
| `brands/dealdock/founder/` | Founder interview questions and answers. |
| `brands/dealdock/notes/` | Lessons, plans and one-off analysis notes. |
| `brands/dealdock/reference/` | Studied outside material: reference reels, earlier DealDock productions. Read only. |

### Engine (`content-head/`)

| Folder | What goes in it |
|---|---|
| `content-head/skills/` | The `dealdock-*` skills, one folder each with a `SKILL.md`. |
| `content-head/agents/` | Sub-agent definitions. |
| `content-head/playbooks/` | Shared how-to rules: workflow, scoring, formats, sound check. |
| `content-head/platforms/` | Platform packs (`instagram/`, `threads/`, `x/`, `linkedin/`): specs, sources, updates log. |
| `content-head/templates/` | Blank strategy files for brand setup. |
| `content-head/tools/` | Python and PowerShell tools, including `folders.py`. |

### Design and video

| Folder | What goes in it |
|---|---|
| `skills/reg/` | REG, DealDock's one design skill: saved styles, reference images, font references (`assets/font-references/`), planner and checks. New design references go in `skills/reg/assets/design-references/` and are registered. |
| `video-code/videos/` | One folder per video, `<video-slug>/`. |
| `video-code/anidoodle/` | Anidoodle canvas animation engine. |
| `video-code/docky-3d/` | Docky 3D character code. |

### The team's local work area (`VIDEO/`, not in git)

| Folder | What goes in it |
|---|---|
| `VIDEO/_Inbox/` | Unsorted drops. Sort them out, then empty. |
| `VIDEO/DealDock/` | The team's side, with `_STATUS.md` (what's waiting on the team). |
| `VIDEO/DealDock/_Content/` | The content stages, in order: |
| `VIDEO/DealDock/_Content/0 Record Voice/` | Scripts waiting for a voice-over, `<piece>/`. |
| `VIDEO/DealDock/_Content/1 This Week/` | This week's plan for the team. |
| `VIDEO/DealDock/_Content/1b Cover Picks/` | Cover options, `<piece>/cover-NN.png`, `sheet.png`, `options.json`. Never postable. |
| `VIDEO/DealDock/_Content/1b Style Picks/` | Video style options, `<piece>/`. Never postable. |
| `VIDEO/DealDock/_Content/2 Ready to Post/` | Finished pieces, `<Platform>/<piece>/`: |
| `VIDEO/DealDock/_Content/2 Ready to Post/Instagram/` | Finished Instagram pieces. |
| `VIDEO/DealDock/_Content/2 Ready to Post/Threads/` | Finished Threads posts. |
| `VIDEO/DealDock/_Content/2 Ready to Post/X/` | Finished X posts. |
| `VIDEO/DealDock/_Content/2 Ready to Post/LinkedIn/` | Finished LinkedIn posts. |
| `VIDEO/DealDock/_Content/3 Drop Insights Here/` | The team drops Insights screenshots and exports here. |
| `VIDEO/DealDock/_Content/4 Reports/` | Reports for the team. |
| `VIDEO/DealDock/<Video Name>/` | One hand-off folder per video, with `1 Reference`, `2 Raw Video`, `3 Assets`, `4 Edited Video` (the final mp4). Made by `dealdock-make-video`. |
| `VIDEO/DealDock/_Archive/` | Posted or dropped pieces, moved out of the stages. |
| `VIDEO/DealDock/_Reference/Reels Inbox/` | Reels the team sends in for study. |

## Where things go (quick answers)

Run `python content-head/tools/folders.py where` for the full list. The most used:

- A new piece's working files: `brands/dealdock/pieces/YYYY-MM-DD_<slug>/`
- Cover options for the team to pick: `VIDEO/DealDock/_Content/1b Cover Picks/<piece>/`
- A finished carousel: `VIDEO/DealDock/_Content/2 Ready to Post/Instagram/<piece>/`
- A finished video: `VIDEO/DealDock/<Video Name>/4 Edited Video/`
- Research: `brands/dealdock/research/YYYY-MM-DD_<slug>.md`
- Raw results: `brands/dealdock/analytics/raw/YYYY-MM-DD_<platform>_<what>`
