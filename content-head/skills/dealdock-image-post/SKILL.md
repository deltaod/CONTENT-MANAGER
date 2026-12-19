---
name: dealdock-image-post
description: DealDock only (this repo). The one routine for DealDock's still image content - Instagram carousels, single image posts, Story images, LinkedIn document (PDF) carousels, X / LinkedIn quote or data cards and product shots. It runs a fresh topic, the slide copy with 3 cover hooks, checks, the design from the saved REG styles (`skills/reg`), artwork made with the built-in ImageGen (Codex library) or rendered in code (Claude library), checks, and delivery. Use for "make a carousel for DealDock", "image post", "LinkedIn carousel", "quote card", "Story image", "next post".
---

# /dealdock-image-post

ROOT = the repo root (the folder this repo was cloned into). B = `ROOT/brands/dealdock`. Start with the dealdock-content-head router (`ROOT/content-head/skills/dealdock-content-head/SKILL.md`): the brand is always DealDock; the platforms are pinned before anything else.


**Product content:** if the piece is about DealDock itself, first read the "Product sources" block at the top of `B/strategy/offer-and-claims.md` and open the PRD and app docs it names. Every product claim must match them.

> **Design source (owner rule, 14 Dec 2026, adopted here 19 Dec 2026): REG.** All DealDock image design now comes from the REG skill in this repo, `skills/reg`, which covers single images and carousels. Follow `skills/reg/SKILL.md` and `skills/reg/references/design-choice.md` for the design route, the slide count, the unbranded and faceless artwork rules and ImageGen. The old huashu / image-kit rotation (90 styles, `style_select.py`) is **superseded**. Do not choose or build a design from it. The steps below that mention it are marked *superseded*. Planning and tracking use the sheet tab described in `skills/reg/references/dealdock/content-sheet.md`.

## Formats
| Asked for | Canvas | Output |
|---|---|---|
| Instagram carousel | 1080×1350 (4:5). **4 to 5 slides total** including cover and close; more only when the owner asks (`more_slides_requested: true`) | `slide-NN.png` |
| LinkedIn document carousel | same 1080×1350 slides | `carousel.pdf` (render with `--pdf`) |
| Single image post | 1080×1350 | one PNG |
| Story image | 1080×1920, text out of the top ~250 px and bottom ~340 px | one PNG |
| X / LinkedIn card | 1600×900 or 1200×675 | one PNG |
Check the current numbers in `ROOT/content-head/platforms/<p>/specs.md` before building.

## Steps
1. **Topic.** No idea chosen yet: run `/dealdock-content-radar` for the platform in scope. Use the idea's row in `B/plan/ideas-log.md`. Relevance test: would DealDock's **buying** audience (`B/strategy/audience.md`) care?
2. **Copy.** Run `/dealdock-script-writer` in carousel / post mode (it first runs the `dealdock-benchmark-scout`: 10+ top brands in the same format): 3 cover hooks, one idea per slide (headline ≤ 12 words, body ≤ 30), a save-or-send reason, one CTA, the caption with the search phrase in its first line. It runs dealdock-fact-checker + dealdock-audience-panel. Every number has its named source in the caption (never on the art, REG rule 13 Dec 2026); a template or made-up example is shown as a template (for example with [brackets]) on the slide and called an example in the caption.
3. **Design route (REG).** Follow `skills/reg/references/design-choice.md`: ask once with buttons and free text whether to use a saved REG style, an original design or an owner reference, unless the owner already chose. Saved REG is the recommended route: pick the style by content from `skills/reg/references/styles.json`, inspect its real image under `skills/reg/assets/design-references/` and attach it. *(Superseded: `style_select.py`, `style-catalog.csv` and the 12-post rotation.)*
   - **Cover options:** for a new piece, make 4 cover alternatives plus one numbered preview board (REG's cover workflow, `skills/reg/SKILL.md` step 5). Put the board and the full-size options in `ROOT/VIDEO/DealDock/_Content/1b Cover Picks/<piece>/` and run `post_review.py covers <piece>`. Stop until the team taps a number. Mockups are never postable.
   - An owner pick, or an explicit request for the full build, authorises the build. Do not ask again for routine revisions.
   - Log the use in `plan/image-style-log.csv` with the REG style ID in the style column.
4. **Build** in `B/pieces/<YYYY-MM-DD_slug>/`. Write the brief (`brief.json`, see `skills/reg/references/brief-schema.json`) with the approved copy, then run `python skills/reg/scripts/prepare_plan.py <brief.json> --out <prompts.json>`. Generate every slide with the **built-in ImageGen** and the style's real reference image (the plan lists it). Without ImageGen (Claude), use the Claude library instead: `python skills/reg/scripts/render_code_slides.py <brief.json> --out-dir <folder>` (`skills/reg/references/build-routes.md`). **Every picture must fit (owner rule, 19 Dec 2026):** the brief names the post `purpose` and each slide's `picture` with a `why`; check relevance before building and fill in `picture-check.md` after rendering (`skills/reg/references/image-relevance.md`). Codex generates its own pictures; Claude uses drawn objects or sources free-licence images online, asking the team before each download. Save `slide-NN-v1.png`. Brand tokens and voice come from `B/brand/` and `B/strategy/`. *(Superseded: huashu specimens, image-kit layouts, poster-hero, card-twitter and mockup-device-3d for DealDock design.)* No code-drawn copies of Codex-library styles and no paid image APIs; code artwork only through a Claude-library style.
5. **Check.** Inspect every raster at phone size against `skills/reg/references/visual-checks.md`: exact copy, nothing clipped, a distinct content-relevant picture on each slide, no source names, disclaimers or branding on the art, series consistent. Run `python skills/reg/scripts/check_export.py` on the output folder for sizes and files. Then run the DealDock code checks on the piece folder and fix any FAIL before delivery:
     - `python CH/tools/brand_lint.py <piece>` : prices, scam detection, unlive features, "coming soon", competitor names, claims without a source line, unshipped channel logos.
     - `python CH/tools/ocr_check.py <piece> --copy <piece>/post.md` : OCR each slide PNG against its copy. A SKIP (no OCR engine installed) is allowed; say so in the report.
     - `python CH/tools/spec_check.py <piece> --platform instagram` (use `--platform linkedin` for a PDF carousel).
   Put disclaimers and sources in the caption and in the Research & SEO row, never on the slides.
6. **Deliver.** Copy `publish/` into `ROOT/VIDEO/DealDock/_Content/2 Ready to Post/<Platform>/<piece>/`. Send the sheet and the cover with SendUserFile. Note the REG style and route (ImageGen or code) in the piece's `checks.md` and update the piece's Content Calendar row and its Research & SEO row when the Sheets connector is available (see `skills/reg/references/dealdock/content-sheet.md`). Set the ideas log to `built` and add a calendar row.
7. **Next.** Run `/dealdock-publish-pack` for the platform in scope (alt text per slide, caption, first comment). Then refresh the status the way dealdock-content-head says.

Claude prepares the files; the user posts. Artwork comes from the built-in ImageGen with a saved REG reference (Codex library) or from a coded style (Claude library, no ImageGen). No paid image APIs.
