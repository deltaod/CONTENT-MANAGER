# Build routes: Codex library and Claude library (owner rule, 19 Dec 2026)

REG keeps **two design libraries**. Which one an agent uses depends on the tools it has. Both use the same copy, brief, DealDock checks and delivery folders.

| Library | Who uses it | Where | How slides are made |
|---|---|---|---|
| **Codex library** (ImageGen) | Codex, or any agent with the built-in ImageGen tool | `references/styles.json` + `assets/design-references/` (23 styles) | `prepare_plan.py` → ImageGen with the style's real reference image |
| **Claude library** (code) | Claude, or any agent without ImageGen | `code-styles/registry.json` + `code-styles/styles/*.tsx` | `render_code_slides.py` → Remotion still render, exact text |

## The full list: 55 styles

DealDock uses only the styles in the sheet's Image Styles tab (owner, 19 Dec 2026). `style-library.json` lists all 55 with their sheet number and `library`: **codex** (12 styles that need ImageGen) or **both** (43 styles that can be made in code; Codex can also use ImageGen with the reference). For Claude, only `claude_status: ready` styles can be used today; the rest are built one by one (`code-styles/README.md`). Styles 1 to 32 came from the MIT-licensed huashu-design repo; their images and original HTML are in `code-styles/references/huashu/`.

## Which route

1. **Only ImageGen (Codex):** use the Codex library. All its styles are allowed.
2. **No ImageGen (Claude):** use the Claude library only. Offer only styles in `code-styles/registry.json` with `status: ready`. Never offer a Codex-library style, and never fake one in code.
3. **Both available:** ask the owner once per post, with the design route question in `design-choice.md`:
   - **ImageGen:** Codex library, as in rule 1.
   - **Code:** Claude library, as in rule 2.
   - **Code + ImageGen cutouts:** Claude library layout, plus small object pictures made with ImageGen (see below).

The owner's 13 Dec rule "never substitute HTML/CSS/SVG artwork" still holds for the Codex library: a Codex-library style itself is never redrawn in code, and a code render is never passed off as the ImageGen original. Code artwork is allowed only through a style in the Claude library (owner decision, 19 Dec 2026).

**Lite versions (owner decision, 19 Dec 2026, updates the 13 Dec rule):** six Codex-only styles have a separate Claude-library style ending in `-lite`: clipped-paper-editorial-lite (#44), graph-paper-cutout-lite (#41), newsprint-collage-lite (#35), monochrome-illustrated-cards-lite (#48), multicolor-object-explainer-lite (#54) and retro-editorial-lite (#36). Each keeps the layout, type, colour and paper feel and replaces the photos or illustrations with simple drawn icons, so it looks similar, not identical. When offering one, name it as the lite version. With both AIs available, the closest result is the lite layout plus real Codex cutouts (`--request-cutouts`). The other six Codex-only styles (#33, #34, #38, #47, #51, #53) have no lite version: the photo is the design.

## Pictures: relevance and sourcing (owner rule, 19 Dec 2026)

Every piece names its `purpose`, and every slide's picture must show that slide's point; check it before building and again on the render (`picture-check.md`). **Codex** generates its own pictures and cutouts. **Claude** picks a drawn object per slide (`picture: {"kind": "icon", ...}`) or, when a real photo is needed, sources a free-licence image online (`--request-images`, then ask the team before each download). Full rule: [image-relevance.md](image-relevance.md).

## Code route steps

1. Write `brief.json` as usual (`brief-schema.json`) with a Claude-library `style_id`. Any background colour works if text stays readable (the renderer picks dark or cream text and refuses mid-tones) and it is not full-canvas orange #FF7A1A or yellow #F9D84A; `suggested_backgrounds` lists good ones.
2. Render: `python skills/reg/scripts/render_code_slides.py <brief.json> --out-dir <folder>`. It runs the same DealDock copy lint, checks word limits and roles for the style, then writes `slide-NN.png` and `sheet.png`.
3. Look at every slide at phone size (`visual-checks.md`): text fits, nothing overlaps, no widow word alone on a line where it reads badly.
4. Cover picks: make the cover options from the Claude-library styles that support the `cover` role (and their allowed backgrounds when there are fewer than 4 styles), then the same cover-pick flow.

## Code + ImageGen cutouts (both available)

- `render_code_slides.py <brief.json> --request-cutouts` writes `cutouts-request.md` in the piece folder: one row per slide with an `image_description`.
- The agent with ImageGen makes each transparent PNG and saves it as `cutouts/slide-NN.png` in the piece folder. Claude cannot start Codex itself: hand over with a `Claude → Codex · REQUEST` entry in the shared agent log, or the owner passes it on.
- Re-run the render. Slides with a cutout file get it; the rest stay type-led. Styles whose `pictures` is `none` never take cutouts.

## Adding a design to the Claude library

The owner collects designs for the Claude library. For each one, see `code-styles/README.md`.
