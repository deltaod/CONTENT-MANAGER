# Reference architectures for autonomous AI content/marketing systems with a human approval gate (2025-2026)

Research date: 2026-12-08. About 15 tool calls. Search was shallow on several sub-questions; see Gaps in each section. Star counts come from GitHub page fetches on the research date. Repo "last activity" dates were mostly not visible on the fetched pages.

## 1. What open-source "AI social media agent" / content-agent projects exist, what do they do well, and what are their limits?

### Takeaway
No single open-source project covers the whole chain (signals, planning, per-platform writing, design/video, QA, human review, publish, analytics, learning). The credible pieces are: LangChain's social-media-agent (HITL drafting), Postiz (scheduling and publish API, MCP, n8n node), n8n Telegram-approval templates, and a few small or unverified projects. The best-documented *pattern* write-up is a source-grounded evidence ledger plus a strict state machine plus Postiz. Treat most community repos as starting points to borrow patterns from, not to adopt wholesale.

### Cited Findings
- langchain-ai/social-media-agent: about 3.1k stars, 556 forks, 1,088 commits, MIT licence, no archive banner. Described as "an agent for sourcing, curating, and scheduling social media posts with human-in-the-loop." Takes a URL and generates Twitter and LinkedIn posts; has a `generate_post` graph and an `ingest_data` agent reading Slack; runs on a LangGraph server. Last commit date not visible on the page. — [GitHub](https://github.com/langchain-ai/social-media-agent)
- Its HITL: interrupts for platform auth and for the user to edit, accept or reject generated posts, surfaced in the "Agent Inbox" web UI. Scheduling and auth go via Arcade (or your own Twitter/LinkedIn dev apps, not both); cron scripts in `scripts/crons` run Slack ingestion daily. — [GitHub](https://github.com/langchain-ai/social-media-agent)
- Its stated limits: basic setup omits GitHub/Twitter/YouTube parsing, Slack, and image upload; Twitter media upload needs your own developer account even with Arcade; posting as a LinkedIn organisation needs the Advertising API plus verification; prompts and examples are tuned to LangChain's AI content and must be rewritten for other brands. Needs Anthropic, FireCrawl, Supabase, and Vertex AI keys for full features. — [GitHub](https://github.com/langchain-ai/social-media-agent)
- Postiz (gitroomhq/postiz-app): about 43.3k stars, 8.4k forks, AGPL-3.0. Schedules to Instagram, LinkedIn, X, Threads, Facebook, YouTube, TikTok, Pinterest, Reddit, Bluesky, Mastodon, Discord and more; has a public API with webhooks, Node SDK, n8n node, Make integration, an MCP server and an agents CLI. Self-hosting needs Postgres, Redis, storage, Temporal, and you must create and get approved your own developer app per platform. Last commit date not visible. — [GitHub](https://github.com/gitroomhq/postiz-app)
- n8n: about 213.5k stars; "fair-code" Sustainable Use License, not OSI open source (check licence before any commercial use). — [GitHub](https://github.com/n8n-io/n8n)
- n8n template 5773 "Generate and schedule social media posts with GPT-4 and Telegram approval": 23 nodes; Telegram request, AI draft (optional Tavily research), validation (length 240-265 chars, format, a 70% pass threshold), Telegram preview, user replies "approve" or "reject", retries capped at 3, publish through the Upload-Post API (a community node that may break on n8n updates). Page shows no engagement evidence. — [n8n](https://n8n.io/workflows/5773-generate-and-schedule-social-media-posts-with-gpt-4-and-telegram-approval-workflow/)
- A developer write-up describes a seven-stage "source-grounded social engine": current research, evidence ledger, platform-native drafts, human approval, Postiz preview, controlled scheduling, measurement feeding the next batch. Each claim stores source, retrieval date, confidence, expiry date and limitation. Each derivative (X post, LinkedIn carousel, etc.) is its own asset with its own approval state. CLI is dry-run by default and requires an explicit `--send` flag for any network write. Author states that as of 16 July 2026 no provider had completed a controlled Postiz publish test, so it is "a reviewed production process, not an autonomous loop." No repo URL given. — [DEV Community](https://dev.to/agricidaniel/build-a-source-grounded-social-engine-with-a-human-approval-gate-5gpp)
- A web search surfaced other projects but I did NOT open or verify them: Agent Content Kit (vovuhuydeveloper/agent-content-kit; described as Web content -> script -> voiceover -> video -> Telegram approval -> upload; the direct GitHub URL returned 404 when fetched, so existence/URL is unconfirmed), pendpost (MIT, local-first planner with approval gate, MCP-native), Open-Twin/opentwins (LinkedIn agent). — [search results listing](https://n8n.io/workflows/17010), [pendpost on mcpservers.org](https://mcpservers.org/servers/pendpost/pendpost), [Agent Content Kit mention](https://www.producthunt.com/p/dropspace-agents/markus-the-open-source-ai-marketer)

### Inferences
- A pragmatic stack for DealDock is "own the brain, borrow the pipe": keep the Claude-based planning/writing/QA and Telegram desk, and optionally use Postiz (self-hosted) only as a publish/analytics adapter. But Postiz is heavy (Postgres, Redis, Temporal) for a single Windows PC and AGPL-3.0; the existing direct Meta API path for the allowed Threads/IG carousel posting is lighter.
- The copy-worthy ideas are not the code but: per-derivative approval state, expiry dates on claims, dry-run-by-default publish CLI, and explicit state machine that forbids skipping approval.
- The "connection is not capability" failure (healthy integration, but no working publish path, e.g. Pinterest connected but no board) argues for a publish smoke test per platform.

### Gaps
- Last-commit dates for all repos were not available from the page fetches; verify with `gh api repos/<owner>/<repo>` before relying on any.
- No verified Claude Code / Claude Agent SDK marketing-agent repo or CrewAI marketing example was found in this pass. The "markus open-source AI marketer" (Product Hunt) and "I open-sourced the AI agent that grew my LinkedIn 5x" (DEV) were seen only as search titles, unopened.
- Case-study evidence of engagement outcomes from any of these systems: none found.

## 2. Human-in-the-loop approval, queues, retries, rate limits, idempotent posting

### Takeaway
LangGraph's `interrupt()` plus a checkpointer plus `Command(resume=...)` is the canonical durable pause/resume mechanism; the same idea can be done without LangGraph via a state column in SQLite and button callbacks. The strongest documented gate approves a whole publication unit and forbids state skipping.

### Cited Findings
- LangGraph: `interrupt()` inside a node saves graph state via the persistence layer and waits indefinitely; resume with `Command(resume=value)` and the same `thread_id`; needs a checkpointer; payload must be JSON-serialisable. Gotcha: the node re-runs from its start on resume, so code before `interrupt()` must be deterministic/idempotent. Tool-level approval pattern exists (interrupt inside a tool so a human can review/edit a call). — [LangChain docs](https://docs.langchain.com/oss/python/langgraph/interrupts)
- Approval unit: reviewer approves copy, media, claim source, account, destination, provider settings, time and rollback plan together; topic approval does not cover derivatives; state machine researched -> drafted -> media-ready -> approved -> Postiz draft -> scheduled -> published -> measured, script cannot skip. Providers are rolled out one at a time so one failure (e.g. X) does not block others. Local validation of provider rules (character limits, minimum carousel images, tag limits) before any API call; media hashed before upload and uploads reused via receipts. — [DEV Community](https://dev.to/agricidaniel/build-a-source-grounded-social-engine-with-a-human-approval-gate-5gpp)
- n8n Telegram pattern: validate first, then send preview, approve/reject reply, retries capped at 3. — [n8n](https://n8n.io/workflows/5773-generate-and-schedule-social-media-posts-with-gpt-4-and-telegram-approval-workflow/)
- Anthropic's multi-agent system resumes from the point of error rather than restarting, combining deterministic safeguards (retry logic, regular checkpoints) with letting the agent adapt to tool failures; notes errors compound in long-running stateful agents. — [Anthropic Engineering](https://www.anthropic.com/engineering/multi-agent-research-system)

### Inferences
- Idempotent posting: store a publish-attempt row keyed by (piece_id, platform, approved_content_hash) before calling the API; on retry, check for a returned remote post ID first. Approval buttons should carry the piece ID and content hash so a stale card cannot publish edited content. (Design recommendation; no source documented this exact scheme.)
- Approval cards should expire; a "Post now" tap on an older version should be rejected.

### Gaps
- No source found on Meta Graph API idempotency keys or platform-specific rate-limit numbers (not searched); check Meta docs for Instagram content publishing limits and container status polling.
- Usage-limit (LLM subscription) handling patterns: not found in this pass.

## 3. Memory and learning loops; evaluating AI-written content

### Takeaway
Feeding results back is mostly done as stage 7 "measurement informs next batch" with human-readable notes; formal bandits are documented for headlines at high traffic, not for small social accounts. LLM-as-judge is useful as a cheap screen but has well-documented biases, so it should gate obvious failures, not predict winners.

### Cited Findings
- Batched Thompson Sampling for headline testing at a news publisher beat a test-then-rollout strategy by 3.69% in clicks; batching avoids per-response updates. Beta-Bernoulli over variants is the common formulation. High-traffic setting. — [A Batched Multi-Armed Bandit Approach (arXiv 1908.06256)](https://ar5iv.arxiv.org/html/1908.06256)
- A 2026 preprint proposes LLM-derived priors for cold-start Thompson sampling arms (comment recommendation, not hooks); unverified peer review. — [arXiv 2608.03382](https://arxiv.org/pdf/2608.03382)
- Anthropic: a single-call LLM judge scoring a rubric (factual accuracy, citation accuracy, completeness, source quality, tool efficiency) to 0.0-1.0 plus pass/fail matched human judgment most consistently; about 20 representative test queries were enough early on; humans caught what automation missed (agents favouring SEO content farms); for state-changing agents prefer end-state evaluation. — [Anthropic Engineering](https://www.anthropic.com/engineering/multi-agent-research-system)
- LLM-judge biases: position bias widely documented, mitigated by swapping order; a 2026 paper reports high test-retest reliability can coexist with severe position bias; verbosity bias findings diverge across studies; self-preference documented (judge favours its own outputs; use a different model family); a 2026 study of nine debiasing strategies reports style bias as dominant. Preprint status unverified. — [arXiv 2606.19544](https://arxiv.org/html/2606.19544), [arXiv 2604.23178](https://arxiv.org/html/2604.23178), [arXiv 2406.07791](https://arxiv.org/html/2406.07791v1), [arXiv 2410.21819](https://arxiv.org/pdf/2410.21819)
- The evidence-ledger approach tracks hidden cost (editing time, claim corrections, reply burden) per topic and stops repeating topics that cost more than they return. — [DEV Community](https://dev.to/agricidaniel/build-a-source-grounded-social-engine-with-a-human-approval-gate-5gpp)

### Inferences
- For a small account (low impressions per post), a bandit over hooks will be noisy; a weighted-score table on content-DNA tags (pillar, format, hook type) updated weekly with shrinkage toward the prior is more honest than a live bandit. This is a design suggestion, not sourced.
- Persona-panel critics are LLM-judge variants: they inherit self-preference (same model family wrote and judged). Mitigate by blind pairwise comparison with order swapped, and by validating panel picks against real post winners (DealDock already does this in its analytics review).

### Gaps
- No open-source example found of a content system that tags posts with "content DNA" and feeds a weighted score back into planning. No independent study measuring persona-panel accuracy against real engagement.
- No Claude/Agent SDK memory-loop case study found.

## 4. Guardrails: claim linting, fact-checking, avoiding AI slop, AI-label policies

### Takeaway
Evidence ledgers with dated sources and expiry are the documented fact-check pattern. Label policy is tightening: Meta now requires labelling of photorealistic AI images (reported Dec 2026), LinkedIn reads C2PA metadata, and metadata is easily stripped, so disclosure should not depend on it.

### Cited Findings
- Claims marked directly supported vs inferred, mutable facts (counts, prices, versions) carry refresh dates, community discussion treated as language signal not proof of demand. — [DEV Community](https://dev.to/agricidaniel/build-a-source-grounded-social-engine-with-a-human-approval-gate-5gpp)
- Anthropic uses a separate CitationAgent to locate specific citation positions after the research report is written. — [Anthropic Engineering](https://www.anthropic.com/engineering/multi-agent-research-system)
- Instagram (reported 3 Dec 2026, secondary coverage; Meta primary text not located): creators must label photorealistic AI images; unlabelled realistic AI content becomes ineligible for recommendation to new audiences and repeat offenders face restrictions; stylised art, cartoons and minor AI-assisted edits exempt; adding a label reportedly does not reduce reach. — [PetaPixel via search summary](https://petapixel.com/2026/12/03/ai-generated-photos-that-look-real-now-require-a-label-on-instagram/), [Digital Trends](https://www.digitaltrends.com/social-media/instagram-unlabeled-ai-posts-recommendations/) (PetaPixel page itself returned 403 when fetched; details come from the search snippet)
- Meta detects "AI generated" signals in C2PA and IPTC metadata plus creator disclosure; label renamed from "Made with AI" to "AI info"; Meta admits detection can err; IPTC notes metadata can be stripped. — [Meta Newsroom](https://about.fb.com/news/2024/02/labeling-ai-generated-images-on-facebook-instagram-and-threads/), [IPTC](https://iptc.org/?p=6867), [TechCrunch](https://techcrunch.com/?p=2803646)
- LinkedIn: C2PA-signed images/video get a C2PA ("CR") icon showing tool, creator and date; LinkedIn does not run its own detector; screenshots, format conversion or heavy compression can strip metadata; rollout is gradual. — [LinkedIn Help](https://www.linkedin.com/help/linkedin/answer/a6282984), [LinkedIn News](https://news.linkedin.com/2024/May/linkedin-rolls-out-c2pa-ai-generated-content-standard)

### Inferences
- Because the drawn-phone / code-rendered visuals are stylised graphics rather than photorealistic, they likely fall under the exemption, but any AI-generated photoreal image or avatar should be labelled at upload and the label step belongs in the publish-pack checklist.
- A deterministic claim linter (regex for numbers, "guaranteed", "best", price/percentage claims, competitor names) that must match an entry in the evidence ledger is cheap and beats LLM-only fact-checking.

### Gaps
- X's current AI-content/synthetic-media policy: not searched; unknown.
- No source on automated "AI slop" detectors; no evidence found that LLM-based slop scoring is reliable.
- Meta's own primary announcement of the Dec 2026 labelling change was not found.

## 5. Reliability on a single Windows PC

### Takeaway
Sources agree on a pattern rather than a winner: a supervisor keeps the process alive, a separate health check verifies it, and state lives in a database so restarts are safe. Windows Task Scheduler is simple and wrapper-free; NSSM-style service wrappers add restart and logging. n8n on Windows is possible but is another thing to keep alive.

### Cited Findings
- Task Scheduler is described as suited to simple time-triggered jobs and limited for complex processes; NSSM-wrapped services offer more robust execution, dependency management and logging; a newer opinion piece says Servy supersedes NSSM (vendor-leaning). — [Kestra comparison](https://kestra.io/resources/infrastructure/windows-task-scheduler-alternatives), [DEV: Servy vs NSSM vs WinSW](https://dev.to/aelassas/servy-vs-nssm-vs-winsw-2k46)
- n8n docs: the durable scheduler (time-based workflows from a database-backed queue) is on by default from n8n 2.45.0 (version claim from search summary; confirm). Warning against running n8n and its DB on one underpowered host as a single point of failure. — [n8n docs](https://docs.n8n.io/deploy/host-n8n/configure-n8n/durable-scheduler), [DEV: self-hosting n8n](https://dev.to/agntable/self-hosting-n8n-is-easy-running-it-reliably-is-the-hard-part-3djk)
- Anthropic: full production tracing, resume from checkpoint, rainbow deployments so running agents are not disrupted by updates. — [Anthropic Engineering](https://www.anthropic.com/engineering/multi-agent-research-system)

### Inferences
- A sensible single-PC design: bot as a supervised service (Task Scheduler "at startup + restart on failure", or NSSM), SQLite WAL with job table (status, attempts, next_run), a heartbeat file or Telegram "alive" ping checked by a second Task Scheduler job, nightly backup of `desk.db` and the brand folders to a second drive/cloud. Sleep/hibernate and Windows Update reboots must be disabled or handled. These are recommendations, not sourced.

### Gaps
- No APScheduler-specific reliability source was retrieved (search returned nothing on it). No source on Windows sleep/update pitfalls or backup tooling.

## 6. Model routing: strong orchestrator, cheaper workers

### Takeaway
Anthropic's own data supports an Opus-lead / Sonnet-subagents pattern for breadth-heavy work, but at a large token cost; value of the task must justify it. For a content system, use the multi-agent pattern for research/radar, and single cheaper calls for routine writing and formatting.

### Cited Findings
- Opus 4 lead plus Sonnet 4 subagents beat single-agent Opus 4 by 90.2% on Anthropic's internal research eval (internal, unverified externally). Agents use about 4x chat tokens, multi-agent about 15x. On BrowseComp, token usage alone explained about 80% of performance variance. — [Anthropic Engineering](https://www.anthropic.com/engineering/multi-agent-research-system)
- Delegation lesson: subagents need objective, output format, tool/source guidance and clear boundaries; vague tasks led to duplicated searches. Effort scaling guidance: 1 agent with 3-10 tool calls for simple lookups, 2-4 subagents for comparisons, 10+ for complex research; early failure of spawning 50 subagents for simple queries. — [Anthropic Engineering](https://www.anthropic.com/engineering/multi-agent-research-system)

### Inferences
- DealDock's current split (Opus for chat, Sonnet for jobs) matches this pattern; adding explicit effort-scaling rules in job prompts and a per-job token budget would guard against runaway cost.

### Gaps
- No cost/quality data for Haiku-class models on content subtasks (hooks, captions, formatting) was found. No independent replication of the 90.2% figure.
