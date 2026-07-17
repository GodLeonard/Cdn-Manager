# MASTER PLAN — AI Engineer by Feb 2027 (Research-Upgraded v2)

**Owner:** Ankur · Vadodara, India
**Sprint:** July 17, 2026 → Feb 11, 2027 (30 weeks, Fri→Thu) · Offers landing Feb–April 2027
**Target:** AI Engineer / Full-Stack (AI) at Indian product company or funded startup
**Salary target (UPGRADED):** ₹12–18 LPA — not ₹8–15. July 2026 data shows freshers with *deployed real projects* + GenAI skills land ₹12–18 LPA at product companies; agentic AI skills carry a 40–50% premium over generic ML.

---

## 1. What the July 2026 research says (evidence, not vibes)

### Market
- 400,000+ active AI job openings across LinkedIn/Naukri/Indeed (June 2026); AI-specific postings up ~340% vs 2025. Demand is growing ~2x faster than the talent pool.
- Product companies/startups pay freshers ₹10–15 LPA; strong-portfolio candidates negotiate ₹12–18 LPA. Services firms pay 60–150% less at equivalent experience — **company type is the single biggest salary lever.**
- Agentic AI is the hottest skill of 2026: 40–50% pay premium over regular ML engineering.

### Skills (what job descriptions actually list in 2026)
Tier list from JD analysis + hiring guides:

| Tier | Skills |
|---|---|
| **Must-have** | Agent orchestration, RAG (agentic, not just naive), tool calling, MCP integration, prompt/context engineering, vector DBs |
| **Top differentiator** | **Eval design** — candidates listing eval tooling (promptfoo, LangSmith, ragas-style) landed in the top score quartile 2.6× as often. "Eval literacy is the single biggest signal of someone who actually built with LLMs vs watched YouTube." |
| **Strong signal** | Cost/token optimization, production observability, guardrails/safety, streaming + caching + batching |
| **Emerging (2027 bets)** | Context engineering as a discipline, agent memory systems, multi-agent orchestration, computer-use agents |
| **Declining** | Naive RAG demos, prompt-engineering-only resumes, LangChain-tutorial portfolios, certificates |

- **MCP is now assumed infrastructure**: 97M installs by March 2026 (fastest adoption of any AI standard ever), donated to Linux Foundation Dec 2025, adopted by OpenAI/Google/Microsoft. Your MCP server project is directly on-trend — by early 2027 it will be table stakes, so ship it well.

### Interviews (how AI engineer hiring actually works in 2026)
From analysis of 51 companies' disclosed processes + 100 take-home repos:
- ~33% of companies use a take-home (2–4 hrs). Take-home topics: **RAG systems (40%+), agentic systems (30%+), conversational AI (20%+), doc processing (15%), LLM-as-judge evals (10%+)** — your four projects map almost 1:1 onto this list.
- **AI system design is now its own interview round**, distinct from classic system design: orchestration architecture around pre-trained models, latency/cost trade-offs, batching, caching, streaming, failure modes, token budgets.
- **LeetCode is declining but not dead** — when coding comes up it's practical (string manipulation, real logic), not puzzles. Your 3-problems-every-Saturday cadence is correctly sized; do NOT expand it before week 26.
- Typical loop: 3–6 rounds over 2–6 weeks — LLM fundamentals, practical coding, project deep-dive, AI system design, take-home, culture.

**Real 2025–26 interview accounts (India):**
- **Sarvam AI** (fresher ML role, reported ₹84 LPA CTC — treat the number skeptically, source is promotional): NO DSA. One 2.5-hour proctored on-site hackathon — build a working thing from scratch, any AI tools allowed, judged on working product + debugging. Non-Tier-1 freshers got in via public GitHub/HuggingFace/Vercel projects.
- **Eightfold** (agentic AI intern): AI-conducted coding interview → 3-day agent-building assignment where the candidate's *personal AI project aligning with the role* was directly credited → pure DSA round. Note: they also had a hard 8.5 CGPA screen — credential filters still exist at some companies; startups under 50 people mostly don't.
- **Atlan / Almabase** (Indian product startups): take-home mini-project → design discussion of YOUR take-home → founder call. At seed/Series-A startups the founder is personally in the loop — which is exactly why founder cold-email works.
- **Grapevine-reported no-DSA companies:** Razorpay, Treebo, and most AI-native startups. Big product cos (Flipkart, Amazon, Microsoft) still require DSA — those are week-26+ targets only.
- **Most common system-design opener across companies:** "Design a RAG system for a customer support chatbot." Second theme: "1M queries/day — optimize cost." Eval questions ("how do you evaluate your RAG/agent?") repeatedly cited by interviewers as the biggest candidate skill gap — your eval suites attack precisely this.
- **Warning — take-home scope creep is real:** 72-hour take-homes demanding full RAG + agents + UI have been reported. Your flagship means you'll have reusable scaffolding; a take-home that takes others 3 days takes you an evening.
- Hiring manager quote (2025): *"I've rejected IIT grads with certificates and hired career switchers with strong GitHub portfolios. Show me what you've built. Walk me through your RAG system."*

### TypeScript vs Python verdict
- Python still dominates AI JDs by volume; TypeScript surged 66% in 2026 and the TS AI stack (Vercel AI SDK, Mastra) is production-real at product startups.
- The highest-paid profile is the **full-stack AI engineer who ships the UI AND the AI service** — exactly your stack.
- **Adjustment:** stay TS-first, but add a 4–5 day "Python reading fluency" bridge (week 22–23). One FastAPI micro-port of an endpoint you already built. Goal: honestly write "Python: working knowledge" so Naukri/LinkedIn keyword filters don't drop you. Do not go deeper than that.

### Timing (India-specific)
- **Jan–March = peak hiring**: fresh budgets + fiscal-year planning. March–April appraisal season triggers attrition → backfill openings. Your week-24 application launch (late Dec 2026) hits the window exactly.
- **Funding-round hack:** startups build teams within 60–90 days of announcing a Series A/B/C — roles often unposted, competition minimal. Track Inc42/Entrackr/YourStory funding news weekly from week 20; cold-email founders within 2 weeks of their announcement.

### Referral & outreach math (why referral-first is right)
- A fresher role at a decent Indian product company draws 3,000–10,000 applications with ~30–50 shortlisted → **0.5–1% odds per cold application**. Referred candidates get interview invites at 40–65%; one referral ≈ 20–40 cold applications.
- **How to ask (r/developersIndia wiki):** referrers get bonuses but have no time — send the exact careers-page job link + your resume + name/location/email/phone pre-packaged so filling the referral form takes them 60 seconds.
- **LinkedIn DMs outperform cold email** (~10% vs ~5% average response; personalized signal-based outreach hits 18–25%). Engage with the founder's/EM's posts for a week before DMing. Send connection requests Mon–Tue; never Friday evening.
- ATS in 2026 is semantic (LLM-scored), not keyword-matched: write plain-language impact statements with metrics ("RAG app serving N users, 92% retrieval accuracy on a 200-question eval set, $0.004/query") rather than keyword-stuffing. AI shortlists; humans decide.

### Why self-taught candidates get rejected (fix in advance)
1. Tutorial projects (todo apps, clones) — recruiters see dozens weekly, they count for nothing.
2. Resume leads with weakness (education) instead of strength (deployed projects). **Projects section goes second, right after a 2-line summary.**
3. Repos with no README, messy commit history, nothing deployed.
4. No evidence of real users or real constraints solved.

---

## 2. Phase map (unchanged structure, upgraded content)

Structure, rules, and gates from v1 all stand: 2 hrs/day, 90-min floor, 30-min chaos minimum, no zero days, no AI-written code in Phases 1–2, hard gates / soft dates, DSA Saturdays only until week 26.

### Phase 1 — JavaScript crash-to-competent (W1–6 · Jul 17–Aug 27)
Unchanged. Fundamentals: values/types, functions/closures, arrays/objects, async/promises, fetch, DOM, error handling, modules. Build small ugly things daily.
**Gate:** build a non-trivial CLI or browser app from a blank file, no tutorial, no AI, and explain every line.

### Phase 2 — TypeScript + Node + Postgres + deploy (W7–11 · Aug 28–Oct 1)
Unchanged. **Gate: Study Tracker API** — typed Express/Fastify + Postgres, auth, migrations, deployed on a free tier, README with architecture notes.
**New sub-requirement (from rejection research):** README written to hiring-manager standard — what it is, how to run it, what design choices you made and why. Clean commit history from day one. This costs ~0 extra time if done as you go.

### Phase 3 — Next.js minimum viable frontend (W12–14 · Oct 2–22)
Unchanged. Enough React/Next.js to put a real UI on your own APIs. Streaming UI basics (you'll need token streaming in Phase 4 anyway).
**Gate:** Study Tracker gets a deployed frontend.

### Phase 4 — AI core (W15–23 · Oct 23–Dec 24) — **UPGRADED**
The research reshapes this phase most:

- **W15–16 — LLM foundations:** API calls, structured outputs, tool calling, streaming, token economics, prompt/context engineering. Vercel AI SDK as the core library.
- **W17–18 — RAG, but agentic from day 3:** naive RAG for 2 days to understand it, then immediately: query rewriting, retrieval routing, reranking, citation grounding. Basic RAG is commoditized — a naive RAG demo in a 2027 portfolio reads like a todo app.
- **W19 — Evals FIRST-CLASS (moved up, expanded):** LLM-as-judge, golden datasets, retrieval metrics, regression testing with promptfoo or similar. **Rule change: from W19 onward, no AI feature ships without an eval suite.** This is the 2.6× differentiator — treat evals like tests, not garnish.
  - **Project 2 gate: RAG app over personal docs** — agentic retrieval + eval dashboard showing retrieval accuracy + answer quality scores, deployed.
- **W20–22 — Agents + MCP:** tool loops, planning, memory, failure recovery, multi-step orchestration; build AND consume MCP servers.
  - **Project 3 gate: research agent exposed as an MCP server** — with its own evals and a cost log.
  - **From W20: start the funding-tracker habit** (30 min/week inside normal hours, chaos-day eligible): log newly funded <50-person Indian startups in a spreadsheet.
- **W22–23 — Python bridge (4–5 days interleaved):** FastAPI port of one existing endpoint. Read Python fluently, write it passably. Stop there.
- **W23 — Production hardening:** observability, guardrails, caching, batching, rate limits, graceful degradation. This is the vocabulary of the AI system design round.

### Phase 5 — Flagship + job search launch (W24–27 · Dec 25–Jan 21) — timing confirmed optimal
- **Cloning tool v2 as agentic system:** eval suite, cost dashboard, architecture writeup. This is your take-home-in-advance — it covers 4 of the 5 most common take-home topics (agents, RAG, evals, cost).
- **NEW: get real users.** 5–10 actual users on the RAG app or cloning tool (friends, r/developersIndia, X). "Built something people use" beats every certificate; usage numbers go on the resume.
- **NEW: 3 architecture posts** (one per major project) on a blog/LinkedIn — hiring managers read these; they double as interview scripts.
- **Applications from W24:** 10–15/week. Referral-first → funded-startup cold email (personalized, links deployed project relevant to their product) → Naukri/LinkedIn/Wellfound/Cutshort volume. Cold-email priority: founders from your funding tracker within 60–90 days of their raise.
- **Resume format:** 2-line summary → Projects (deployed links, user counts, eval metrics) → Skills → Experience → Education last.

### Phase 6 — Interview mode (W26–30 · Jan 8–Feb 11) — **reweighted**
Priority order changed by the interview research:
1. **Project deep-dive prep** (highest weight): 10 hard questions per project — why this architecture, what failed, what it costs, how you measured quality. Your answers ARE the interview.
2. **AI system design** (new distinct round): practice designing LLM products under constraints — "design a customer-support agent for 1M users": model choice, orchestration, RAG, caching, batching, cost ceilings, failure modes, eval strategy. 2 mock designs/week.
3. **Practical coding:** DSA ramps up from W26 as planned, but bias toward practical problems (string/array manipulation, API logic) over hard LeetCode.
4. **LLM fundamentals rapid-fire:** embeddings, context windows, temperature, fine-tuning vs RAG vs prompting, hallucination mitigation.
5. **Mocks:** weekly from W27 (Pramp-style free peer mocks + self-recorded project walkthroughs).

---

## 3. Salary maximization playbook (₹12–18 LPA)

1. **Only product companies and funded startups.** The services-vs-product gap (60–150%) dwarfs every other lever. Do not accept a services-company "AI" role to escape debt faster — it caps the 5-year trajectory.
2. **Lead every conversation with agentic skills + evals** — the 40–50% premium skills. The cost dashboard and eval suite are your proof.
3. **Parallel-track applications** to create competing offers in the same 2-week window (this is why 10–15/week matters). One competing offer typically moves an Indian startup fresher offer 15–25%.
4. **Negotiate on evidence:** deployed products + users + eval metrics + cost engineering = you argue "I do day-one useful work," not "I have potential."
5. **ESOPs — with ₹2L debt, cash floor comes first.** Startups back-load 50–60% of headline CTC into ESOPs (Sarvam pattern). Never take a deep cash cut for equity. If offered ESOPs: negotiate ownership *percentage* not share count, check vesting/cliff/exercise window, and remember Indian ESOPs are taxed at exercise AND at sale.
6. **Don't anchor first.** When forced: "market for AI engineers with deployed agentic systems is ₹12–18; I'm targeting within that band."
7. **Realistic negotiation asks for a fresher** (polite asks don't get offers revoked): +₹1–2 LPA over initial offer, joining bonus (easiest yes — one-time cost for them), 6-month early review cycle, WFH days. Script with a competing offer: "I have a competing offer at ₹X, I prefer you — match or come close and I commit immediately."
8. **Second hiring wave:** if Feb–March doesn't convert, May–June is the post-appraisal-attrition backfill wave (Indian FY starts April 1; unhappy-hike resignations land April, replacement hiring peaks May). December is the dead month — that's flagship-building time anyway, which the plan already respects.

## 3b. Bubble risk assessment (deep-dive, July 17, 2026)

Verdict from multi-source analysis: **"real technological revolution with localized bubble dynamics"** (arXiv 2606.01575 five-method study). Segment risk: semiconductors/hyperscalers fundamentally supported; **application-layer startups = "fragile bubble"** — weak moats, unproven monetization. That's part of my employer pool, so:

- **Target mix adjustment:** weight toward (a) revenue-positive product companies adding AI, (b) startups with a raise <12 months old, (c) **GCCs as a third target category** — India GCCs are adding 3–4 lakh roles and are the most correction-resistant AI employers in India.
- **Real revenue is exploding, contra the loudest bears:** Anthropic hit ~$47B annualized run rate by May 2026 (from ~$1B in early 2025, 85% enterprise), OpenAI ~$25B. Enterprise API demand is real and accelerating. AI Engineer postings +143% YoY with a 3.2:1 demand-to-supply gap.
- **Honest dot-com lesson:** after 2000, ~400k US IT jobs were lost and **new entrants/new grads were hit hardest** — that's my profile. Mitigations: today's 3.2:1 talent shortage (vs post-2000 surplus), full-stack fundamentals as fallback, GCC backup track, May–June 2027 second window.
- **Leading indicators to check quarterly** (15 min, put in calendar for Oct '26 + Jan '27): hyperscaler capex guidance (cuts = winter coming), Anthropic/OpenAI ARR trajectory (still growing = demand real), Naukri AI posting counts YoY, layoff news at funded AI startups. If 3 of 4 turn negative by January, front-load GCC + product-company applications and de-prioritize seed startups.

## 4. Risks & honest caveats

- **Competition is rising at entry level.** The AI wave is real but crowded; specialization (agents + evals + production) is the moat, not "knows GenAI."
- **Python-heavy JDs will still filter you out sometimes.** The bridge week mitigates ~half of this; accept that your true market is product startups on modern stacks, which is where the pay is anyway.
- **Timeline is aggressive.** Phase gates stay hard. If Phase 1 or 2 slips 2+ weeks, cut Phase 3 to 2 weeks (minimum viable UI) before touching Phase 4 — the AI core and flagship are non-negotiable; the frontend can be thin.
- **Feb 1 "job ready" means:** flagship deployed, 3 other projects live, resume + posts published, 30+ applications out, first interviews scheduled. Offers themselves land Feb–April per the original plan — that part was already realistic and the hiring-season data confirms it.

## 5. Sources
- [Naukri GenAI listings, July 2026](https://www.naukri.com/genai-jobs) · [How AI Engineers Are Hired in India 2026](https://aiiispune.org/blogs/how-ai-engineers-are-hired-india-2026/)
- [AI Engineer Salary India 2026 — Taggd](https://taggd.in/blogs/ai-engineer-salary/) · [AI Jobs India Salary 2026](https://www.buildfastwithai.com/blogs/ai-jobs-india-salary-2026)
- [AI Developer Hiring 2026: Skills That Matter](https://www.digitalapplied.com/blog/ai-developer-hiring-skills-that-matter-2026) · [Agentic AI Engineer Roadmap 2026](https://medium.com/data-science-collective/the-agentic-ai-engineer-roadmap-for-2026-skills-stack-and-order-fc1dfa17948d)
- [MCP Adoption Statistics 2026](https://www.digitalapplied.com/blog/mcp-adoption-statistics-2026-model-context-protocol) · [MCP in 2026 — WorkOS](https://workos.com/blog/everything-your-team-needs-to-know-about-mcp-in-2026)
- [AI Engineering Field Guide — interview research on 51 companies + 100 take-homes](https://github.com/alexeygrigorev/ai-engineering-field-guide) ← **study this repo directly in Phase 6**
- [GenAI System Design Interview Guide 2026](https://www.systemdesignhandbook.com/guides/generative-ai-system-design-interview/)
- [India Hiring Calendar 2026](https://studojo.com/reports/hiring-calendar-india-2026) · [TypeScript vs Python for AI Agents](https://blaxel.ai/blog/typescript-vs-python-ai-agents)
- [Context Engineering — Sourcegraph](https://sourcegraph.com/blog/context-engineering) · [5 Mistakes Self-Taught Developers Make](https://www.webfreen.com/5-critical-mistakes-self-taught-developers-make-on-their-job-applications/)
