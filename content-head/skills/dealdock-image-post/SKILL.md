---
name: dealdock-image-post
description: DealDock only (the DEALDOCK CONTENT MANAGER workspace). The one routine for DealDock's still image content - Instagram carousels, single image posts, Story images, LinkedIn document (PDF) carousels, X / LinkedIn quote or data cards and product shots. It runs a fresh topic, the slide copy with 3 cover hooks, checks, the image style rotation (90 styles), the build with huashu-design / image-kit / poster-hero / card-twitter / mockup-device-3d, a render with text checks, and delivery. Use for "make a carousel for DealDock", "image post", "LinkedIn carousel", "quote card", "Story image", "next post".
---

# /dealdock-image-post

ROOT = `C:\Users\Nahush Patel\Desktop\DEALDOCK CONTENT MANAGER`. B = `ROOT/brands/dealdock`. EDITOR = `C:\Users\Nahush Patel\Desktop\VIDEO EDITOR` (shared tools only, no DealDock data). KIT = `EDITOR/tools/image-kit`. Start with the dealdock-content-head router (`ROOT/content-head/skills/dealdock-content-head/SKILL.md`): the brand is always DealDock; the platforms are pinned before anything else.


**Product content:** if the piece is about DealDock itself, first read the "Product sources" block at the top of `B/strategy/offer-and-claims.md` and open the PRD and app docs it names. Every product claim must match them.

## Formats
| Asked for | Canvas | Output |
|---|---|---|
| Instagram carousel | 1080×1350 (4:5), up to 20 slides; 6–10 is the usual range | `slide-NN.png` |
| LinkedIn document carousel | same 1080×1350 slides | `carousel.pdf` (render with `--pdf`) |
| Single image post | 1080×1350 | one PNG |
| Story image | 1080×1920, text out of the top ~250 px and bottom ~340 px | one PNG |
| X / LinkedIn card | 1600×900 or 1200×675 | one PNG |
Check the current numbers in `ROOT/content-head/platforms/<p>/specs.md` before building.

## Steps
1. **Topic.** No idea chosen yet: run `/dealdock-content-radar` for the platform in scope. Use the idea's row in `B/plan/ideas-log.md`. Relevance test: would DealDock's **buying** audience (`B/strategy/audience.md`) care?
2. **Copy.** Run `/dealdock-script-writer` in carousel / post mode (it first runs the `dealdock-benchmark-scout`: 10+ top brands in the same format): 3 cover hooks, one idea per slide (headline ≤ 12 words, body ≤ 30), a save-or-send reason, one CTA, the caption with the search phrase in its first line. It runs dealdock-fact-checker + dealdock-audience-panel. Every number names its source on the slide; made-up examples are tagged "Example".
3. **Style: choose by content, then show covers first (team rule, 4 Dec 2026).** Never build all slides straight away.
   - **Brief the piece** in one line each: post type (news, how-to checklist, myth-bust, data/stat, story/case, product/feature, quote/opinion, template/tool, comparison, announcement), the hook type of each cover hook (stat, question, bold claim, named phrase, before/after, list), pillar, tone (serious/neutral/playful), whether it is a product post (orange allowed), needs data, needs a phone.
   - **Select:** `python ROOT/content-head/tools/style_select.py --post-type "<type>" --hook "<hook>" --pillar <pillar> --tone <tone> [--product] [--data] [--phone] --n 6`. It scores `content-head/playbooks/style-catalog.csv` (psychology and fit per style; research in `style-psychology.md`), skips styles used in the last 12 posts and rejected ones, keeps max 2 per family and adds one wildcard. Override a pick only with a written reason.
   - **Cover mockups:** build ONLY slide 1 in each of the 5–6 styles, each with a different hook from the script (or the strongest hook in two styles). Score them with `content-head/playbooks/cover-scoring.md` (drop any under 3 on legibility, clarity or brand fit; rebuild if fewer than 4 survive). Render to `ROOT/VIDEO/DealDock/_Content/1b Cover Picks/<piece>/` as `cover-01.png`… plus `sheet.png` (the render tool's contact sheet) and `options.json` = `[{"n":1,"style_no":..,"style_name":..,"hook":"..","why":"..","score":..}]`. Log each with `style_select.py --log <no> --piece <piece> --status mockup`.
   - **Stop there.** The bot posts the set to the Review topic with buttons 1–6 / None. Mockups are never postable (no Post now). When an owner picks, the bot queues the build: log the pick (`--status picked`, the others `--status rejected` only if the team said "none"), then go on to step 4 in that style with that hook.
   - If the person asking in chat explicitly wants the full carousel now, skip the mockups and say so.
4. **Build** in `B/pieces/<YYYY-MM-DD_slug>/` (`slides.html`, `brand.css`, `images/`):
   - **huashu-design styles:** start from the specimen named by the Style ID (`~/.claude/skills/huashu-design/assets/style-specimens/<family>/<NN>-<name>.html`, plus `xhs/_kit/` for the xhs family). Keep its layout and type system; swap in the brand's colours, fonts, logo and real content. Follow huashu-design's own module for that family (`references/modules/xiaohongshu.md` for xhs). Never keep the demo bird stickers.
   - **image-kit-editorial:** copy `KIT/base.css`, write `brand.css` with the brand's tokens, author slides from `KIT/layouts.md`.
   - **poster-hero / card-twitter / mockup-device-3d:** follow that skill; size to the format above.
   - Brand tokens come from `B/brand/` and `B/strategy/brand-voice.md`. Missing tokens: ask once, and save the answer in `B/brand/tokens.md`.
5. **Render and check.**
   - Every style: `node KIT/render.mjs --slides <piece>/slides.html --out <piece>/publish --w <W> --h <H> [--pdf]`, with each frame as a `.slide`. For huashu xhs pages you may use its `scripts/xhs_render.py` instead.
   - The render fails on text under 28 px (at 1080 wide) or text outside its slide. **Fix and render again; never deliver a failing render.**
   - Look at `publish/sheet.png`: same header, colours and type on every slide; neighbouring slides change composition; the cover reads at one-third size in the feed.
   - **Required code checks (new rules only add checks; a FAIL blocks delivery):** run all three on the piece folder, and fix the copy or art and re-render on any FAIL.
     - `python CH/tools/brand_lint.py <piece>` : prices, scam detection, unlive features, "coming soon", competitor names, claims without a source line, unshipped channel logos.
     - `python CH/tools/ocr_check.py <piece>/publish --copy <piece>/post.md` : OCR each slide PNG against its copy (missing or cut-off text). A SKIP (no OCR engine installed) is allowed; say so in the report.
     - `python CH/tools/spec_check.py <piece>/publish --platform instagram` : 1080x1350 or 1080x1080, at most 20 slides (use `--platform linkedin` for a PDF carousel).
6. **Deliver.** Copy `publish/` into `ROOT/VIDEO/DealDock/_Content/2 Ready to Post/<Platform>/<piece>/`. Send the sheet and the cover with SendUserFile. Log the style `--status built` with `style_select.py` and mark it Done in the sheet's Image Styles tab when the Sheets connector is available. Set the ideas log to `built` and add a calendar row.
7. **Next.** Run `/dealdock-publish-pack` for the platform in scope (alt text per slide, caption, first comment). Then refresh the status the way dealdock-content-head says.

Claude prepares the files; the user posts. No paid image APIs: use the brand's own images, free-licence stock with the source logged, or code-drawn art.
