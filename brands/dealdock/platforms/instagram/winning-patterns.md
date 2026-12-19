# Instagram winning patterns (v1, 10 Dec 2026)

Step 5 of `plan/2026-12-09_winners-library.md`. Script-writer and idea-bank must name the pattern ID they use (e.g. "Pattern: IG-P2").

## How this was made
- Data: `winners/instagram/posts.csv` (3,232 posts from the watch-list and hashtag top media, official Business Discovery / Hashtag Search API) and `top.csv` (420 posts in the top 30% vs their own account's median, 34 sources).
- Score: likes + 3x comments + 2x reposts vs the account's median ("x-normal"). Capped at 20x so a few viral outliers don't drive averages; medians used.
- "Lift" = share of top posts / share of all posts. Above 1.0 means the pattern shows up more among winners than normal.
- Hook shapes are sorted by a keyword rule on the caption's first line (`content-head/tools/ig_patterns_stats.py`), so treat them as direction, not proof. A pattern counts only if 3+ accounts show it.
- Oddities: 22 top posts hide like counts, so their score rests on comments only. Hashtag sources (`#instagramtips`, `#creatoreconomy`, ...) mix many accounts.

## Patterns

**IG-P1 Carousel explainer**
- Carousels are half of all winners (lift 1.21, median 3.2x, 31 accounts). Reels are under par (lift 0.77).
- Examples: https://www.instagram.com/p/De-MtdeDS6u/ (latermedia), https://www.instagram.com/p/Df-m1FSGpS4/ (creatoriq), https://www.instagram.com/p/DePJIkfkSpb/
- DealDock: default format for value posts (contracts, payment terms, rate talks).

**IG-P2 Comment-a-keyword for the resource**
- "Comment X and I'll send you the guide". Lift 2.5 (5.7% of winners vs 2.3% of all), 11 accounts.
- Examples: https://www.instagram.com/p/DeWxYZHo6mb/ (superprofile.bio), https://www.instagram.com/reel/DeucTlLh-E7/ (jayclouse), https://www.instagram.com/p/DcT1i1LKkQe/
- DealDock: offer a free checklist or template (e.g. payment-terms checklist). A person sends the replies by hand until the official private-replies pilot is approved; no auto-DMs.

**IG-P3 How-to / "here's how"**
- Lift 1.74, median 3.0x, 6 accounts. Often rides a fresh platform change.
- Examples: https://www.instagram.com/p/Dd9egnqmCvF/ (beacons.ai), https://www.instagram.com/p/DePJIkfkSpb/, https://www.instagram.com/p/DeWxYZHo6mb/
- DealDock: "How to ask a brand for 50% upfront", "how to read a usage-rights clause".

**IG-P4 Real person + real number opener**
- First line names a person (or type of person) and a money figure. Lift 1.56, median 3.4x, 7 accounts.
- Examples: https://www.instagram.com/p/DcRz-56Elmd/ (stanforcreators, "ER nurse with $150,000 in loans"), https://www.instagram.com/p/DfiB3obF1mH/ (kajabi), https://www.instagram.com/p/DgjpO3Oq2K3/ (Payal Gaming, ₹9 crore)
- DealDock: Indian creator stories with sourced numbers (late payment amounts, deal sizes). Numbers must pass the fact-checker.

**IG-P5 Numbered list**
- Lift 1.50 but a lower ceiling (median 2.0x), 10 accounts. Reliable, rarely huge.
- Examples: https://www.instagram.com/reel/Dfrzq8RKCkX/ (ankurwarikoo), https://www.instagram.com/reel/DgJLrV4MCLo/
- DealDock: "5 clauses to check before you sign". Good for saves, pair with P1.

**IG-P6 Question opener**
- Lift 1.29, median 3.2x, 15 accounts. Best when the answer needs the comments ("tag them", "what would you charge?").
- Examples: https://www.instagram.com/reel/DfU2U-LnAj0/ (kit), https://www.instagram.com/reel/DfzoNtgqeat/ (ankurwarikoo), https://www.instagram.com/p/DebVKxoCpjU/ (upfluence.co)
- DealDock: "Would you take this deal?" posts with a real brief.

**IG-P7 "Stop ..." warning**
- Not more frequent (lift 0.84), but when it wins it wins big: median 6.1x, 8 accounts.
- Examples: https://www.instagram.com/p/DfDlgRKDB1z/ (latermedia, "Stop planning for one shopper."), https://www.instagram.com/reel/DfZ1MbLs1iS/ (kaylamoranlaw)
- DealDock: "Stop saying yes to 90-day payment terms." Keep it factual; no scam-detection claims.

**IG-P8 Timely recap / moment**
- Year-end and "what a year" posts: lift 1.24, 7 accounts.
- Examples: https://www.instagram.com/p/DgRbNquPY_R/ (officialsocialsamosa), https://www.instagram.com/p/DgZLb2wO8G0/
- DealDock: "2026 in creator deals" in late Dec, with sourced India numbers.

**IG-P9 Platform news, explained fast**
- Reacting to an Instagram/Meta change within days: lift 1.24, 7 accounts.
- Examples: https://www.instagram.com/p/De-MtdeDS6u/ (latermedia on Mosseri), https://www.instagram.com/p/Dd9egnqmCvF/ (beacons.ai)
- DealDock: what a change means for brand deals, posted within 48 h.

## Formats that win
- Carousel (lift 1.21) > single image (1.11) > Reel (0.77) for these accounts. Reels still matter for reach, but explainers win as carousels.

## What to avoid
- Brand announcements ("new", "launch", "introducing"): lift 0.77. Promo posts should use P4 or P3 shapes instead.
- Plain brand "I/we" story openers: lift 0.85. Founder stories work only with a number or a turn in line 1 (see P4).

## Refresh
Updated each Wed by the research job (`winners.py rank all`, then `python content-head/tools/ig_patterns_stats.py`). Retire a pattern if its lift drops below 1.0 for two runs.
