# Image style psychology and selection (DealDock)

What this is for: choosing the image style that best fits a post's content, instead of simply taking the next style in rotation. It goes with `style-catalog.csv` (one row per style in `image-styles-list.md`, 90 styles). The rules in `image-styles.md` and `brands/dealdock/strategy/rejected-and-preferences.md` still apply; where they conflict with this file, they win.

Written 2026-12-04. The style descriptions come from the huashu-design library (`references/design-styles.md` plus the specimen HTML), the other builders' SKILL.md files, and the 9 covers already built in `VIDEO/DealDock/_Content/2 Ready to Post/Instagram/`. The scores in the CSV are judgement calls informed by the research below. They are not measured results. Cells marked `?` have low confidence.

---

## 1. What the evidence says (and how strong it is)

| # | Principle | Evidence | Strength | What it means for DealDock |
|---|---|---|---|---|
| P1 | **Looks are judged in a blink, and the judgement sticks.** Ratings of visual appeal after 50 ms closely matched ratings made after longer viewing. | Lindgaard et al. 2006, *Behaviour & IT* ([Nature news](https://www.nature.com/news/2006/060109/full/news060109-13.html), [T&F abstract](https://tandfonline.com/doi/abs/10.1080/01449290500330448)); Tuch et al. 2012 replicated effects at 17–50 ms ([Google Research](https://research.google/pubs/the-role-of-visual-complexity-and-prototypicality-regarding-first-impression-of-websites-working-towards-understanding-aesthetic-judgments/)) | Strong (lab, websites, not feeds) | The cover's overall look (contrast, density, one focal point) does the stopping before any word is read. Score covers on `scroll_stop` and `readability_at_feed_size`, not on inner-slide detail. |
| P2 | **Simple + familiar is liked most at first sight.** Low visual complexity and high prototypicality ("looks like what this kind of thing usually looks like") got the best first-impression ratings. | Tuch et al. 2012 ([Google blog](https://research.google/blog/users-love-simple-and-familiar-designs-why-websites-need-to-make-a-great-first-impression/)) | Strong (websites) | Favour `density=low/med` for covers. A post type should look like its genre (news looks like news, a chart looks like a chart). Very exotic styles (East Asian woodblock, Memphis) pay a familiarity penalty. |
| P3 | **But a feed rewards the odd one out.** An item that differs from its neighbours is noticed and remembered more (isolation or von Restorff effect). | von Restorff 1933, summarised by [Laws of UX](https://lawsofux.com/von-restorff-effect) and [Wikipedia](https://en.wikipedia.org/wiki/Von_Restorff_effect) | Strong in memory research; advertising evidence mostly trade commentary | P2 and P3 pull in opposite directions. The answer is **familiar structure, distinctive surface**: a layout people can read instantly, with colour, scale or contrast that differs from the last few posts and from what's around it in the feed. This is why the selector scores novelty against recent posts. |
| P4 | **"Design complexity" helps stopping power; "feature clutter" hurts it.** In 249 eye-tracked ads, an elaborate creative design increased attention, while dense perceptual clutter reduced attention to the brand and liking of the ad. | Pieters, Wedel & Batra 2010, *Journal of Marketing* ([Tilburg](https://research.tilburguniversity.edu/en/publications/the-stopping-power-of-advertising-measures-and-effects-of-visual-/)) | Strong (print ads) | A bold, designed composition (giant numeral, offset type, a device at an angle) is good. Lots of small competing elements on a cover is bad. High-density styles go on inner slides. |
| P5 | **Pictures grab attention regardless of size; text earns attention as it grows.** Bigger headlines added net attention to the whole ad; the brand mark moved the gaze onward. | Pieters & Wedel 2004, *Journal of Marketing* ([U-M news](https://news.umich.edu/print-ad-pictures-less-is-more)) | Strong (print ads) | One strong visual (number, phone, symbol) plus a big headline. A small logo is enough; it doesn't need to be large to work. |
| P6 | **Feed content registers in about a quarter of a second.** Meta reported recall of mobile feed content at 0.25 s of exposure, with an average of about 1.7 s per item. | Facebook IQ, citing Fors Marsh tests ([Facebook IQ](https://www.facebook.com/business/news/insights/capturing-attention-feed-video-creative)) | Medium (platform-commissioned; method not public) | The hook must be readable at thumbnail size. That is why `readability_at_feed_size` is a hard gate for covers. |
| P7 | **Looks drive credibility judgements.** In Stanford's study of 2,684 people, about 46% of comments on why a site was credible mentioned its design or look. | Fogg et al. 2002, Stanford Persuasive Tech Lab ([Stanford](https://credibility.stanford.edu/research), [Wikipedia](https://en.wikipedia.org/wiki/Stanford_Web_Credibility_Project)) | Medium (old, websites, self-reported) | For money and contract posts, polish matters as much as the facts. Rough, chaotic or "meme" looks lower trust with Sneha, Marcus and Dan. |
| P8 | **Easier to read seems more true.** High-contrast, easy-to-read statements were judged true more often than the same statements in low contrast. | Reber & Schwarz 1999, *Consciousness and Cognition* (summarised in [Unkelbach et al. / XGE 2019](https://repositorio.iscte-iul.pt/bitstream/10071/22013/1/XGE-2019-1898.pdf)) | Strong, well replicated | High contrast and clean type raise belief. Low-contrast "aesthetic" greys, thin 0.5 px lines and tiny captions cost credibility as well as legibility. |
| P9 | **Dark text on light reads better.** Proofreading was better and pupils smaller with dark-on-light ("positive polarity") displays. | Piepenbrock et al. 2014, *Ergonomics*; reviewed by [NN/g](https://www.nngroup.com/articles/dark-mode/) | Medium–strong for reading; weak for charts ([While & Sarvghad 2024](https://arxiv.org/abs/2409.10841)) | Text-heavy slides (checklists, contracts, LinkedIn PDFs) should default to light. Dark suits short, dramatic covers (one number, one line) and product/UI scenes. |
| P10 | **Colour carries personality, but context decides.** Red maps to "exciting", blue to "competent"; saturation and brightness amplify these. Lab effects such as "red makes people avoid" are contested. | Labrecque & Milne 2012, *JAMS* ([Springer](https://link.springer.com/doi/10.1007/s11747-010-0245-y)); Elliot & Maier 2014 review ([PubMed](https://pubmed.ncbi.nlm.nih.gov/23808916/)); critique in [The Psychologist](https://bps.org.uk/psychologist/seeing-red) | Medium for brand personality; weak for specific behaviour effects | Cobalt or navy for money and data credibility; red or magenta sparingly for "warning" points; never claim a colour "makes people buy". Saturation is a dial: high for playful, muted for premium/serious. |
| P11 | **Typefaces have personalities, and a mismatch hurts credibility.** People group fonts into families (serif = traditional, sans = casual/modern, mono = plain/technical, script = friendly/fun). A typeface that doesn't fit the message lowered the author's perceived credibility. | Shaikh & Chaparro, font personality studies ([ERAU](https://portfolio.erau.edu/en/publications/perception-of-fonts-perceived-personality-traits-and-appropriate-/)); Hazlett, Larson, Shaikh & Chaparro 2013 ([Microsoft Research PDF](https://microsoft.com/en-us/research/uploads/prod/2021/06/Hazlett-Larson-Shaikh-Chaparo-2013-two-studies-on-how-a-typeface-congruent-with-content-can-enhance-onscreen-communication.pdf)) | Medium | Grotesk for news, how-to and product; serif for essays, contracts and "considered" money pieces; mono only as labels or for tech/AI topics; handwriting only as small notes. |
| P12 | **Handwriting signals a human being.** Handwritten typefaces increased perceived human presence and emotional attachment to products. | Schroll, Schnurr & Grewal 2018, *Journal of Consumer Research* ([Innsbruck](https://www.uibk.ac.at/en/smt/marketing/team/schroll/)) | Medium (products, not posts) | DealDock is faceless, so small handwritten annotations (circles, arrows, "← this clause") are a legitimate way to add warmth without a face or a mascot. Keep them small; big script reads as unserious. |
| P13 | **Faces attract engagement.** Instagram photos with faces were 38% more likely to get likes and 32% more likely to get comments. | Bakhshi, Shamma & Gilbert 2014, CHI ([Georgia Tech](https://www.news.gatech.edu/news/2014/03/20/face-it-instagram-pictures-faces-are-more-popular)) | Medium (2014, correlational) | DealDock has chosen no faces, no character and no AI people. That gives up a known lever, so the other levers must work harder: a big human-scale number, a realistic phone showing a human message, handwritten notes, second-person copy. Don't sneak faces back in through stock photos. |
| P14 | **Recognisable objects make graphics memorable; embellishment can help recall.** In 2,070 visualisations, those with a recognisable object were much more memorable; unusual chart types beat common ones. Embellished (Holmes-style) charts were recalled better weeks later. | Borkin et al. 2013 ([Harvard VCG](https://vcg.seas.harvard.edu/publications/20130101-what-makes-a-visualization-memorable)); Bateman et al. 2010 ([PDF](https://vis.csail.mit.edu/classes/6.859/readings/pdfs/Bateman-UsefulJunk.pdf)) | Medium; memorable is not the same as understood | For data posts, one real-world object (an invoice, a phone, a calendar) beats a plain bar chart on the cover. Keep the plain, rigorous chart for the inner "proof" slide. |
| P15 | **Charts do not automatically make claims more persuasive.** The famous "trivial graphs increase belief" study failed to replicate in four attempts. | Tal & Wansink 2014 vs Dragicevic & Jansen 2018 ([AVIZ](https://aviz.fr/blinded)) | Strong (failed replication) | Don't add a chart to look scientific. Data styles score high on trust only when the data is real and sourced. |
| P16 | **Preferences for colour and complexity vary by audience.** Across about 40,000 people, education level lowered the liking for very colourful sites, and countries differed in preferred complexity. | Reinecke & Gajos 2014, CHI ([PDF](https://kgajos.seas.harvard.edu/papers/reinecke14visual.pdf)) | Medium | DealDock's buyers (established coaches and course creators) and sceptics lean towards restrained colour. Loud styles fit the craft/growth audience more than the money audience. |
| P17 | **Consistent brand cues build recognition; too many dilute it.** Distinctive assets work through fame and uniqueness, and spreading effort across too many fragments them. | Romaniuk, *Building Distinctive Brand Assets* (Ehrenberg-Bass) ([OUP](https://www.oup.com.au/books/higher-education/business-marketing/9780190311506)) | Medium (book and trade press) | Rotating 90 styles fights recognition. Keep fixed anchors on every post (logo top-left, the header rule, the "01 / 07" counter, the same type pairing where the style allows), and let style vary underneath. Orange stays special by being rare (product only). |
| P18 | **Carousels and LinkedIn documents are the engagement formats.** Carousels beat single images on Instagram in every dataset found (the size of the gap varies a lot); document posts lead LinkedIn engagement rate. | [Socialinsider IG carousels](https://www.socialinsider.io/blog/instagram-carousels/), [Buffer](https://buffer.com/resources/instagram-reach-engagement-analysis/), [Socialinsider LinkedIn carousel](https://www.socialinsider.io/blog/linkedin-carousel/), [Social Media Today](https://www.socialmediatoday.com/news/report-shows-document-posts-on-linkedin-see-more-engagement/816551/) | Medium (vendor data, definitions differ) | The cover (slide 1) is the ad for the rest. Score the cover for stopping and the inner slides for reading and saving. |
| P19 | **Instagram's profile grid is now 3:4, while the feed takes 4:5 (1080×1350).** The grid crops the centre of a 4:5 post. | [Buffer](https://buffer.com/resources/instagram-grid/), [Kapwing](https://www.kapwing.com/resources/instagrams-new-grid-layout-size-and-dimensions-2025/) | Medium (blog consensus; dates differ) | Keep the hook and the hero object inside the centre ~1012×1350 safe zone. Styles that push the key element to the far left or right edge (Sato split, panorama strip) need checking on the grid crop. |

**Where the evidence is weak:** almost all of the formal studies are on websites, print ads or charts, not Instagram 4:5 posts. Engagement numbers by format come from vendors with different definitions. Nothing here proves a given style will get more reach for DealDock. Treat the catalogue as priors and replace them with DealDock's own results (section 6).

---

## 2. How each family of looks is perceived

| Look | What viewers assume | Use it to say | Watch out for |
|---|---|---|---|
| **Swiss / grotesk billboard** (#3, #9, #26, #68, #77, #79) | Confident, factual, modern | "Here's the number / the rule" | Feed sameness: DealDock's own covers already live here |
| **Editorial / newspaper** (#4, #6, #23, #47) | A publication with editors and sources | News, "what changed", opinions | Body columns are unreadable at feed size; keep the cover to headline + one visual |
| **Consulting / research** (#53, #54, #64, #65, #73, #74) | Expertise, rigour, checkable | Money facts, myth-busts, LinkedIn PDFs | Low stopping power; pair with a bold cover |
| **Data art / infographic** (#2, #19, #24, #30, #40, #49, #62) | Smart, researched, shareable | One sourced stat made visible | Needs real data; fake precision kills trust (P15) |
| **UI / device mockup** (#39, #76, #78, #80, #83, #84, #88) | "This is a real product" or "this is the real app screen" | Product features (PRD-true), platform-UI news ("Instagram now lets you…") | Must be realistic (rejected: flat rectangles); never show a feature that isn't live |
| **Playful / candy / pop** (#10, #21, #25, #31, #36, #42) | Fun, easy, young, energetic | Beginner craft tips, year-end recaps | Lower trust with sceptics; risk of rage-bait energy; many use yellow |
| **Collage / sticker / notebook** (#7, #15, #60) | Personal, handmade, collectable | Templates, checklists, saveable lists | No mascot, no stock stickers; easily reads as low-effort |
| **Quiet / white space / gallery** (#34, #66, #69, #70) | Premium, calm, considered | One quote, one product shot | Weak stop; can look broken if the anchor is weak |
| **Dark tech** (#43, #50, #51, #63, #82) | Engineering precision, AI/dev tool | AI-tool posts, product depth | Closest to the rejected "flat dark background + glass cards" look |
| **East Asian print** (#5, #11, #16, #22, #27, #33, #38, #44) | Cultural, artful, unfamiliar to most of the audience | Rarely: a reflective essay or a seasonal moment | Built on vertical CJK grammar; English translations lose the point; low familiarity (P2) |

---

## 3. Mapping a post to style attributes

Read the post's **type**, **hook**, **pillar** and **goal emotion**, then look for styles whose CSV columns match.

### 3a. Post type → what the style needs

| Post type | density | tone | trust | needs | Good first picks |
|---|---|---|---|---|---|
| news | low–med cover | serious/neutral | ≥4 | big headline, dated feel; phone if it's a UI change | 23, 4, 3, 80, 79, 32 |
| how-to checklist | med | neutral | ≥3 | numbered structure, light background | 6, 61, 67, 18, 21, 71, 59 |
| myth-bust | low–med | neutral/serious | ≥4 | claim vs evidence contrast | 65, 26, 19, 58, 75, 10 |
| data/stat | low cover, med–high inner | serious/neutral | ≥4 | supports_data = y; real sourced numbers | 3, 9, 12, 19, 24, 62, 41, 53 |
| story/case | med | neutral | 3–4 | sequence or timeline | 62, 18, 90, 23, 47 |
| product/feature | low–med | neutral | ≥4 | supports_phone_mockup = y; orange allowed; PRD check | 39, 76, 78, 80, 83, 46, 84 |
| quote/opinion | low | any | 3–4 | one line, big type | 26, 75, 28, 31, 56, 14 |
| template/tool | med | neutral/playful | 3–4 | looks saveable; numbered parts | 6, 7, 29, 59, 61, 16 |
| comparison | med | neutral | ≥4 | two columns or ranked rows | 3, 12, 29, 68, 40, 54 |
| announcement | low | neutral | 3–4 | one focal object | 9, 14, 56, 39, 42 |

### 3b. Hook → layout device

| Hook | The cover should be built around | Styles with that device |
|---|---|---|
| stat | one giant number (≥40% of the frame), a one-line meaning beside it | 3, 9, 12, 1, 19, 84, 88 |
| question | a direct question plus visible answer options (A/B/C) or a blank | 6, 21, 31, 25, 47 |
| bold claim | huge type, maximum contrast, nothing else competing | 26, 4, 79, 14, 75, 10 |
| named phrase | the phrase set as an object: highlighted, boxed, or in a UI | 83, 25, 56, 4, 58 |
| before/after | split frame or a line that changes direction | 62, 90, 39, 76 |
| list | a visible count ("7") plus the first item peeking | 12, 6, 29, 61, 67, 18 |

### 3c. Pillar → defaults

| Pillar | Default tone and colour | Trust floor | Notes |
|---|---|---|---|
| Craft, tools and psychology (~50%) | neutral to playful; any non-yellow, non-orange accent | 3 | The most room to experiment. Psychology findings lean on research looks (65, 74) inside, bold cover outside. |
| Fast news (~20%) | serious/neutral; newspaper or platform-UI look | 4 | Speed matters: prefer styles with low build cost (3, 6, 23, 26, 79, 80). |
| Money and brand deals (~20%) | serious; cobalt/navy/ink; light background for detail | 4 (5 for contracts) | Sceptics and the actual buyers live here. Avoid playful families. |
| DealDock / behind the build (~10%) | neutral; **orange #FF7A1A allowed** (product only) | 4 | Device realism required. Check the PRD; feature claims only what is live. |

### 3d. Goal emotion → attributes

| The viewer should feel | Push | Avoid |
|---|---|---|
| "I trust this" | light, high contrast, serif or Swiss grotesk, source line visible, density med | neon, collage, script, gradients |
| "Wait, what?" (curiosity) | one big odd number or a question, high contrast, low density | dense covers, answers on slide 1 |
| "This is urgent / new" | newspaper or platform-UI look, a date, a strong single accent | slow, quiet, white-space styles |
| "This is easy, I can do it" | rounded, friendly, numbered steps, light | jargon-dense research looks |
| "Save this for later" | checklist or template look, visible numbering, clean light pages | one-line posters (nothing to save) |
| "This product is real" | realistic phone/device, real-looking UI, depth and colour shifts | flat rectangles, glass cards on static dark |

---

## 4. Recommended selection method

### Step 1: hard filters (remove the style if any is true)

1. **Format:** the style's native format doesn't fit (e.g. #28 card-twitter and #39 are 16:9 natives for an IG 4:5 carousel unless reframed; #18 for a LinkedIn PDF).
2. **Brand colour:** the post is not about the product, and the style's look depends on a yellow or orange field that can't be swapped (e.g. #20 gradient, #31 yellow page) without losing the style. `accent_swap_needed = y` alone is not a filter: swap the accent and continue.
3. **Assets:** the style needs something we don't have: real geo data (#35), large real dataset (#45), real illustration (#13), a strong owned image (#66).
4. **Rejected looks:** the build would end as flat 2D, a static dark background with flat glass cards, a mascot or character, AI people, or a demo sticker (see section 5).
5. **`avoid_when`** in the CSV matches the post.
6. **Product truth:** a product/feature post would show a feature that isn't live in the PRD.

### Step 2: score what's left (0–100)

Turn each match into a 0–1 value, then weight:

| Factor | Weight (IG carousel cover) | Weight (LinkedIn PDF) | Weight (X / single card) | How to score |
|---|---|---|---|---|
| Post type fit | 25 | 25 | 25 | 1 if the type is in `best_for_post_types`, 0.5 if adjacent, 0 if not |
| Hook fit | 15 | 10 | 15 | 1 if the hook is in `hook_fit`, else 0.3 |
| Trust vs need | 15 | 25 | 15 | 1 if `trust` ≥ the pillar floor (3c), minus 0.25 per point short |
| Scroll stop | 20 | 10 | 15 | `scroll_stop` / 5 |
| Readability at feed size | 10 | 20 | 20 | `readability_at_feed_size` / 5 |
| Novelty vs last 3 posts | 15 | 10 | 10 | 1 if family, `dark_or_light` and `density` all differ from the last post and the family is not among the last 3; 0.5 if one matches; 0 if same family as last post |

Then apply modifiers:
- **Pillar fit:** +5 if the pillar is in `best_for_pillars`, −10 if the pillar is Money and `tone = playful`.
- **Phone needed** (UI news, product): −20 if `supports_phone_mockup = n`.
- **Data needed** (the hook is a stat): −15 if `supports_data = n`.
- **Low-confidence cells** (`?`): count them at half value.
- **Dark run:** −10 if the last two posts were dark (reading suffers on text-heavy slides, P9) and this one is.

### Step 3: choose within the rotation

The current rule is "next unused style in list order". To keep that rule's purpose (no repeats until the round is done) while letting content decide:

- Pick **from the unused styles of the current round only**, take the top 3 by score, and offer them with one line of reasoning each. Default to #1.
- If the next-in-order style scores within 10 points of the top pick, use it (keeps the rotation moving).
- Styles skipped because of a hard filter are noted "skipped: <reason>" as today and stay unused for the round.
- Changing how the rotation works is the founder's call; this file proposes the method but doesn't change `image-styles.md`.

### Step 4: always keep the fixed anchors

Whatever the style: logo small top-left, the header rule, the slide counter, labels like "Example" and "Illustration" where needed (honesty labels are part of the voice), and the hook inside the 3:4 grid safe zone. These carry recognition across 90 changing looks (P17).

### Worked example

*Post:* "Day 94, invoice still unpaid: 6 fixes" (Money pillar, story + how-to, stat hook, IG carousel).
Filters remove the East Asian styles, #20, #31, and anything playful-only. Top scores: #3 Neo Swiss billboard (stat device, trust 4, stop 5, light; but same family as the last cover → novelty 0.5), #62 Narrative sparkline (before/after timeline day 1 → day 94, data, dark; swap the orange turn point), #12 Index ink (giant numeral, list). If the previous post was a light Swiss cover, #62 or #12 wins on novelty.

---

## 5. Anti-patterns (never, or almost never)

**DealDock's rejected looks** (from `rejected-and-preferences.md`):
- **Flat 2D:** static dark background, flat glass cards, particle fields, flat rectangle phones (rejected 2026-11-25: "not production grade"). Styles most at risk: #51 Glassmorphism bento, #50 Dark hairline terminal, #43 Dark editorial, #8 Explanation graphics, #37 Bauhaus. Fix with realistic devices (thin bezel, island, status bar, real reply bar), depth and a colour change per slide, or pick another style.
- **Yellow as an accent, anywhere** (brand moved off yellow #F9D84A on 2026-11-27). Every xhs carousel style (#1, 7, 12, 18, 23, 29, 34, 40) ships with a yellow accent and must be swapped. Approved swap so far: cobalt #2D5BFF; ask the founder for others.
- **Orange outside product posts.** Orange #FF7A1A is only for posts about the product or a feature. Red-orange specimen accents (#4, #58, #62, #68, #36, #20, #84, #86, #90) count as orange for this rule.
- **The Manta Scout character, or any mascot** (no character in any post, 2026-11-27). Styles with a mascot slot (#21 Friendly candy, #31 Collins, #8 Explanation graphics) keep that slot empty.
- **AI people, celebrity likeness, founder face** (faceless, brand-led).
- **Demo content** from a specimen: text, numbers, the huashu bird stickers (PolyForm Shield licence).

**General anti-patterns from the research:**
- **Dense covers.** Feature clutter on slide 1 lowers attention and liking (P4). Density belongs on inner slides.
- **Low contrast for "style".** Grey-on-grey and thin hairlines lower belief as well as legibility (P8).
- **Decoration posing as data.** A chart that adds no information doesn't add persuasion either (P15), and fake precision is exactly what Dan and Marcus look for.
- **A fake map, fake dataset or invented feature screen.** Credibility collapses when it's spotted.
- **Exotic for its own sake.** A style the audience can't decode (vertical CJK, glyph deconstruction) costs familiarity (P2) without adding meaning.
- **The AI-default look on autopilot.** Cream paper plus terracotta plus a serif headline (#47) is what models drift into; choose it on purpose, not by default.
- **Three of the same in a row.** Same family, same dark/light and same density as the last posts wastes the isolation effect (P3).
- **Ad-poster looks on teaching posts.** Gradient-mesh promo looks (#17, #20) read as ads, and the voice says DealDock never does ad reads.

---

## 6. Keep it honest: learning from DealDock's own results

- Log the style number, family, dark/light and density with each post (the image style sheet already records the style and piece).
- At each `dealdock-analytics-review`, compare saves, shares and reach-per-follower by family and by dark/light. After ~12 posts per family, replace the CSV priors for `scroll_stop` and `trust` with what DealDock's audience actually did, and note the change and date at the top of the CSV's notes.
- Until then, the CSV scores are educated guesses. Low-confidence cells are marked `?`.

## Sources
- Lindgaard et al. 2006: https://www.nature.com/news/2006/060109/full/news060109-13.html · https://tandfonline.com/doi/abs/10.1080/01449290500330448
- Tuch et al. 2012: https://research.google/pubs/the-role-of-visual-complexity-and-prototypicality-regarding-first-impression-of-websites-working-towards-understanding-aesthetic-judgments/ · https://research.google/blog/users-love-simple-and-familiar-designs-why-websites-need-to-make-a-great-first-impression/
- von Restorff effect: https://lawsofux.com/von-restorff-effect · https://en.wikipedia.org/wiki/Von_Restorff_effect
- Pieters, Wedel & Batra 2010: https://research.tilburguniversity.edu/en/publications/the-stopping-power-of-advertising-measures-and-effects-of-visual-/
- Pieters & Wedel 2004: https://news.umich.edu/print-ad-pictures-less-is-more
- Facebook IQ (0.25 s): https://www.facebook.com/business/news/insights/capturing-attention-feed-video-creative
- Stanford Web Credibility: https://credibility.stanford.edu/research · https://en.wikipedia.org/wiki/Stanford_Web_Credibility_Project
- Processing fluency and truth: https://repositorio.iscte-iul.pt/bitstream/10071/22013/1/XGE-2019-1898.pdf · https://en.wikipedia.org/wiki/Processing_fluency
- Polarity (dark vs light): https://www.nngroup.com/articles/dark-mode/ · https://arxiv.org/abs/2409.10841
- Colour: https://link.springer.com/doi/10.1007/s11747-010-0245-y · https://pubmed.ncbi.nlm.nih.gov/23808916/ · https://bps.org.uk/psychologist/seeing-red
- Typeface personality: https://portfolio.erau.edu/en/publications/perception-of-fonts-perceived-personality-traits-and-appropriate-/ · https://microsoft.com/en-us/research/uploads/prod/2021/06/Hazlett-Larson-Shaikh-Chaparo-2013-two-studies-on-how-a-typeface-congruent-with-content-can-enhance-onscreen-communication.pdf
- Handwritten typefaces: https://www.uibk.ac.at/en/smt/marketing/team/schroll/
- Faces on Instagram: https://www.news.gatech.edu/news/2014/03/20/face-it-instagram-pictures-faces-are-more-popular
- Memorable visualisations: https://vcg.seas.harvard.edu/publications/20130101-what-makes-a-visualization-memorable · https://vis.csail.mit.edu/classes/6.859/readings/pdfs/Bateman-UsefulJunk.pdf
- "Blinded with science" replication: https://aviz.fr/blinded
- Visual preferences by demographics: https://kgajos.seas.harvard.edu/papers/reinecke14visual.pdf
- Distinctive brand assets: https://www.oup.com.au/books/higher-education/business-marketing/9780190311506
- Format benchmarks: https://www.socialinsider.io/blog/instagram-carousels/ · https://buffer.com/resources/instagram-reach-engagement-analysis/ · https://www.socialinsider.io/blog/linkedin-carousel/ · https://www.socialmediatoday.com/news/report-shows-document-posts-on-linkedin-see-more-engagement/816551/
- Instagram grid: https://buffer.com/resources/instagram-grid/ · https://www.kapwing.com/resources/instagrams-new-grid-layout-size-and-dimensions-2025/
- Style descriptions: `C:\Users\Nahush Patel\.claude\skills\huashu-design\references\design-styles.md` and the specimen HTML in `assets/style-specimens/`
