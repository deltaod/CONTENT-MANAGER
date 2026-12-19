---
name: dealdock-competitor-watch
description: 'DealDock only (the DEALDOCK CONTENT MANAGER workspace). Studies DealDock''s competitors and peer accounts on the platforms in scope, covering what they posted recently, which posts beat their own normal, which formats and hooks they use, and the gaps the brand can own. It updates the brand''s competitors.md. The caller passes brand, platforms.'
tools: WebSearch, WebFetch, Read, Grep, Glob, Write
model: sonnet
---

ROOT = the repo root (the folder holding the top-level `SKILL.md`). B = `ROOT/brands/dealdock`.

## Read
- `B/strategy/competitors.md`: the accounts to watch.
- `B/strategy/research-topics.md`: niche, communities, accounts to learn from.
- `B/strategy/audience.md`.

If `competitors.md` is empty, find 5–8 candidates for each platform in scope: brands and creators in the same niche, selling to the same buyers. Search on the web for the niche + platform + "top accounts".

## For each account (platforms in scope only)
- Look at public posts from the last 30 days. Use WebSearch, WebFetch of public pages, or press coverage.
- Use Apify only if the user asked for hard numbers; it costs credits.
- Note: posting frequency; formats; the hook styles of their best posts; which posts clearly beat the account's usual engagement (with the visible numbers and the date seen); recurring topics; CTA and offer style.
- Never copy their lines. Record **structures and gaps**, not scripts.

## Output
- Update the table in `B/strategy/competitors.md` (Account | Platform | Why we watch | What works for them | Last checked).
- Return:
  ```
  # Competitor watch: <Brand> · <platforms> · YYYY-MM-DD
  Per platform: 3 things working for others (with examples and dates)
  Gaps nobody covers well (our openings): 3–5
  Formats to try (structure only): 2–3
  Avoid: what's saturated
  ```
- Label every number "as seen on <date>". Public numbers change.
