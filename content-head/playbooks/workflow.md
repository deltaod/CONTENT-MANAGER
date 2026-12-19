# Workflow: how one piece moves through the content head

ROOT = the repo root (the folder holding the top-level `SKILL.md`). Every step is scoped to **one brand and the platforms in scope** (see the dealdock-content-head router).

| # | Step | Skill or agent | Writes | Gate |
|---|---|---|---|---|
| 0 | Scope | dealdock-content-head router | (asks for the platforms if none were named) | user answers |
| 1 | Radar | `/dealdock-content-radar` → `dealdock-trend-scout` + `dealdock-content-auditor` in parallel | `brands/<b>/plan/radar/YYYY-MM-DD_<platforms>.md` | — |
| 2 | Pick | `/dealdock-content-radar` scoring (`playbooks/scoring.md`) | a row in `plan/ideas-log.md` | user picks |
| 2b | Benchmark | `dealdock-benchmark-scout`: how 10+ high-level brands make this format (hooks, structure, visuals) | `brands/<b>/research/benchmarks/YYYY-MM-DD_<format>.md` (reuse if under 30 days old) | — |
| 3 | Script | `/dealdock-script-writer`: 3 hooks, platform-native format | `pieces/YYYY-MM-DD_<slug>/script.md` (or `post.md`) | — |
| 4 | Check | `dealdock-fact-checker` + `dealdock-audience-panel` in parallel | fixes in script.md, a row in `plan/panel-log.md`, DNA rows in `plan/content-dna.csv`, a `planned` row in `analytics/experiments.md` if a variant will be tested | READY verdict |
| 5 | Voice | the user records or generates the voice-over from the paste-ready block | the user drops `vo.mp3` in `VIDEO/DealDock/_Content/0 Record Voice/<piece>/`; Claude moves it into `pieces/<piece>/` | user says the voice is done |
| 6 | Build | `/dealdock-make-video` → `video-director-pipeline` (videos); carousel or design build (static) | the export in `motion-studio/src/clients/<b>/videos/<slug>/` and `VIDEO/DealDock/<Project>/4 Edited Video/` | storyboard approval |
| 7 | Pack | `/dealdock-publish-pack` | `pieces/<piece>/post-pack-<platform>.md`, a copy in `VIDEO/DealDock/_Content/2 Ready to Post/<Platform>/` | — |
| 8 | Post | the user | the user says "posted <link>" | — |
| 9 | Repurpose | `/dealdock-repurpose` (only for platforms in scope or the ones the user names) | `pieces/<piece>/repurpose.md` | — |
| 10 | Learn | `/dealdock-analytics-review` → `dealdock-data-analyst` | `analytics/metrics.csv`, `analytics/reports/`, panel-log "Real winner", experiment results and validated lessons | — |

Text-only pieces (an X post, a LinkedIn post, a thread) skip steps 5 and 6.

## Calendar
Use the brand's sheet when `content.sheetId` is set (tab `content.sheetTabs.calendar`, columns A to P). Otherwise use `brands/<b>/plan/calendar.csv`, created when missing with this header:
`id,platform,format,title,pillar,market,slot_date,window,status,piece_folder,posted_date,link,notes`
Status values, in order: `idea → scripted → checked → waiting VO → built → ready to post → posted → reviewed`.
