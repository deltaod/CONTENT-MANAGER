# DealDock founder interview question bank

300 questions, 15 themes, 20 per theme. One interview every 2 weeks, 45 minutes, 5 to 10 questions. Every answer should be able to become a native post on Instagram (IG), Threads (TH), X or LinkedIn (LI).

Built 9 Dec 2026 from `CLIENT.md`, `strategy/*` (voice, pillars, offer-and-claims, rejected-and-preferences), the four platform playbooks and the app PRD/README.

## Ground rules (read before every session)

1. **Faceless, brand led.** The founder's answers feed the brand's "we" voice. No founder name, face or voice clone in any post (26 Nov 2026). The interview audio is raw material only and is never published. LinkedIn is the company page.
2. **No prices, ever.** Do not ask for or use what DealDock costs. Creator money numbers (rates, late payments) are fine when true and labelled.
3. **No unlive features.** No scam detection, invoices, payment reminders, scam warnings, follow-up nudges. Live today: Instagram DMs and email ("Instagram, email and more"), sorting by likely value, spam separation, review queue, drafts the creator approves (never auto-sent), a ledger of closed deals. Questions about the future (theme 15) are for ideas only; nothing unshipped goes in a post.
4. **True stories only.** Customers stay anonymised and need the creator's OK. Numbers only if the founder says them; we label examples as "Example". No invented results or testimonials.
5. **Mostly educational.** About 90 percent of the answers should become posts that never mention DealDock (pillars: craft ~50, news ~20, money and brand deals ~20, behind the build ~10). DM and inbox topics stay under 1 in 12 ideas.
6. "Not legal or tax advice" on every contract and tax answer.

Legend. Platform: IG, TH, X, LI. Shape: story, hot take, list, lesson, myth-bust. Star = "start here" (30 best).

## Counts

| Theme | IDs | Count |
|---|---|---|
| 1 Origin story | Q001-Q020 | 20 |
| 2 Creator pain we saw | Q021-Q040 | 20 |
| 3 Brand-deal mistakes | Q041-Q060 | 20 |
| 4 Money and late payments | Q061-Q080 | 20 |
| 5 Contracts and usage rights | Q081-Q100 | 20 |
| 6 Building the product | Q101-Q120 | 20 |
| 7 Decisions and trade-offs | Q121-Q140 | 20 |
| 8 Failures | Q141-Q160 | 20 |
| 9 India vs US creator market | Q161-Q180 | 20 |
| 10 AI and creator economy opinions | Q181-Q200 | 20 |
| 11 Contrarian takes | Q201-Q220 | 20 |
| 12 Behind-the-scenes week | Q221-Q240 | 20 |
| 13 Customer stories (anonymised) | Q241-Q260 | 20 |
| 14 Hiring and team | Q261-Q280 | 20 |
| 15 Future bets | Q281-Q300 | 20 |
| **Total** | | **300** (30 starred) |

## Start here: first 3 sessions (8 questions each, mixed themes)

Each is about 5 minutes. Ask for the story first, then "what number?", then "what would you tell a creator?".

**Session 1 (warm-up, strong stories):** Q001 origin moment, Q022 money in an unanswered DM, Q042 undersold quote, Q061 longest wait to be paid, Q104 why the product never auto-sends, Q141 worst week, Q201 wrong guru advice, Q221 a day, hour by hour.

**Session 2 (go deeper, add the market view):** Q019 wrong in month one, Q040 cost of a slow reply, Q055 the one question that would have saved a creator, Q081 clause signed unread, Q122 pilot vs open signup, Q161 India vs US brand approach, Q243 the ignored DM that came back, Q189 what AI must never do in an inbox.

**Session 3 (opinions and lessons):** Q062 the chase message that worked, Q089 minimum in writing, Q103 what the first classifier got wrong, Q129 human approval on every send, Q160 advice to the founder 3 months behind, Q209 why fast replies can be bad, Q257 "I thought I had no deals", Q283 the bet most people think is wrong.

Starred but held for session 4: Q180, Q182, Q240, Q263, Q277, Q300.

## How to run the interview

**Before (10 min, the content team).** Pick 5 to 10 questions: use the session plan above, then at least one per week's pillar gap from `plan/ideas-log.md`. Keep 2 spare. Send the founder the list 24 hours ahead so they can think of real examples (a name stays private, a number stays exact).

**Record.** Phone voice memo, quiet room, phone 20 cm from the mouth. Say the question ID out loud before each answer ("Q042") so transcription is easy. 45 minutes, 5 to 10 questions. Ask follow-ups: "What happened next?", "What was the number?", "What did you say back?", "Who else knew?". Stop at 45 minutes.

**Drop the file.** Put the audio in `VIDEO/DealDock/_Content/0 Record Voice/interviews/<YYYY-MM-DD>/` (for example `.../interviews/2026-12-23/`). Do not rename the original. Add a short `questions-asked.txt` listing the IDs used, in order. Then run `python content-head/tools/status.py dealdock`.

**What we then do (Claude, same week).**
1. **Transcribe locally** with faster-whisper (no paid API). Save `transcript.md` next to the audio. Mark each answer with its Q-ID.
2. **Pull quotes.** For each answer, pull the 3 to 6 best lines: the story beat, the exact number, the mistake, the opinion. Save as `quotes.md` with a timestamp for each. Flag anything that names a person, a brand, a customer or a price: remove or anonymise it.
3. **Fact-check.** `dealdock-fact-checker` for every claim about the platform, law or product; check the PRD for product content. Mark anything unverified as the founder's own view ("we saw", "in our pilot").
4. **Turn each answer into native posts, per platform.** Never copy and paste across platforms. Each answer gets rows in that platform's `ideas-pool.md` (scored with `strategy/idea-rubric.md`, ship at 9+/14), with the quote as proof:
   - Instagram: carousel or reel from the story or list shape (`dealdock-image-post`, `dealdock-make-video`; faceless).
   - Threads: a short story or hot take.
   - X: one sharp line plus the one detail ("Source detail: founder interview Q-ID"), or a thread for lists.
   - LinkedIn: a company-page post on lessons and build notes.
   Use `dealdock-script-writer` and `dealdock-repurpose`. Told as "we", never "I", and never the founder's name.
5. **Review.** Panel and fact-checker, then `post_review.py piece <name>`. Reply "I have sent it in Review, please check."
6. **Humanise.** Pass `anti-ai-slop.md` and `viral-human-playbook.md`. Keep the founder's rough phrases and specific numbers; cut the tidy summary line. Hand the founder one pass for "is this true?" before anything ships.
7. **Log.** Add the interview to `analytics/experiments.md` (which answers produced posts, which won) and to `desk_db.py decide` if a lasting decision came out of it. Questions that produced a winner get repeated in a new angle.

**Rules of thumb.** One story per answer is enough for 3 to 5 posts. Do not ask more than 10 questions. Skip any question that would need a price, an unlive feature or a named customer. If the founder says "off record", it never becomes a post.

---

## 1 Origin story (Q001-Q020)

| ID | Question | Platform | Shape | Start |
|---|---|---|---|---|
| Q001 | What was the exact moment you thought "someone should fix this", and where were you when it happened? | IG, LI | story | star |
| Q002 | Who was the first creator you watched lose a deal in a DM thread, and what happened step by step? | IG, TH | story | |
| Q003 | What did the first version of the idea look like, and what did you cut within a month? | LI, X | lesson | |
| Q004 | What did you believe about creator brand deals a year ago that turned out wrong? | TH, X | myth-bust | |
| Q005 | What was the first thing you built, and how long before it did anything useful? | X, LI | story | |
| Q006 | How many creators did you talk to before writing code, and what did the third one say that stuck? | TH, LI | story | |
| Q007 | What did you almost build instead of DealDock, and why did you drop it? | X, LI | lesson | |
| Q008 | What is the most embarrassing early name, logo or landing page line you had? | TH, X | story | |
| Q009 | Why Instagram DMs and email first, and not another channel? | LI, X | lesson | |
| Q010 | What did the people closest to you say when you told them what you were building? | TH, IG | story | |
| Q011 | What past job or experience made you notice the inbox problem before anyone else? | LI, TH | story | |
| Q012 | What was the first one-sentence explanation of DealDock you gave, and why did people's eyes glaze over? | X, TH | lesson | |
| Q013 | What was the first inbox you saw where you realised how much money sat unread? | IG, TH | story | |
| Q014 | Which spreadsheet, note or hack did you first see a creator using to track deals? | IG, X | list | |
| Q015 | What was the first day a real creator used the product, and what did they click first? | TH, LI | story | |
| Q016 | What is the oldest decision in the product you would still defend today? | LI, X | lesson | |
| Q017 | What did you give up or delay to start this? | LI, TH | story | |
| Q018 | When did you first say "DealDock" to a stranger, and what was their reaction? | TH, X | story | |
| Q019 | What is one thing you got completely wrong in the first month? | TH, LI, X | lesson | star |
| Q020 | If you restarted tomorrow with zero code, what would you do on day one? | X, LI | list | |

## 2 Creator pain we saw (Q021-Q040)

| ID | Question | Platform | Shape | Start |
|---|---|---|---|---|
| Q021 | Describe the messiest creator inbox you have seen: how many unread, and what was buried in it? | IG, TH | story | |
| Q022 | What is the most money you saw sitting in an unanswered DM, and for how long had it been there? | IG, X, LI | story | star |
| Q023 | What do creators say they do with DMs versus what you saw them do? | TH, X | myth-bust | |
| Q024 | Which three types of DM do creators ignore that they should not? | IG, X | list | |
| Q025 | From what you saw, how long does a creator take to answer a brand enquiry? | X, LI | lesson | |
| Q026 | What lie do creators tell themselves about "I'll reply later"? | TH, X | hot take | |
| Q027 | What do creators complain about that is not the real problem? | TH, LI | myth-bust | |
| Q028 | What is the saddest "we went with someone else" story you heard? | IG, TH | story | |
| Q029 | What does a week look like for a creator whose deals pile up and nothing is tracked? | IG, TH | story | |
| Q030 | What is the first sign a creator is about to burn out on their inbox? | IG, X | list | |
| Q031 | What do creators wish brands put in the first message? | IG, X | list | |
| Q032 | Which creator pain did you think was big and turned out small? | X, LI | lesson | |
| Q033 | Which pain did you think was small and turned out huge? | X, LI | lesson | |
| Q034 | What is the question creators ask you most often? | TH, X | list | |
| Q035 | What do creators under 10K struggle with that bigger creators do not, and the other way round? | IG, LI | list | |
| Q036 | What is the worst way a creator found out a deal had fallen through? | TH, IG | story | |
| Q037 | How do creators decide which brand DM is "real"? | IG, X | lesson | |
| Q038 | What did you learn from watching a creator answer 20 enquiries in a row? | TH, LI | lesson | |
| Q039 | What are creators too embarrassed to ask other creators? | IG, TH | list | |
| Q040 | Tell me one story where a slow reply cost a creator a deal, with the real numbers. | IG, X, LI | story | star |

## 3 Brand-deal mistakes (Q041-Q060)

| ID | Question | Platform | Shape | Start |
|---|---|---|---|---|
| Q041 | What is the most common mistake in a creator's first reply to a brand? | IG, X | lesson | |
| Q042 | Tell me about a creator who undersold themselves: what they quoted, what it should have been. | IG, X, LI | story | star |
| Q043 | What do creators get wrong about the deliverables wording? | IG, LI | lesson | |
| Q044 | Which unpaid "test post" requests are worth a yes and which are not? | TH, X | hot take | |
| Q045 | What do creators forget to ask before they say yes? | IG, X | list | |
| Q046 | What is different about negotiating by DM versus by email, and what goes wrong in each? | TH, LI | lesson | |
| Q047 | What red flag in a brand's first message do creators ignore? | IG, X | list | |
| Q048 | How do creators agree to something by accident with a "sure" or an emoji? | IG, TH | story | |
| Q049 | What goes wrong most with timelines and approval rounds? | LI, X | lesson | |
| Q050 | What do creators get wrong about "exposure" offers? | TH, X | myth-bust | |
| Q051 | What did a creator do after a bad deal that made it worse? | TH, IG | story | |
| Q052 | What mistake do creators make with product-only deals? | IG, X | lesson | |
| Q053 | Which mistake did you nearly make yourself while learning this space? | TH, LI | story | |
| Q054 | What do creators get wrong about whitelisting and brand ads? | LI, X | myth-bust | |
| Q055 | What is the one question that would have saved a creator in a bad deal you saw? | IG, TH, X | story | star |
| Q056 | What happens when a brand asks for "one small change" after the post is live? | TH, X | story | |
| Q057 | How do creators lose leverage without noticing? | LI, X | lesson | |
| Q058 | What do creators misunderstand about exclusivity periods? | IG, LI | myth-bust | |
| Q059 | What is the most expensive "yes" you saw? | X, IG | story | |
| Q060 | What do brands and agencies get wrong that creators then pay for? | LI, TH | hot take | |

## 4 Money and late payments (Q061-Q080)

| ID | Question | Platform | Shape | Start |
|---|---|---|---|---|
| Q061 | What is the longest a creator waited to be paid, and what did they do? | IG, TH, LI | story | star |
| Q062 | Which chase message actually got a creator paid, and what made it work? | IG, X | story | star |
| Q063 | Which payment terms do creators accept without noticing (after posting, long windows)? | IG, LI | list | |
| Q064 | What did a late payment cost a creator beyond the money? | TH, LI | story | |
| Q065 | What is the one thing a creator should ask about payment before shooting anything? | X, IG | lesson | |
| Q066 | What do creators misunderstand about tax and deductions on brand money? (not tax advice) | IG, LI | myth-bust | |
| Q067 | How do creators track who owes them what today? | TH, X | list | |
| Q068 | What is the most awkward payment follow-up you have heard of? | TH, IG | story | |
| Q069 | From the brand side, why do payments run late? | LI, X | lesson | |
| Q070 | What do creators do when a brand goes quiet after the post is live? | TH, IG | lesson | |
| Q071 | How should a creator think about advance versus pay-after-delivery? | LI, X | lesson | |
| Q072 | What share of enquiries you saw were paid versus product-only? | X, LI | list | |
| Q073 | What surprised you most about how much creators actually earn from deals? | X, TH | hot take | |
| Q074 | What do creators not know about getting paid across borders, India to US and back? | LI, IG | list | |
| Q075 | What one number should every creator know about their own business every month? | IG, X | lesson | |
| Q076 | Beyond luck, what separates creators who get paid on time from those who do not? | LI, TH | lesson | |
| Q077 | What payment mistake do you see over and over? | X, IG | list | |
| Q078 | What do creators think a fair rate is, and how do they arrive at it? | TH, IG | myth-bust | |
| Q079 | How do creators handle a brand that wants to renegotiate after agreeing? | LI, X | lesson | |
| Q080 | What is the honest difference between estimated and actually collected money for creators? | LI, TH | myth-bust | |

## 5 Contracts and usage rights (Q081-Q100)

All answers carry "Not legal or tax advice".

| ID | Question | Platform | Shape | Start |
|---|---|---|---|---|
| Q081 | Which clause have you seen creators sign without reading, and what did it give away? | IG, LI, X | story | star |
| Q082 | Explain usage rights to a friend. What story made it click? | IG, TH | lesson | |
| Q083 | What is the weirdest clause you have read in a brand agreement? | TH, X | story | |
| Q084 | What does "perpetual" really mean for a creator? | IG, X | myth-bust | |
| Q085 | What is the most common usage-rights misunderstanding? | IG, LI | myth-bust | |
| Q086 | What have you seen in AI-likeness clauses and what should creators look for? | IG, X, LI | list | |
| Q087 | Which exclusivity clause quietly cost a creator money? | TH, LI | story | |
| Q088 | How can a creator ask for changes to a contract without losing the deal? | IG, LI | lesson | |
| Q089 | What is the minimum a creator should have in writing, even on a small deal? | IG, X, LI | list | star |
| Q090 | What does a good brand brief look like next to a bad one? | IG, LI | list | |
| Q091 | Which clause sounds scary but is fine? | X, TH | myth-bust | |
| Q092 | Which clause sounds fine but is scary? | IG, X | list | |
| Q093 | What have you seen about brands reusing creator content in ads? | LI, X | story | |
| Q094 | What do creators misunderstand about approval and revision rights? | IG, LI | myth-bust | |
| Q095 | Tell me about a real case where a DM agreement and a contract said different things. | TH, X | story | |
| Q096 | How do kill fees and cancellation terms show up for creators? | LI, X | lesson | |
| Q097 | How do contract norms differ in India and the US? | LI, IG | list | |
| Q098 | What should a creator do if the brand never sends a contract? | IG, X | lesson | |
| Q099 | Which contract mistake could a creator fix in 10 minutes? | IG, TH | lesson | |
| Q100 | Which clause would you put on a poster, and what is the story behind it? | IG, X | hot take | |

## 6 Building the product (Q101-Q120)

| ID | Question | Platform | Shape | Start |
|---|---|---|---|---|
| Q101 | Walk me through how a DM becomes a draft reply inside the product, in plain words. | LI, IG | story | |
| Q102 | What is the hardest part of telling a valuable DM from noise? | X, LI | lesson | |
| Q103 | What did the first classifier get embarrassingly wrong? | X, TH, LI | story | star |
| Q104 | Why does the product never send a reply on its own, and who argued for that? | LI, X, TH | story | star |
| Q105 | How does the product learn how a creator writes, and what did you get wrong first? | LI, X | lesson | |
| Q106 | What is the weirdest DM you had to teach the system about? | TH, X | story | |
| Q107 | What is the ugliest bug you shipped, and who found it? | X, TH | story | |
| Q108 | What was the first feature you built that nobody used? | X, LI | lesson | |
| Q109 | What did you rebuild from scratch, and why? | LI, X | lesson | |
| Q110 | How did you decide what "valuable" means for a DM? | LI, X | lesson | |
| Q111 | Why does the review queue exist, and what story convinced you? | LI, TH | story | |
| Q112 | What did you learn about email versus Instagram DMs as channels? | LI, X | list | |
| Q113 | What small detail are you proud of that nobody notices? | TH, X | story | |
| Q114 | What did you change after watching a creator use it over their shoulder? | LI, TH | story | |
| Q115 | How do you test that drafts sound like someone without being creepy? | LI, X | lesson | |
| Q116 | What took ten times longer than you expected? | X, TH | story | |
| Q117 | What privacy or consent choice did you make that cost you speed? | LI, X | lesson | |
| Q118 | What does the pilot teach you that a survey never would? | LI, X | lesson | |
| Q119 | What is the first thing a creator's eyes go to on screen, and why did you design it so? | IG, LI | story | |
| Q120 | Which feature did you kill, and what was the argument? | LI, X | story | |

## 7 Decisions and trade-offs (Q121-Q140)

| ID | Question | Platform | Shape | Start |
|---|---|---|---|---|
| Q121 | When did you pick the slower, safer option, and was it right? | LI, X | lesson | |
| Q122 | Why a small pilot and not open signup, and what did it cost? | LI, X, TH | lesson | star |
| Q123 | What did you say no to this month that many people asked for? | X, TH | list | |
| Q124 | Build or buy: what did you choose and what bit you? | LI, X | lesson | |
| Q125 | When did you choose to go narrow, and who did that disappoint? | LI, TH | story | |
| Q126 | Which decision would you take back? | TH, X | lesson | |
| Q127 | How do you pick a week's work when everything feels urgent? | X, LI | list | |
| Q128 | Where did you trade quality for speed in the product? | LI, X | lesson | |
| Q129 | How did you decide to keep a human approval on every send? | LI, X, TH | story | star |
| Q130 | Which creator segment did you decide not to serve, and why? | LI, TH | hot take | |
| Q131 | What advice did you ignore, and was ignoring it right? | TH, X | story | |
| Q132 | What decision did you make with only 20 percent of the information? | X, LI | lesson | |
| Q133 | Which metric did you stop tracking, and why? | X, LI | lesson | |
| Q134 | What do you do by hand on purpose instead of automating, and why? | LI, X | hot take | |
| Q135 | What has staying faceless and brand led cost and gained? | LI, X | lesson | |
| Q136 | How do you decide between talking to users and building? | X, LI | lesson | |
| Q137 | What did you do when two creators asked for opposite things? | TH, LI | story | |
| Q138 | Which decision surprised your own team? | LI, TH | story | |
| Q139 | What is the line you will not cross for growth? | X, LI | hot take | |
| Q140 | How do you decide something is good enough to show a creator? | X, LI | lesson | |

## 8 Failures (Q141-Q160)

| ID | Question | Platform | Shape | Start |
|---|---|---|---|---|
| Q141 | What was the worst week since you started, in detail? | TH, LI, X | story | star |
| Q142 | Tell me about a creator who tried the product and left. What did they say? | TH, LI | story | |
| Q143 | What was your most public mistake? | TH, X | story | |
| Q144 | Which post or launch flopped, and what did the numbers say? | X, LI | lesson | |
| Q145 | What did you build for months that you now think was a waste? | X, LI | lesson | |
| Q146 | When did you come closest to quitting, and what stopped you? | TH, LI | story | |
| Q147 | Which wrong belief about creators cost you time? | TH, X | myth-bust | |
| Q148 | What did you misjudge about how people would find you? | X, LI | lesson | |
| Q149 | When did a draft go wrong in testing, and what did it say? | X, TH | story | |
| Q150 | Which outreach mistake taught you the most? | X, LI | lesson | |
| Q151 | What is the dumbest reason you lost a day? | TH, X | story | |
| Q152 | What did you do when a feature the pilot wanted could not be shipped? | LI, X | story | |
| Q153 | Which early metric fooled you? | X, LI | lesson | |
| Q154 | What was the longest stretch with no progress, and what changed it? | TH, LI | story | |
| Q155 | Where did you over-engineer? | X, TH | lesson | |
| Q156 | What failure have you not told anyone yet? | TH, LI | story | |
| Q157 | What did you learn from a creator who was brutally honest? | TH, LI | story | |
| Q158 | What did you get wrong about timing or season? | X, LI | lesson | |
| Q159 | What did you spend time or effort on that you would skip now? | X, TH | list | |
| Q160 | What would you tell a founder three months behind you about the mistake you just made? | X, LI, TH | lesson | star |

## 9 India vs US creator market (Q161-Q180)

| ID | Question | Platform | Shape | Start |
|---|---|---|---|---|
| Q161 | What is the biggest difference in how brands approach creators in India versus the US? | LI, X, IG | list | star |
| Q162 | How do creators in each market price the same work differently? | IG, X | list | |
| Q163 | What do US creators ask for in contracts that Indian creators do not? | LI, X | lesson | |
| Q164 | How does paperwork differ for a creator paid by an Indian brand versus a US brand? | LI, IG | list | |
| Q165 | What does a typical brand DM look like in India next to the US? | IG, TH | list | |
| Q166 | Which platform matters more for deals in each market, and what surprised you? | X, LI | lesson | |
| Q167 | What does tax confusion look like for Indian creators? (not tax advice) | IG, LI | myth-bust | |
| Q168 | What do US FTC disclosure and Indian ASCI rules mean for a creator's post? | IG, X, LI | list | |
| Q169 | Which market pays on time more, from what you saw? | TH, X | hot take | |
| Q170 | How do creators in each country talk about money differently? | TH, IG | story | |
| Q171 | How big is the micro-creator economy in India compared with the US, from what you saw? | X, LI | lesson | |
| Q172 | What are Indian creators better at than US creators? | TH, IG | hot take | |
| Q173 | What do US creators do better? | TH, IG | hot take | |
| Q174 | What language or tone differences show up in DMs (Hinglish, formality)? | IG, TH | list | |
| Q175 | How do cross-border deals go wrong? | LI, IG | story | |
| Q176 | What did you learn from the US creators in the pilot? | LI, TH | lesson | |
| Q177 | What myth do foreigners believe about Indian creators? | TH, X | myth-bust | |
| Q178 | What myth do Indians believe about US creators? | TH, X | myth-bust | |
| Q179 | Which market is more ready for written contracts, and why? | LI, X | hot take | |
| Q180 | If an Indian and a US creator got the same offer, what would you tell each? | IG, LI | lesson | star |

## 10 AI and creator economy opinions (Q181-Q200)

| ID | Question | Platform | Shape | Start |
|---|---|---|---|---|
| Q181 | Where is AI useful in a creator's business today, and where is it hype? | X, LI | list | |
| Q182 | What is your line on AI writing replies for creators? | LI, X, TH | hot take | star |
| Q183 | What does a creator lose if AI answers all their DMs? | TH, X | hot take | |
| Q184 | What do brands do with AI that bothers you on behalf of creators? | X, LI | hot take | |
| Q185 | AI-generated influencers: threat to creators or noise? | X, TH | hot take | |
| Q186 | What is the most overrated AI tool for creators? | X, IG | hot take | |
| Q187 | What is the most underrated one? | X, IG | list | |
| Q188 | How do you honestly use AI in your own week? | TH, LI | story | |
| Q189 | What would you never let AI do in a creator's inbox? | X, LI, IG | list | star |
| Q190 | Will brand deals shrink or grow because of AI content? | LI, X | hot take | |
| Q191 | Where are AI-likeness clauses heading? | IG, X | lesson | |
| Q192 | What do you wish AI companies told creators about training on their content? | X, LI | hot take | |
| Q193 | Is the creator economy overhyped? Which number would you point at? | X, LI | hot take | |
| Q194 | What happens to mid-size creators in the next three years? | X, LI | hot take | |
| Q195 | Should creators build products or keep doing brand deals? | TH, LI | hot take | |
| Q196 | Which platform change last quarter mattered most to creators and got little coverage? | X, IG | lesson | |
| Q197 | What is the next boring but important change for creators? | X, TH | list | |
| Q198 | What AI prediction would you bet against? | X, TH | hot take | |
| Q199 | Will the authentic look survive AI polish? | IG, TH | hot take | |
| Q200 | How should a creator describe AI use to a brand honestly? | LI, IG | lesson | |

## 11 Contrarian takes (Q201-Q220)

No rage-bait. Every take needs the founder's evidence.

| ID | Question | Platform | Shape | Start |
|---|---|---|---|---|
| Q201 | Which advice from creator gurus do you think is wrong, and what did you see instead? | X, TH, IG | hot take | star |
| Q202 | Which growth hack wastes creators' time? | X, IG | hot take | |
| Q203 | Why is "post more" bad advice for some creators? | X, TH | hot take | |
| Q204 | Is a media kit overrated? | IG, LI | hot take | |
| Q205 | Is follower count the wrong number to sell with? | X, LI | hot take | |
| Q206 | Should creators say no to more deals than they do? | IG, TH | hot take | |
| Q207 | What do you think about creators sharing rates in public? | X, TH | hot take | |
| Q208 | Is "authenticity" sometimes an excuse for a sloppy business? | TH, LI | hot take | |
| Q209 | Why might replying fast be bad? | X, TH, IG | hot take | star |
| Q210 | Are agencies a help or a tax on creators? | LI, X | hot take | |
| Q211 | Is "find your niche" overrated? | X, TH | hot take | |
| Q212 | Should creators ever work for free? | TH, X | hot take | |
| Q213 | What is wrong with how people talk about passive income? | X, IG | myth-bust | |
| Q214 | Is a bigger audience really better for brand deals? | IG, LI | myth-bust | |
| Q215 | Which popular tool or tip hurts creators? | X, IG | hot take | |
| Q216 | What do you believe about creator burnout that others disagree with? | TH, LI | hot take | |
| Q217 | What belief about DMs did your team argue about? | TH, X | story | |
| Q218 | Is automating a creator business overrated? | LI, X | hot take | |
| Q219 | What should creators stop doing on Instagram today? | IG, TH | list | |
| Q220 | What is a view most creators disagree with you on, and what is your evidence? | X, TH | hot take | |

## 12 Behind-the-scenes week (Q221-Q240)

| ID | Question | Platform | Shape | Start |
|---|---|---|---|---|
| Q221 | Walk me through last Tuesday, hour by hour. | LI, X, IG | list | star |
| Q222 | What is the first thing you open every morning? | TH, X | list | |
| Q223 | What does a good day look like next to a bad one? | TH, LI | list | |
| Q224 | What did you ship this week, and what slipped? | X, LI | list | |
| Q225 | What is on your screen right now, and why? | TH, X | story | |
| Q226 | What was the hardest message you had to send this week? | TH, LI | story | |
| Q227 | Which tool in your stack would nobody guess? | X, TH | list | |
| Q228 | What did a creator say this week that changed a plan? | LI, X | story | |
| Q229 | What did you read or watch this week that shaped a decision? | TH, X | list | |
| Q230 | What do you do on a day when everything breaks? | TH, X | story | |
| Q231 | What does a pilot check-in with a creator look like? | LI, IG | story | |
| Q232 | What is your ritual before a release? | X, TH | list | |
| Q233 | What did you almost ship and pull back? | X, LI | story | |
| Q234 | Which numbers do you look at daily, and which do you ignore? | X, LI | list | |
| Q235 | What is the funniest thing in the product's test data? | TH, X | story | |
| Q236 | What is in the team chat today? | TH, X | story | |
| Q237 | How do you set the Friday priorities? | X, LI | lesson | |
| Q238 | What was the weirdest question a creator asked this month? | TH, X | story | |
| Q239 | Which unglamorous task eats your week? | TH, X | list | |
| Q240 | What did you learn this week that you would not have predicted? | X, TH, LI | lesson | star |

## 13 Customer stories, anonymised (Q241-Q260)

Pilot creators stay unnamed, details changed, creator's OK needed, true results only.

| ID | Question | Platform | Shape | Start |
|---|---|---|---|---|
| Q241 | Tell me about the pilot creator whose inbox changed the most. What was different after? | IG, LI | story | |
| Q242 | Which pilot creator surprised you most, and how? | TH, LI | story | |
| Q243 | Tell me about a creator who replied to a DM they had ignored for weeks. What was in it? | IG, TH, X | story | star |
| Q244 | Which creator edited every draft heavily at first, and what did their edits teach you? | LI, X | lesson | |
| Q245 | What is the first thing pilot creators say when they open it? | TH, X | list | |
| Q246 | Who was the most sceptical creator, and what moved them, or did not? | TH, LI | story | |
| Q247 | What does a creator with 20K followers use it for next to one with 200K? | LI, IG | list | |
| Q248 | Tell me about a creator who found a deal they had forgotten. | IG, TH | story | |
| Q249 | What did a creator say about drafts sounding like them? | LI, TH | story | |
| Q250 | What was a creator's "I did not know that was in my inbox" moment? | IG, TH | story | |
| Q251 | Tell me about a deal saved by a fast reply. | IG, X | story | |
| Q252 | What request did a pilot creator make that you did not expect? | LI, X | story | |
| Q253 | What did a creator teach you about their niche that you would never have guessed? | IG, TH | lesson | |
| Q254 | Which creator type was easiest to help, and why? | LI, X | lesson | |
| Q255 | Which creator type was hardest to help? | LI, X | lesson | |
| Q256 | What did a creator say when you asked what they would miss if it disappeared? | TH, LI | story | |
| Q257 | Tell me about a creator who thought they had no deals, but did. | IG, TH, X | story | star |
| Q258 | What does a creator's reaction to the review queue tell you? | LI, X | lesson | |
| Q259 | Which piece of feedback stung the most? | TH, LI | story | |
| Q260 | What one-line creator quote do you keep in your head? | X, IG | story | |

## 14 Hiring and team (Q261-Q280)

Faceless rule: the team stays unnamed in posts; these are "we" stories and lessons.

| ID | Question | Platform | Shape | Start |
|---|---|---|---|---|
| Q261 | Who did you bring in first, and why them? | LI, TH | story | |
| Q262 | What do you look for in someone who works on a creator product? | LI, X | list | |
| Q263 | What hiring mistake did you make or nearly make? | LI, TH, X | lesson | star |
| Q264 | How does the team decide who talks to creators? | LI, X | lesson | |
| Q265 | What is your rule for a small team under a hard deadline? | X, LI | lesson | |
| Q266 | How does the team disagree well? | LI, TH | lesson | |
| Q267 | What does a teammate do better than you? | LI, TH | story | |
| Q268 | How do you work with freelancers and contractors? | LI, X | list | |
| Q269 | What is the best question you ask in an interview? | LI, X | lesson | |
| Q270 | Which culture rule did you actually write down? | LI, TH | list | |
| Q271 | How do you decide what to do yourself and what to hand off? | X, LI | lesson | |
| Q272 | Who is the first non-engineer you would hire next, and why? | LI, X | lesson | |
| Q273 | What did you get wrong about remote or async work? | LI, X | lesson | |
| Q274 | What does a new person's first week look like? | LI, TH | list | |
| Q275 | When did the team change your mind? | TH, LI | story | |
| Q276 | What was the toughest feedback you gave a teammate? | LI, TH | story | |
| Q277 | How do you keep the team close to creators' real problems? | LI, X, TH | lesson | star |
| Q278 | What do you tell someone who wants to join a very early team? | LI, X | lesson | |
| Q279 | How does the team split work across time zones? | LI, X | list | |
| Q280 | Which team habit saves you hours? | X, LI | list | |

## 15 Future bets (Q281-Q300)

Answers are for ideas and opinions. Never present an unshipped feature or channel as live; other channels are teased only as "and more".

| ID | Question | Platform | Shape | Start |
|---|---|---|---|---|
| Q281 | What do creators ask for most that you have not built yet, and what does that say about them? | LI, X | lesson | |
| Q282 | What will a creator's inbox look like in three years? | X, LI | hot take | |
| Q283 | Which bet are you making that most people think is wrong? | X, LI, TH | hot take | star |
| Q284 | What will brand deals look like for small creators in 2030? | LI, X | hot take | |
| Q285 | Which rule or platform change are you watching most closely? | X, TH | list | |
| Q286 | What would you build if DealDock did not exist? | TH, X | story | |
| Q287 | What do you hope creators stop doing within five years? | TH, IG | hot take | |
| Q288 | What is your bet on India's creator economy over three years? | LI, X | hot take | |
| Q289 | What is your bet on US creators over three years? | LI, X | hot take | |
| Q290 | What would make you say the pilot worked? | LI, X | lesson | |
| Q291 | What milestone are you aiming for in the next six months, in non-money terms? | LI, TH | story | |
| Q292 | What do you want creators to say about the brand in a year? | LI, TH | lesson | |
| Q293 | What is the next boring problem for creators that nobody is solving? | X, LI | list | |
| Q294 | What are you learning now that will matter in a year? | X, LI | lesson | |
| Q295 | Which trend do you think will fade fast? | X, TH | hot take | |
| Q296 | How will creator contracts change? | IG, LI | lesson | |
| Q297 | What will the creator-brand relationship look like in five years? | LI, X | hot take | |
| Q298 | What will you refuse to build, even if asked? | LI, X | hot take | |
| Q299 | What are you most afraid of getting wrong? | TH, LI | story | |
| Q300 | If you could send one sentence to every creator tomorrow, what would it be? | IG, X, TH | lesson | star |
