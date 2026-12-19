---
name: dealdock-content-research
description: DealDock only (the DEALDOCK CONTENT MANAGER workspace). Research a topic for DealDock and save a sourced note, update a note, or answer a question from the brand's saved research. It can be scoped by platform ("research LinkedIn carousels"). Use for "/dealdock-content-research <topic>", "research this for DealDock", "what does our research say about…".
---

# /dealdock-content-research

Start with the scope from the dealdock-content-head router: one brand, plus the platforms if the topic is platform-specific. B = `C:\Users\Nahush Patel\Desktop\DEALDOCK CONTENT MANAGER\brands\dealdock`.

**Where notes go:**
- If `content.researchVault` is set in client.json, that vault is the home. Read its `CLAUDE.md` (or the `CLAUDE.md` at the vault root) and follow its rules, templates and sync commands. For example, DealDock's vault is a git repo shared by both founders.
- Otherwise, write to `B/research/YYYY-MM-DD_<topic>.md`.
- Platform-wide findings useful for every brand (an algorithm change, a new format, new specs) also go to the platform pack:
  - one dated line in `C:\Users\Nahush Patel\Desktop\DEALDOCK CONTENT MANAGER\content-head\platforms\<p>\updates-log.md`
  - a fix in that pack's files if a rule changed

**Jobs:**
1. `/dealdock-content-research <topic>`: a new note.
2. `/dealdock-content-research update <note>`: re-check and update an existing note.
3. `/dealdock-content-research ask <question>`: answer from saved notes only. Say when the notes don't cover it.

**Method:**
- WebSearch (send independent searches together). Use `extended` for recent or niche facts.
- Open every source before citing it. Label each [Official], [Press], [Vendor], [Primary] or [Community], with its date.
- Never invent a number.
- Note layout: Question · Key findings (3–7, each with a source) · What it means for <brand> on <platform> · Open questions · Sources.

**Report in chat:** the note's path, 3–5 key findings, and the open questions.
