---
name: dealdock-repurpose
description: DealDock only (the DEALDOCK CONTENT MANAGER workspace). Turn one finished or posted piece for DealDock into native versions for other platforms (Instagram, LinkedIn, X, Threads, YouTube Shorts, Facebook, newsletter, blog brief), rewritten for each platform's culture, never copy-pasted. It only targets the platforms the user names or the brand's active ones the user approves. Use for "/dealdock-repurpose <piece>", "make the LinkedIn version", "put this on X too".
---

# /dealdock-repurpose

This is the only skill that crosses platforms, and it still respects the scope:
- **The user named targets** ("make the X version"): make those only.
- **No targets named:** ask with AskUserQuestion (multiSelect), offering the brand's active platforms except the source one, plus "Threads / YouTube Shorts / Facebook" if the brand uses them (`content.otherPlatforms`). Recommend in the question which ones are worth it, using the table below.

B = `C:\Users\Nahush Patel\Desktop\DEALDOCK CONTENT MANAGER\brands\dealdock`; CH = `C:\Users\Nahush Patel\Desktop\DEALDOCK CONTENT MANAGER\content-head`.

Read: the piece files (script/post, post-pack), `B/strategy/brand-voice.md`, `B/platforms/<target>/account.md`, and `CH/platforms/<target>/formats.md` and `checklist.md`.

## Worth it?
| Target | Use when | Skip when |
|---|---|---|
| Instagram Reel or carousel | The idea is visual, or has 3+ steps worth saving | It's a pure opinion with no visual |
| LinkedIn | There's a business lesson, or a true "what we're seeing" | It's purely creative craft with no work angle |
| X | News, a contrarian take, a sourced number | An evergreen tip with no edge |
| Threads | One sharp opinion or a fresh fact, conversational | A pure visual |
| YouTube Shorts / Facebook Reel | Always, for Reels, if the brand uses them | The music licence doesn't cover them |
| Newsletter / WhatsApp | It's the best piece of the week | Weaker pieces |
| Blog brief | People search for this ("how to", "what is") | News that will be stale in a month |

## Write
Save `repurpose.md` in the piece folder, one section per target. Each section is written to that platform's pack (length, first-line rules, hashtag and link rules, format). Every fact keeps its source. Labels like "in testing" travel with the fact.

Then:
- Add calendar rows with the same ID and a suffix (`G5-x`, `G5-li`, `G5-th`).
- Slot days: X and Threads the same day, LinkedIn the next day in its window, Shorts the same day or the next.
- Copy each section to `VIDEO\DealDock\_Content\2 Ready to Post\<Platform>\`.

Claude never posts.
