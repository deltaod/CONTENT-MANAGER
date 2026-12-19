# Video style rotation (any brand)

Every video uses the **next unused style** for that brand, in list order. A style is never repeated until the brand has used all of them, and then the next round starts.

## The master list
The 198 styles are listed in the Google Sheet `1mv7dd5HeUYsPUn1aDGPVd4-_GFQJgmpRT-yJRkgC8RA`, tab **Video Styles** (rows 2–199). Read it with the Google Sheets MCP `get_values`, range `Video Styles!A1:K199`. The list order is the rotation order for every brand.

## Where each brand's position lives
- **A brand with its own sheet** (`content.sheetTabs.styles` set in client.json): use that tab's status column. The next style is the row marked **Next up**. Set it to **In progress** when the build starts, and to **Done** (with round, piece, date, file path) at delivery. Then mark the next unused row **Next up**.
- **Any other brand:** use `brands/<b>/plan/style-rotation.md`. Create it when it's missing:
  ```
  # <Brand>: style rotation (round 1)
  | Style # | Style | Piece | Date | Status |
  ```
  The next style is the lowest style number not yet in the table for this round.

## Rules
- Tell the user which style the piece gets, and design the picture plan in that style's language.
- If a style clashes with the brand's rules (for example, it needs a face and the brand is faceless), skip it for this piece. Note "skipped: <reason>" and use the next one. It stays unused for the round.
- Use the style's own skill when it has one (lemo-opuscar, anidoodle, mythology-*, opus-motion…). Otherwise follow `video-director-pipeline`.
- Motion quality bar: Apple or ElevenLabs-grade, with real depth and realistic devices. Flat 2D clip-art is rejected.
- Sound: foley soft and only for actions on screen, about 20 dB under the voice and ducked while it speaks. Voice about 10 dB over the music. Master at −14 LUFS.
