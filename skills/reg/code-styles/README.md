# Claude library: REG styles built in code

These styles are rendered with code (Remotion stills), so an agent without ImageGen can make finished DealDock slides with exact text. The Codex library (ImageGen) is `../references/styles.json`; the two are kept separate. Route rules: `../references/build-routes.md`.

| Style | Template | Pictures | Roles |
|---|---|---|---|
| minimal-creator-editorial | `styles/MinimalCreatorEditorial.tsx` | optional small cutout | all |
| jumbo-type | `styles/JumboType.tsx` | none (type only) | cover, second-cover, close |

Render: `python skills/reg/scripts/render_code_slides.py <brief.json> --out-dir <folder>` (needs `video-studio/node_modules`: run `python content-head/tools/setup.py` once).

## Add a collected design

1. **Save the reference image** as `code-styles/references/NN_<style-id>.jpg` (or point at an existing image in `../assets/design-references/` when it copies a Codex-library style).
2. **Check it can be built in code.** Good: flat colour, type, rules, shapes, labels, grids, simple paper edges. Not good: photos, painted illustration, real paper texture or shadows that carry the look. Those belong in the Codex library.
3. **Write the template** `styles/<PascalName>.tsx`: a component taking `RegSlideProps`. Use `FitText` (or the jumbo fit loop) so text never overflows. Fonts from `@remotion/google-fonts` only (free licence). No logos, handles, page numbers or source names on the art. Never yellow `#F9D84A`; orange `#FF7A1A` only as a small accent.
4. **Register it:** add it to `TEMPLATES` in `RegSlide.tsx` and an entry in `registry.json` (id, name, template, reference_file, allowed_backgrounds, fonts, pictures, roles, word limits, `status: ready`).
5. **Test:** run `cd video-studio && npx tsc --noEmit`, render a real brief with every role the style supports, look at each slide next to the reference, then run `python -m unittest discover -s skills/reg/scripts -p "test_*.py"`.
