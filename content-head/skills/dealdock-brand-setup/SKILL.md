---
name: dealdock-brand-setup
description: 'DealDock only (the DEALDOCK CONTENT MANAGER workspace). Fill and fix DealDock''s content profile, including markets, audience and personas, offer and true claims, pillars, voice, research topics, platforms and handles, posting windows, competitors and moments. Use for fill in or fix the DealDock profile.'
---

# /dealdock-brand-setup

ROOT = the repo root (the folder holding the top-level `SKILL.md`). This workspace has one brand: DealDock (`ROOT/brands/dealdock/`). New brands or clients are never added here. They go to the VIDEO EDITOR workspace (its `brand-setup` skill).

Missing template files: copy them from `ROOT/content-head/templates/brand/` into `ROOT/brands/dealdock/`, never overwriting an existing file.

## Fill or fix DealDock's profile
1. List what's empty or missing in `ROOT/brands/dealdock/strategy/` and `platforms/`.
2. **Read what already exists first** and never ask for anything you can find there:
   - `brands/dealdock/CLIENT.md`, client.json, `brand/`, `source/`, `notes/`, `research/`
   - the brand's website, if listed
   - an existing repo, if the user points to one
3. Ask **one round** of questions (AskUserQuestion, at most 4) for what's missing. Typical gaps:
   - which platforms and handles
   - markets and time zones
   - who buys vs who watches
   - prices or claims that may be shown
   - faces or a voice allowed or not
4. Fill in:
   - `strategy/audience.md`: markets, buyer vs content audience, the wrong audience, and **8 panel personas** with a mix of buyers, sceptics, beginners and one "wrong-audience" control persona
   - `strategy/offer-and-claims.md`: true claims, never-claim list, prices, disclosures, open decisions
   - `strategy/pillars.md`: shares that add up to 100%, caps, the relevance test
   - `strategy/brand-voice.md`: tone, words to use and avoid, CTA style
   - `strategy/posting-playbook.md`: weekday slots and windows per platform, using `content-head/platforms/<p>/PLATFORM.md` defaults until there's data
   - `strategy/research-topics.md`: the brand's niche, ranked topics with search phrases, keywords, communities, news sources, market angles and what to ignore. **Every scan for this brand is built from it**, so make it specific
   - `strategy/moments-calendar.md`, `strategy/competitors.md`
   - `strategy/rejected-and-preferences.md`: every rule or "no" the user has already given (from CLIENT.md, notes, earlier chats), dated, with their words
   - `platforms/<p>/account.md` for each platform
5. **client.json `content` block:**
   - `active`, markets, timezones, language
   - `platforms.<p>.{active, handle, accountType}`
   - `sheetId` and `sheetTabs` (optional; without them a local `plan/calendar.csv` is used)
   - `researchVault` (optional)
   - `openDecisions`, `archivedBefore`
6. **Conflicts:** if the brand's rules conflict anywhere (for example, the editor profile says faceless and the content notes say founder-led), don't choose. Record it under `openDecisions` with a safe default, and tell the user.
7. Finish with `content-status`, and a 5-line summary of what was filled and what's still empty.
