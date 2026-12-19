# DealDock pitfalls (kept short; max ~150 lines)

Loaded into every session by the SessionStart hook. The day-end reflect job (`content-head/tools/reflect.py`) appends new ones under "Learned". Brand rules and CLAUDE.md changes are never added here automatically; they wait for an Apply tap.

## Seeded (from rejected-and-preferences.md, CLAUDE.md and past fixes)
- Instagram API metrics: use `views` and `reach`, never `impressions` (Meta dropped it). Old `impressions` numbers are not comparable to `views`.
- Never claim scam detection, invoices, payment reminders, scam warnings or follow-up nudges: built but not live for pilot creators. Never show prices or money amounts in content.
- Channels: only Instagram DMs and email are live. Tease others as blurred, unnamed "+ more" tiles; no "Coming soon" text, no real logos of unshipped channels (TikTok, WhatsApp), no dates.
- Mockups, cover picks and style picks are never postable; only finished pieces in `2 Ready to Post` are.
- Product post: read the PRD and app docs first (D:\Documents\ChatGPT\DealDock APP\dealdock-app); when they disagree with offer-and-claims.md, ask the founder.
- Brand orange #FF7A1A appears only on product / product-feature posts. Every other post uses the style's own paper and ink with a non-yellow, non-orange accent. Never use yellow as the accent.
- Docky (orange headphone mascot, `brands/dealdock/brand/characters/docky/`) is the character for product posts (Jitu, 8 Dec); the purple Manta Scout is dropped for good; never write the name DealDock or a wordmark inside ImageGen artwork (4 Dec rule).
- Flat 2D "dark background + glass cards + particles" motion is rejected. Bar: realistic devices, colour worlds per beat.
- SFX: keep foley about 22 dB under the voice, low-passed and ducked, only for on-screen actions; loud pen scratch or per-stroke clicks were rejected.
- Free ElevenLabs voices are not cleared for commercial posts; a person records the voice-over (unnamed, off camera).
- Image posts: pick the style by content (`style_select.py`), send 5-6 slide-1 cover mockups to Review, build the full carousel only after a number is tapped. Saved styles (e.g. Orange Punch) are reused only when the team asks (4 Dec latest rule).
- Every option sent to the team carries a big number; videos also get Motion 1-3 and Mix 1-4 menus.
- Everything the team asks for goes to Review with buttons (`post_review.py piece|covers|styles <name>`), then reply "I have sent it in Review, please check."
- When a post ends on DealDock, the pain points must match what DealDock solves (tracking brand deals, terms in writing, payment follow-ups as a human problem), not generic industry causes.
- Mostly educational craft / money content; cap DM and inbox topics at about 1 in 12. Topics few people know yet beat common advice ("Reels show up on Google" was rejected).
- Say the topic with every idea ID ("G5, the AI-likeness clause"), never the ID alone.
- Only Threads and Instagram carousels / single images may use Post now, and only on the founder's or Anshu P's tap on that exact piece. Reels, Stories, LinkedIn and X stay manual.
- Photoreal AI images must carry the "AI info" label; stylised art and cartoons are exempt.
- Bot chats run as `claude -p --resume` per topic; a "session end" is the bot's 5 am / idle / size reset, and the reflect run sets `DEALDOCK_REFLECT=1` so hooks do nothing inside it.
- Every video passes `sound_check.py` before delivery; any FAIL is fixed, not waived.
- Newest dated rule wins when brand files disagree; if unsure, ask once.

## Learned (auto, newest last)
- 2026-12-08 [pitfall] Review button taps (style, motion, video-mix picks) can be lost when the bot restarts, so after any restart re-check pending Review cards and re-send them if the pick was not recorded.
- 2026-12-08 [edge_case] Site or web copy may show features that are not live (scam warnings, invoices), so never treat website claims as proof; confirm with the founder before using them in content.
- 2026-12-10 [tool_fix] When resending many Telegram cards in a burst, check for rate-limit drops because Telegram silently loses messages. Resend any missing cards and label them '(continued)'.
- 2026-12-10 [edge_case] Thursday idea generation runs 4 rounds per platform (research, patterns, questions, series/contrarian lenses, 5 ideas each, about 20 per platform) so the Friday planner has a large pool to choose from. The round count is set by idea_rounds in telegram_config.json.
- 2026-12-11 [tool_fix] When a shell command is blocked or a file write silently fails (compound Bash commands, heredoc writes), switch to PowerShell for the step or use the Write/Edit tool, and confirm the file exists before running checkers that read it.
- 2026-12-11 [pitfall] Check the render tool's minimum-text rule (labels under 28 px fail) when building cover mockups, and keep tags and bubbles inside the slide edge; fix and re-render before sending covers to Review.
- 2026-12-11 [pitfall] Apply the fact-checker's fixes to the copy and covers before sending anything to Review, and word single-source figures softly (for example 'one founder, India' or 'as <outlet> reports') or cut them.
- 2026-12-11 [edge_case] When the primary source article cannot be re-opened or a primary document (such as a large annual report PDF) cannot be read, cite the secondary sources actually opened and tell the team which figures to verify before posting.
- 2026-12-11 [pitfall] After delivering a piece, finish all bookkeeping (panel-log entry, content-DNA row, ideas-log status, status.py refresh) and report any step that was skipped, so the ideas log never shows a scripted piece as still 'idea'.
- 2026-12-11 [edge_case] Do not include saved styles such as Orange Punch in a cover set unless the team asks, and tell the team in the Review message that it was left out and can be added on request.
- 2026-12-11 [tool_fix] Job-report messages ('Done: ...') must use the desk format (summary line, bold section titles, bullets, bold Next); a plain-text instruction made them come out as one long block, and the bot only picks up format changes after a /restart.
- 2026-12-12 [pitfall] A bot restart can lose pending button taps (style, motion, mix picks), so check that picks were saved before assuming a piece is waiting and re-send the pick cards if they are missing.
- 2026-12-12 [edge_case] When asked about a tap the team already made, check the saved options file first and report the saved pick instead of asking again.
- 2026-12-12 [tool_fix] The Meta Ad Library API rejects tokens that lack the account-level approval (identity confirmation plus accepted API terms) with 'Application does not have permission for this action', so confirm both steps are done before regenerating tokens.
- 2026-12-12 [edge_case] For competitor ads in India, use the Ad Library website through the browser, because the API only returns political and social-issue ads there and commercial ads only for the UK and EU.
- 2026-12-12 [pitfall] Never handle government ID or accept third-party terms for the user; Ad Library identity confirmation and API terms are the user's own steps in the browser.
- 2026-12-12 [pitfall] Short-lived Graph API Explorer tokens expire within hours, so store them only in a user environment variable, never in files or chat, and ask for a fresh one when calls start failing.
- 2026-12-13 [tool_fix] Give the dealdock-data-analyst subagent Bash access when launching it, because without Bash it cannot run dna_weights.py or update metrics.csv and the weekly report ends with gaps.
- 2026-12-13 [pitfall] Check that metrics.csv has a row for every posted piece before the weekly review; API pulls in analytics/raw may not carry views for older posts, so back-fill those rows first or the analysis covers only part of the posts.
- 2026-12-13 [edge_case] When a week has fewer than 5 posts on a platform, say in the report that it is too early to call winners and avoid firm do-more/do-less conclusions beyond the trend across earlier posts.
- 2026-12-13 [tool_fix] A sound-effects-only motion test fails the sound check (too quiet, silent gaps) when there is no voice yet; add a soft music bed under the foley and level it so the test passes.
- 2026-12-13 [pitfall] Compress any rendered video before sending it to Telegram, because a raw Remotion render (about 100 MB) is too big; send a compressed MP4 of about 26 MB plus a 3-frame check strip.
- 2026-12-13 [edge_case] When a team member asks vaguely about design from a style sheet and the piece still lacks Motion, Video mix and voice picks, state which of these are missing and offer a silent motion test or the full reel as numbered options.
