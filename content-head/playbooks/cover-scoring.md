# Cover scoring: pick the cover before you build the carousel

Written Fri 4 Dec 2026. For Instagram carousel covers (slide 1), single images, LinkedIn document covers and Reel cover frames.
Why first: the cover decides if anyone sees slides 2 to 10. Building 10 slides behind a weak cover wastes the work.

## 1. What the evidence says (short)

- **YouTube's own A/B tool picks thumbnail winners by watch time share, not clicks**, because watch time includes both the click and whether people stayed. ([Official], YouTube Help, "Test & compare thumbnails", A) https://support.google.com/youtube/answer/13861714 . Our lesson (ours): judge a cover by what happens after the stop (swipes, saves, sends), not by how loud it is. A bait cover that gets the stop but not the swipe loses.
- **Instagram has no trial mode for carousels yet.** Trial Reels exist ([Official], 2024-12-10, A) https://creators.instagram.com/blog/instagram-trial-reels . Mosseri reportedly said in an Aug 2026 Q&A that trial posts for photos and carousels should exist ([Vendor], Kontentino, C verify) https://www.kontentino.com/q-and-a/instagram-trial-posts-photos-carousels/ . Re-check in the app before each test round.
- **Slide 2 may be re-served** to people who scrolled past slide 1 ([Vendor] quoting Mosseri, C verify). So the runner-up cover has a second life as slide 2.
- **Adobe Express suggests testing bold vs subtle covers** and with vs without swipe arrows ([Vendor], 2025-10-10, C) https://www.adobe.com/express/learn/blog/carousels-stand-out
- **The profile grid shows posts in a 3:4 crop** (see `platforms/instagram/formats.md`, single image hooks). The cover must read inside that crop.
- **Suspected AI look cuts trust about in half** (Raptive 2025, B). A cover that looks like default AI art loses before the hook is read. See `anti-ai-slop.md` section 5.

No public study gives weights for cover criteria. The weights below are **ours**, set from the evidence above and our voice. Revisit them after 12 posts (section 6).

## 2. Make 5 to 6 covers, not 1

Each option must differ in **at least two** of: hook formula, headline words, layout, visual device, colour world.

| Option | Use a different... |
|---|---|
| C1 | Hook formula A, type-only layout |
| C2 | Hook formula B, drawn object (clause, DM, invoice) as the hero |
| C3 | Same words as the best of C1/C2, opposite layout (big object vs big type) |
| C4 | A question or "find the word" version |
| C5 | A number-led version (sourced or labelled) |
| C6 (optional) | A wild card: the one you think is too plain |

Hook formulas are in `viral-human-playbook.md` section 3. Copy rules in `anti-ai-slop.md` apply to every option.

## 3. How to view them (do all four)

1. **Feed size:** view at about 390 px wide on a real phone (or a phone-size browser window).
2. **Grid size:** shrink to about 120 px wide, cropped 3:4. This is the profile grid and roughly an Explore tile.
3. **Squint / blur:** blur the image (or squint) for 1 second. What's left is what a thumb-scroller sees.
4. **Grey:** view in greyscale. If the hook vanishes, contrast is carried by colour alone. Fix it.

Then the **1-second test:** show each cover for 1 second to someone (or to the `dealdock-audience-panel`), hide it, and ask "what is this post about, and what will you get?" Write the answer down word for word.

## 4. The score (100 points)

Score each criterion 0 to 5, multiply by its weight, add up.

| # | Criterion | Weight | 0 means | 5 means |
|---|---|---|---|---|
| 1 | **Thumbnail legibility** | x4 (20) | Can't read the hook at 120 px or in grey | Hook readable at 120 px, in grey, inside the 3:4 crop; 10 words or fewer; one focal point |
| 2 | **Hook clarity** | x4 (20) | The 1-second test answer is wrong or "no idea" | Viewer can say the topic and the payoff in their own words after 1 second |
| 3 | **Curiosity gap** | x4 (20) | Gives the whole answer, or is vague bait with no concrete noun | Names one specific thing (a clause, a word, a number, a date) and holds back the answer the slides deliver |
| 4 | **Emotion / stakes** | x3 (15) | Flat, or fake urgency, rage, fear-bait | A real feeling for our creator: worry about money, relief, "wait, is that in my contract?", told calmly |
| 5 | **Brand fit** | x2 (10) | Breaks a rule: yellow, orange on a non-product post, character, a face, hype words, AI-looking art | Our voice (calm, specific), colour rule kept, small logo, drawn UI looks real |
| 6 | **Novelty vs our last 6 posts** | x3 (15) | Same layout, colour world, hook formula and first word as a recent post | Different on at least 3 of: hook formula, layout, colour world, visual device, first word, topic pillar |

**Scale:** total = sum of (score x weight). Max 100.

### How to check novelty (criterion 6)
Open the last 6 rows in `brands/dealdock/plan/content-dna.csv` and their cover files in `brands/dealdock/pieces/<piece>/`. For each candidate fill:

| Compare with last 6 | Same as any? (yes/no) |
|---|---|
| Hook formula (`hook_type` column) | |
| Style / colour world (`style` column) | |
| Layout (type-only, object hero, split, list) | |
| Main visual device (phone, document, chart, calendar) | |
| First word of the hook | |
| Pillar / topic | |

5 = 0 or 1 "yes". 3 = 2 or 3 "yes". 1 = 4 "yes". 0 = 5 or more.

## 5. Decide

- **Gates (any one fails = out):** legibility below 3, hook clarity below 3, brand fit below 3, or the cover promises something the slides don't deliver.
- **Pick:** highest total among the survivors. **70+** is good enough to build. Below 70 for all options: rewrite the hook, don't polish the design.
- **Tie (within 5 points):** take the one with the higher hook clarity. Still tied: the plainer one (the benchmark set, `2026-11-27_product-intro-reel.md`, found the best hooks are plain sentences a kid could say).
- **Runner-up:** reuse its line on **slide 2** (the re-serve slot), adapted so it doesn't repeat slide 1 word for word.
- Write the score table into the piece folder (`pieces/<piece>/cover-scores.md`) and log the pick in `plan/panel-log.md`.

### Worked example (scores are illustrative, topic: usage rights)
| Option | Hook | Legib. x4 | Clarity x4 | Gap x4 | Emotion x3 | Brand x2 | Novelty x3 | Total |
|---|---|---|---|---|---|---|---|---|
| C1 | "Find the word 'perpetual' in your last contract." | 5 (20) | 4 (16) | 5 (20) | 4 (12) | 5 (10) | 4 (12) | **90** |
| C2 | "Usage rights explained" | 5 (20) | 4 (16) | 1 (4) | 1 (3) | 4 (8) | 3 (9) | 60 |
| C3 | "Brands are using your content forever without paying you!!!" | 3 (12) | 4 (16) | 2 (8) | 2 (6) | 1 (2) | 3 (9) | 53 (fails brand-fit gate) |
| C4 | "How long can a brand run your video as an ad?" | 4 (16) | 4 (16) | 4 (16) | 3 (9) | 5 (10) | 3 (9) | 76 |
Pick C1. C4's question becomes slide 2.

## 6. Test after posting (no trial carousels yet)

Pick the method by how much the test costs.

| Method | How | Measures | Bias / caveat |
|---|---|---|---|
| **Trial Reel proxy** | Turn the top 2 covers into two 5 to 7 s Reels (cover held, then 2 slides) and post as Trial Reels on different days | Skip rate, views, shares vs past trials (Instagram shows the comparison) | Reel viewers aren't carousel viewers. Tests the *hook line*, not the slide design |
| **Slide 2 runner-up** | Runner-up line as slide 2 (always do this) | Nothing direct, but gives the re-served view a second hook | No clean read |
| **Text test on X or Threads** | Post the two hook lines as plain text posts on different days, same time slot | Replies, link copies, likes per impression | Different audience; good for words only |
| **Story poll** | Two covers, "which would you open?" | Followers' preference | Followers only; people say one thing and swipe another. Tie-breaker only |
| **Repost later** | After 6+ weeks, post an improved version with the other cover (must add real new value: originality rules) | Sends per reach and saves per reach in first 48 h vs the first version | Time and topic freshness differ |

**Judge the winner on sends per reach and saves per reach at 48 h**, not on likes or reach alone (YouTube's watch-time logic, A for YouTube; transfer to Instagram is ours). Log result and winning criteria in `plan/panel-log.md`.

**Recalibrate:** after 12 scored covers with results, compare the score with the real sends/saves rank. If a criterion doesn't track results, lower its weight by 1 and note the date here.
