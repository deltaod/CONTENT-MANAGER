# Image relevance and sourcing (owner rule, 19 Dec 2026)

Every carousel or single post is checked for **why each picture is there** before it is built and again after it is rendered. A picture that does not help the slide say its point is removed or replaced, never kept for decoration.

## 1. Name the purpose first

Before choosing pictures, write the post's `purpose` in the brief: who it is for and what they should do after reading (save it, send it to someone, copy the template, rethink a habit). Example (K17): "Creators who run late on brand drafts: copy the three-line heads-up and send it instead of going quiet."

## 2. Give every slide a picture job

For each slide, decide what the picture must make visible, in one line, then pick the picture that does that job. Record it in the slide's `picture`:

```json
"picture": {"kind": "icon", "name": "calendar", "why": "A moved date shows the timeline shifting calmly."}
"picture": {"kind": "file", "path": "images/slide-02.jpg", "source_url": "https://...", "licence": "Unsplash", "author": "...", "why": "A tall stack of cards shows how many creators one manager tracks."}
"picture": {"kind": "none", "why": "The template text is the point; a picture would crowd it."}
```

`kind`: `icon` (Claude's drawn objects: clock, calendar, bubble, stack, checklist, envelope), `file` (a sourced or generated image saved in the piece folder), or `none`. `why` names the slide point the picture shows. "Looks nice" or "decoration" is not a reason.

## 3. The relevance check (before build, and again on the render)

For each slide ask, and fix any "no":

1. **Point:** does the picture show this slide's point, not just the post's topic?
2. **Purpose:** does it help the post's purpose (save, send, copy, act)?
3. **Literal match:** would a reader who skips the text still guess what the slide is about?
4. **No false claim:** it shows no feature, result, brand or number that the copy does not support (never an unlive DealDock feature, never a price).
5. **Series:** each slide's picture is distinct, and the set reads as one family.
6. **Safe:** faceless, no logos, brand products, watermarks or readable third-party text.
7. **Room:** it never covers or crowds the text.

`render_code_slides.py` writes `picture-check.md` next to the slides with each slide's headline, picture and why. Fill in the "Fits?" column after looking at the render, and put it in the piece's `checks.md`.

## 4. Where pictures come from: by AI

| Route | Pictures |
|---|---|
| **Codex** (built-in ImageGen) | Generates its own images and cutouts from `image_description`. No online sourcing. |
| **Claude** (code route) | Uses its drawn objects (`icon`) or, when the slide needs a real photo or object, **sources an image online**. Claude never generates images. |
| **Both** | Codex makes the cutouts (`--request-cutouts`); Claude builds the layout. |

### Claude: sourcing an image online

Only when a drawn object cannot do the slide's job.

1. Run `render_code_slides.py <brief> --request-images`. It writes `images-request.md`: one row per slide with the picture job and search terms.
2. Search only free-licence libraries: **Unsplash, Pexels, Pixabay, Wikimedia Commons (CC0 / public domain / CC BY)**. No Google Images results, no stock-site previews, no social-media posts, no unclear licences, no AI-image sites.
3. Pick images that pass the relevance check and the safety rule: faceless (no recognisable person; hands are fine), no logos, brand products, watermarks or readable third-party text.
4. **Ask the team in chat before downloading**, with the file name, page link, licence and size for each image. Download only after a yes.
5. Save to `<piece>/images/slide-NN.<jpg|png>` and set the slide's `picture` to `kind: "file"` with `source_url`, `licence`, `author` and `why`. The renderer refuses a file without a source and an allowed licence.
6. Credits never go on the artwork. When the licence asks for credit (CC BY), put it in the caption's source line.

Licences accepted by the renderer: `Unsplash`, `Pexels`, `Pixabay`, `CC0`, `Public domain`, `CC BY`, `Own` (the team's own photo or a Codex/ImageGen output).
