# AI-First CRM — HCP Module: Log Interaction Screen

An AI-first Customer Relationship Management (CRM) module for **life-sciences field
representatives** to log their interactions with **Healthcare Professionals (HCPs)**.

Reps can log an interaction two ways, side by side on one screen:

1. **📋 Structured form** — classic CRM fields (HCP, type, date, products, topics,
   sentiment, summary, follow-up).
2. **💬 Conversational AI chat** — describe the interaction in plain language
   ("Met Dr. Chen today, discussed CardioMax phase III results, she was very
   receptive — follow up Friday with the trial data") and a **LangGraph agent**
   extracts the structured data and logs it via tools.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + **Redux Toolkit** (Vite), Google **Inter** font |
| Backend | **Python + FastAPI** |
| AI agent framework | **LangGraph** |
| LLM | **Groq — `gemma2-9b-it`** (configurable to `llama-3.3-70b-versatile`) |
| Database | SQLAlchemy — Postgres supported, SQLite default for zero-setup dev |

## The LangGraph Agent

The agent is a ReAct-style `StateGraph` (`backend/app/agent/graph.py`):

```
START → agent (Groq LLM with tools bound) ⇄ tools (ToolNode) → END
```

The LLM node decides whether to call tools; the tools node executes them and
feeds results back until the model produces a final answer. Conversation state
is checkpointed per `thread_id` (`MemorySaver`), so multi-turn flows work —
e.g. log an interaction, then say "actually change the sentiment to positive".

### The 5 agent tools (`backend/app/agent/tools.py`)

| Tool | What it does |
|---|---|
| `search_hcps` | Resolves an HCP mentioned by name/specialty/organization into a CRM record id |
| `log_interaction` | **Logs a new interaction** — the LLM extracts type, date, products, topics and sentiment from the rep's free-form message and writes a concise summary |
| `edit_interaction` | **Edits a logged interaction** — updates only the fields the rep wants changed |
| `get_interaction_history` | Recent interactions for an HCP (pre-call briefing, finding an id to edit) |
| `schedule_follow_up` | Attaches a follow-up date + reminder notes to an interaction |

Every chat reply in the UI shows badges for the tools the agent invoked, so
tool usage is visible during a demo.

## Project Structure

```
backend/
  app/
    main.py            # FastAPI app, CORS, startup (create tables + seed HCPs)
    config.py          # env settings (GROQ_API_KEY, GROQ_MODEL, DATABASE_URL)
    database.py        # SQLAlchemy engine/session
    models.py          # HCP + Interaction tables
    schemas.py         # Pydantic request/response models
    seed.py            # sample HCPs seeded on first run
    routers/
      hcps.py          # GET /api/hcps
      interactions.py  # CRUD /api/interactions (structured form path)
      chat.py          # POST /api/chat (conversational path → LangGraph agent)
    agent/
      graph.py         # LangGraph StateGraph + Groq LLM
      tools.py         # the 5 agent tools
  requirements.txt
  .env.example
frontend/
  src/
    App.jsx                        # Log Interaction screen, form/chat toggle
    store/                         # Redux Toolkit: hcps, interactions, chat slices
    components/
      LogInteractionForm.jsx       # structured form
      ChatInterface.jsx            # conversational chat
      InteractionList.jsx          # recent interactions, inline edit/delete
```

## Running the project

### 1. Backend (Python 3.11+)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # then add your Groq API key (see below)
uvicorn app.main:app --reload --port 8000
```

API docs at http://localhost:8000/docs. Tables are created and sample HCPs
seeded automatically on first start.

### 2. Frontend (Node 18+)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 (the dev server proxies `/api` to the backend).

### 3. Groq API key

The `GROQ_API_KEY` in `backend/.env` is **intentionally left empty**.
Create a free key at https://console.groq.com/keys, then:

```
GROQ_API_KEY=gsk_your_key_here
GROQ_MODEL=gemma2-9b-it
```

and restart the backend. Without a key the structured form works fully;
the chat assistant responds with a clear "key not configured" message.
If `gemma2-9b-it` tool-calling feels weak, switch `GROQ_MODEL` to
`llama-3.3-70b-versatile`.

### Database

Defaults to SQLite (`backend/hcp_crm.db`) so it runs with zero setup.
For Postgres set in `backend/.env`:

```
DATABASE_URL=postgresql+psycopg2://user:password@localhost:5432/hcp_crm
```

## API overview

| Method & path | Purpose |
|---|---|
| `GET /api/health` | Health + whether Groq key is configured |
| `GET /api/hcps` | List HCPs |
| `GET /api/interactions` | List logged interactions |
| `POST /api/interactions` | Log interaction (form path) |
| `PATCH /api/interactions/{id}` | Edit interaction |
| `DELETE /api/interactions/{id}` | Delete interaction |
| `POST /api/chat` | Send a message to the LangGraph agent (chat path) |

## Demo script (for the walkthrough video)

1. Log an interaction with the **form**; it appears in Recent Interactions.
2. Switch to **chat**: "Met Dr. Chen today, discussed CardioMax phase III
   results, she was very receptive" → watch `search_hcps` + `log_interaction`
   badges; the record appears marked *via AI chat*.
3. "Actually make the sentiment neutral and add that she asked about pricing"
   → `edit_interaction`.
4. "What were my last interactions with Dr. Chen?" → `get_interaction_history`.
5. "Remind me to send her the trial data next Friday" → `schedule_follow_up`;
   the follow-up chip appears on the card.

---

*Note: this repository also contains an unrelated Next.js learning project
(`app/`, `lib/`) that predates this assignment; the CRM lives entirely in
`backend/` and `frontend/`.*
