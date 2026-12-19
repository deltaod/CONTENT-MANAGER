# Claude library: REG styles built in code

These styles are rendered with code (Remotion stills), so an agent without ImageGen can make finished DealDock slides with exact text. The Codex library (ImageGen) is `../references/styles.json`; the two are kept separate. Route rules: `../references/build-routes.md`.

| Style | Template | Pictures | Roles |
|---|---|---|---|
| minimal-creator-editorial | `styles/MinimalCreatorEditorial.tsx` | optional small cutout | all |
| jumbo-type | `styles/JumboType.tsx` | none (type only) | cover, second-cover, close |
| huashu-xhs-02-sticker-notebook (#4) | `styles/StickerNotebook.tsx` | none: sticker cards, tape, numbered steps | all |
| huashu-xhs-05-daily-paper (#10) | `styles/DailyPaper.tsx` | none: newsprint rules, drop cap | all |
| huashu-web-06-bold-big-type (#11) | `styles/BoldBigType.tsx` | none: one pink block | all (alternate black and white backgrounds) |
| huashu-ppt-18-humanist-rounded-cards (#24) | `styles/HumanistRoundedCards.tsx` | none: pastel circle panels, chips | all |
| red-white-explainer (#52) | `styles/RedWhiteExplainer.tsx` | none: teaching blocks, arrow, scribble | all (alternate white and #D7261E) |

| clipped-paper-editorial-lite (lite of #44) | `styles/lite/ClippedPaperLite.tsx` | drawn paper stack and clips | all |
| graph-paper-cutout-lite (lite of #41) | `styles/lite/GraphPaperCutoutLite.tsx` | split icon cutout, doodle arrow | all |
| newsprint-collage-lite (lite of #35) | `styles/lite/NewsprintCollageLite.tsx` | red circle, torn rim, icon; texture from the slide's own words | all |
| monochrome-illustrated-cards-lite (lite of #48) | `styles/lite/MonochromeCardsLite.tsx` | big contour icon in an arch | all |
| multicolor-object-explainer-lite (lite of #54) | `styles/lite/MulticolorExplainerLite.tsx` | two-tone icon, progress marks; change colour per slide | all |
| retro-editorial-lite (lite of #36) | `styles/lite/RetroEditorialLite.tsx` | grey block where the photos were | all |

**Lite styles** (`styles/lite/`) are code stand-ins for Codex-only styles: similar layout, type and colour, with drawn icons (`icons.tsx`, picked from the slide's words) instead of photos. They are never the ImageGen original; name them as lite. Each registry entry has `lite_of`.

Previews of each, rendered with the K17 copy: `templates/previews/<style-id>.jpg`. Steps: in a `utility` slide, a body of short sentences is shown as numbered steps.

Render: `python skills/reg/scripts/render_code_slides.py <brief.json> --out-dir <folder>` (needs `video-studio/node_modules`: run `python content-head/tools/setup.py` once).

## Pictures

Styles that draw pictures (the lite styles) need the brief's `purpose` and a `picture` on every slide: `icon` (clock, calendar, bubble, stack, checklist, envelope), `person` (monochrome cards), `file` (an image in the piece folder with `source_url` and `licence`), or `none`, each with a `why`. The renderer refuses a missing or vague choice and writes `picture-check.md` to fill in after looking at the render. `--request-images` lists what to source online. Rules: [../references/image-relevance.md](../references/image-relevance.md).

## Ready-made templates (edit and re-render)

`templates/` holds briefs you can reuse. Each one has a preview in `templates/previews/`.

| Template | Style | What it is |
|---|---|---|
| `carousel-minimal-5.brief.json` | minimal-creator-editorial | 5-slide carousel: cover, point, steps, copy-this message, close (K17 example) |
| `single-jumbo.brief.json` | jumbo-type | Single image or carousel cover, giant type |

To use one: copy it to `brands/dealdock/pieces/<YYYY-MM-DD_slug>/brief.json`, change `headline`, `body`, `background` (any hex; text turns dark or cream by itself) and `caption`, then render. Never edit the template itself for one post.

## Building the rest of the sheet's styles

`../references/style-library.json` lists every style and its `claude_status`. To build a `to-build` style: read its `reference_file` (image) and, for sheet styles 1 to 32, its `source_code` (the original HTML in `references/huashu/`). Port the layout, type and colours into a template, replace the sample content with brief fields, then follow the steps below and set it to `ready` in `style-library.json`, `registry.json` and the sheet (column Q).

`references/huashu/` is copied from github.com/alchaincyf/huashu-design (MIT; keep `LICENSE-huashu-design.txt` with it). Its sample content (birds, Chinese text) is never reused in DealDock posts.

## Add a collected design

1. **Save the reference image** as `code-styles/references/NN_<style-id>.jpg` (or point at an existing image in `../assets/design-references/` when it copies a Codex-library style).
2. **Check it can be built in code.** Good: flat colour, type, rules, shapes, labels, grids, simple paper edges. Not good: photos, painted illustration, real paper texture or shadows that carry the look. Those belong in the Codex library.
3. **Write the template** `styles/<PascalName>.tsx`: a component taking `RegSlideProps`. Use `FitText` (or the jumbo fit loop) so text never overflows. Fonts from `@remotion/google-fonts` only (free licence). No logos, handles, page numbers or source names on the art. Never yellow `#F9D84A`; orange `#FF7A1A` only as a small accent.
4. **Register it:** add it to `TEMPLATES` in `RegSlide.tsx` and an entry in `registry.json` (id, name, template, reference_file, suggested_backgrounds, fonts, pictures, roles, word limits, `status: ready`).
5. **Test:** run `cd video-studio && npx tsc --noEmit`, render a real brief with every role the style supports, look at each slide next to the reference, then run `python -m unittest discover -s skills/reg/scripts -p "test_*.py"`.
