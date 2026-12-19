# Content DNA: tag every piece

Every piece that reaches `scripted` gets one row in the brand's `plan/content-dna.csv`, keyed by its ideas-log ID. The ideas log already holds the pillar, format, hook formula and angle key. DNA adds the creative parts, so that:
- **repeats are caught:** a new idea with the same topic + emotion + structure as an old one counts as a near-repeat, even when its angle key differs
- **analytics can learn:** `dealdock-data-analyst` joins DNA with `analytics/metrics.csv` on `id` to see which hook types, emotions and structures actually win

**Header** (already in `brands/dealdock/plan/content-dna.csv`):
`id,piece,platform,topic,hook_type,format,emotion,structure,persona,funnel,cta,market,length_s,style,variant,status`

| Column | What to write | Values (extend only when nothing fits; note new values here) |
|---|---|---|
| id | ideas-log ID | G5 |
| piece | the folder in `pieces/` | 2026-11-26_ai-likeness-clause |
| platform | where this version runs | instagram, linkedin, x, threads |
| topic | 2–4 word plain topic | AI likeness clauses |
| hook_type | the opening move | instruction, news, question, stat, myth, pov, story, warning, list-promise |
| format | the ideas-log format | checklist, news, case-study… |
| emotion | what the viewer should feel | curiosity, worry, relief, surprise, frustration, humour, pride, fomo |
| structure | the shape of the body | problem-steps-payoff, news-why-what-to-do, myth-truth-proof, setup-twist-punchline, list, before-after, story-lesson |
| persona | the main persona from `strategy/audience.md` it's written for | its name or number |
| funnel | awareness, trust, conversion | trust |
| cta | the ask | save, send, comment-word, follow, link, none |
| market | in, us, both | both |
| length_s | seconds for video, words for text | 54 |
| style | video style from the rotation, or `text` | #1 Dark documentary |
| variant | `main`, or the experiment variant (`B`) if a test version runs | main |
| status | mirrors the ideas log | scripted, checked, built, posted, dropped |

**Near-repeat rule** (dealdock-idea-bank, dealdock-content-radar): if a new idea matches an existing row on topic **and** two of hook_type, emotion and structure, treat it as a repeat unless it's a declared sequel.
