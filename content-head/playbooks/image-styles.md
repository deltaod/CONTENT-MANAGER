# Image style rotation (DealDock)

> **Superseded for DealDock on 19 Dec 2026.** DealDock image design now uses the saved REG styles in `skills/reg` (`skills/reg/references/styles.json`). The selection and rotation described below no longer apply to DealDock and stay here for other brands and for history.

**DealDock, from 4 Dec 2026 (team decision): choose by content, not list order.** `content-head/tools/style_select.py` scores every style in `style-catalog.csv` against the post brief (research and weights in `style-psychology.md`), skips styles used in the last 12 posts, rejected ones and hard-filtered ones, keeps max 2 per family and adds one wildcard. The 5–6 winners become first-slide cover mockups in `VIDEO/DealDock/_Content/1b Cover Picks/<piece>/`; the team picks one in the Review topic, then the full post is built. Every use is logged in `brands/dealdock/plan/image-style-log.csv` (mockup / picked / built / rejected). The sheet's Image Styles tab stays the human-readable list; mark Done there when the Sheets connector is available.

The older rule below (next unused style in list order) still applies to other brands. Image styles and video styles are two separate rotations.

## The master list
The 90 styles are in `image-styles-list.md` (this folder), with the skill that builds each one. List order is the rotation order; neighbouring styles come from different families on purpose. Duplicates and web-only looks were left out (listed at the top of that file).

## Where each brand's position lives
- **DealDock uses its sheet** (Image Styles tab, `content.sheetTabs.imageStyles`). Generally, **a brand with its own sheet** (`content.sheetTabs.imageStyles` set in client.json): use that tab's Status column. The next style is the row marked **Next up**. Set **In progress** when the build starts, **Done** (round, piece, date, file path) at delivery, then mark the next unused row **Next up**.
- **Any other brand:** `brands/<b>/plan/image-style-rotation.md`. Create it when it's missing:
  ```
  # <Brand>: image style rotation (round 1)
  | Style # | Style | Piece | Date | Status |
  ```
  The next style is the lowest style number not yet in the table for this round.

## Rules
- The style gives the **layout and type system**. Fonts and logo come from the brand (`brands/<b>/brand/`, `strategy/brand-voice.md`). **Colours (DealDock, from 2026-11-27):** the brand colour (orange #FF7A1A) is used ONLY when the post is about the product or a product feature. Every other post keeps the style's own paper and ink, but never yellow or orange as the accent: if the specimen's accent is yellow, swap it (H3 used cobalt blue #2D5BFF; ask the founder when unsure). Phones and devices are drawn as modern phones (thin bezel, dynamic island, status bar, real reply bar), never flat rectangles. Never ship a specimen's demo content (text, images, stickers).
- A style that doesn't fit the format asked for (for example a 16:9 card when the user wants a 4:5 carousel) is skipped for this piece, noted "skipped: <reason>", and stays unused for the round.
- A style that clashes with the brand's rules is skipped the same way.
- huashu-design specimens ship with demo bird stickers under the PolyForm Shield licence: never use those stickers in a real post.
- Only images the brand owns, free-licence stock (log the source) or code-drawn art. No paid image APIs.
