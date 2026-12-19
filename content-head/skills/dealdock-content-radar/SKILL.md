---
name: dealdock-content-radar
description: DealDock only (the DEALDOCK CONTENT MANAGER workspace). DealDock's content radar, scoped by platform. Before planning or scripting, it scans the internet for the platforms in scope (Instagram, LinkedIn, X, or all DealDock's active ones), audits what the brand already made, then decides what to post today and this week, in which format and when. It pushes back when the idea isn't the best option. Use for "what should DealDock post", "content for Instagram", "what's trending on LinkedIn", "plan this week", "is this a good idea".
---

# /dealdock-content-radar

Read `C:\Users\Nahush Patel\Desktop\DEALDOCK CONTENT MANAGER\content-head\skills\dealdock-content-head\SKILL.md` first. It pins the **brand** and the **platforms**. If no platform was named, ask before scanning. Below, ROOT = `C:\Users\Nahush Patel\Desktop\DEALDOCK CONTENT MANAGER` and B = `ROOT/brands/<slug>`.

## 0. Know the day
- Run `Get-Date -Format "yyyy-MM-dd dddd HH:mm zzz"`. Show the time in every time zone in `content.timezones`.
- Weekday slot: from `B/strategy/posting-playbook.md`. Check what's planned today in the calendar (the sheet or `B/plan/calendar.csv`).
- Moments in the next 14 days: from `B/strategy/moments-calendar.md`. A moment 7 days or less away gets scripted now.
- Posting windows: per platform, from `B/platforms/<p>/account.md`, then the playbook, then `ROOT/content-head/platforms/<p>/PLATFORM.md`. If today's windows have passed, plan for tomorrow.

Open with one line: `<Day DD Mon, HH:MM tz1 / HH:MM tz2> · <Brand> · <platforms> · slot: … · planned: … · coming up: …`

## 1. Gather (in parallel, one message)
- `dealdock-trend-scout` with `brand=<slug>; platforms=<list>; date=<today>`. It reads only those platform packs (`sources.md`, `updates-log.md`) and writes `B/plan/radar/YYYY-MM-DD_<platforms>.md`.
- `dealdock-content-auditor` with the same scope. It reports what the brand made, the mix vs `B/strategy/pillars.md`, repeats to avoid, overdue slots, and the next video style.
- If an agent isn't registered, use `general-purpose` with "Read `ROOT/content-head/agents/<name>.md` and follow it exactly for brand=…; platforms=…; date=…".
- A radar report for today with the same platforms already exists? Reuse it and say so, unless the user wants a fresh scan or big news just broke.
- Meanwhile, read the brand files (router step 2).

## 2. Decide
- Shortlist 5–8 candidates from the radar, the audit gaps and the brand's research (`content.researchVault`, `B/research/`).
- Score them with `ROOT/content-head/playbooks/scoring.md`, **per platform in scope**.
- Pick the format and length from `ROOT/content-head/platforms/<p>/formats.md`.
- Pick the window per platform and market.
- Respect the caps in `B/strategy/pillars.md`, the open decisions in client.json, the archive cut-off, `B/strategy/rejected-and-preferences.md`, and the validated lessons in `B/analytics/experiments.md`.

## 3. Push back when there's a better option
"I'd push back on this one: <evidence>. I'd do <alternative> because <reason>. Your call." Do this for common knowledge, stale news, a repeated angle, a broken mix or cap, weak sources, the wrong audience, or a missed time-critical item. Don't push back on taste alone.

## 4. Report (in chat, short)
```
<header line>
Radar YYYY-MM-DD · <platforms> (scanned | reused today's report)

<Platform>: Today: <topic>. <format>, post <window> (= other tz). Market: … Score NN/35.
   Why: one line. Source: [label] link.
   Next in line: 2–3 alternatives with scores and a one-line hook.
(repeat per platform in scope; if only one platform, just that one)
This week: slots filled from the playbook for the platforms in scope.
Skip: stale or weak items, and why.
Pushback: (only if needed)
```
Also save the week plan to `ROOT/VIDEO/DealDock/_Content/1 This Week/YYYY-MM-DD_week-plan.md`, so the user can open it outside chat.

Then ask one question: go with the pick, or an alternative.

## 5. Hand off
- Log the pick in `B/plan/ideas-log.md` (next free ID, with the Platform column).
- Add a calendar row, and note the pick in today's radar file.
- Continue with `/dealdock-script-writer` (text and carousels) or `/dealdock-make-video` (video).

## Questions about the internet
"What's going on with X": answer from today's radar if it covers it. Otherwise run `dealdock-trend-scout` for that platform, or a narrow WebSearch. Open the sources and give a sourced answer plus "what <brand> should do about it".

## Budget
WebSearch is the default scanner. Apify costs credits: use it only when the user asks for hard numbers.
