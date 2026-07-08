"""LangGraph agent tools for the HCP CRM.

Five sales-focused tools the agent can call while chatting with a field rep:

1. search_hcps            - find an HCP in the CRM by name / specialty
2. log_interaction        - create a new interaction record (the LLM extracts
                            structured fields from the rep's free-form message)
3. edit_interaction       - modify fields of an already-logged interaction
4. get_interaction_history- review recent interactions for an HCP
5. schedule_follow_up     - attach a follow-up date and reminder to an interaction
"""

from datetime import date, datetime

from langchain_core.tools import tool

from ..database import SessionLocal
from ..models import HCP, Interaction

VALID_SENTIMENTS = {"Positive", "Neutral", "Negative"}
VALID_TYPES = {"Meeting", "Call", "Email", "Conference", "Virtual"}


def _fmt_interaction(i: Interaction) -> str:
    return (
        f"Interaction #{i.id} | HCP: {i.hcp.name} ({i.hcp.specialty}) | "
        f"Type: {i.interaction_type} | Date: {i.interaction_date} | "
        f"Products: {i.products_discussed or '-'} | Topics: {i.key_topics or '-'} | "
        f"Sentiment: {i.sentiment} | Summary: {i.summary or '-'} | "
        f"Follow-up: {i.follow_up_date or 'none'}"
    )


@tool
def search_hcps(query: str) -> str:
    """Search the CRM for healthcare professionals (HCPs) by name, specialty or
    organization. Use this first to resolve an HCP mentioned by the rep into an
    hcp_id before logging an interaction. Returns matching HCPs with their ids."""
    db = SessionLocal()
    try:
        q = f"%{query.strip()}%"
        rows = (
            db.query(HCP)
            .filter(
                (HCP.name.ilike(q))
                | (HCP.specialty.ilike(q))
                | (HCP.organization.ilike(q))
            )
            .limit(10)
            .all()
        )
        if not rows:
            return f"No HCPs found matching '{query}'. Ask the rep to clarify the name."
        return "\n".join(
            f"hcp_id={h.id} | {h.name} | {h.specialty} | {h.organization}" for h in rows
        )
    finally:
        db.close()


@tool
def log_interaction(
    hcp_id: int,
    interaction_type: str = "Meeting",
    interaction_date: str = "",
    products_discussed: str = "",
    key_topics: str = "",
    sentiment: str = "Neutral",
    summary: str = "",
    notes: str = "",
) -> str:
    """Log a new interaction with an HCP. Extract every field you can from the
    rep's message: interaction_type (Meeting/Call/Email/Conference/Virtual),
    interaction_date (YYYY-MM-DD, default today), products_discussed,
    key_topics, sentiment (Positive/Neutral/Negative) and write a concise
    professional summary of the interaction. Use search_hcps first to get the
    hcp_id. Returns the new interaction id."""
    db = SessionLocal()
    try:
        hcp = db.get(HCP, hcp_id)
        if hcp is None:
            return f"Error: no HCP with id {hcp_id}. Use search_hcps to find the right id."
        try:
            d = (
                datetime.strptime(interaction_date, "%Y-%m-%d").date()
                if interaction_date
                else date.today()
            )
        except ValueError:
            return f"Error: interaction_date '{interaction_date}' is not YYYY-MM-DD."
        interaction = Interaction(
            hcp_id=hcp_id,
            interaction_type=interaction_type if interaction_type in VALID_TYPES else "Meeting",
            interaction_date=d,
            products_discussed=products_discussed,
            key_topics=key_topics,
            sentiment=sentiment if sentiment in VALID_SENTIMENTS else "Neutral",
            summary=summary,
            notes=notes,
            source="chat",
        )
        db.add(interaction)
        db.commit()
        db.refresh(interaction)
        return f"Logged successfully.\n{_fmt_interaction(interaction)}"
    finally:
        db.close()


@tool
def edit_interaction(
    interaction_id: int,
    interaction_type: str = "",
    interaction_date: str = "",
    products_discussed: str = "",
    key_topics: str = "",
    sentiment: str = "",
    summary: str = "",
    notes: str = "",
) -> str:
    """Edit an already-logged interaction. Only pass the fields the rep wants to
    change; leave the rest empty. Dates must be YYYY-MM-DD. Use
    get_interaction_history to find the interaction_id if unknown. Returns the
    updated record."""
    db = SessionLocal()
    try:
        interaction = db.get(Interaction, interaction_id)
        if interaction is None:
            return f"Error: no interaction with id {interaction_id}."
        if interaction_type:
            if interaction_type not in VALID_TYPES:
                return f"Error: interaction_type must be one of {sorted(VALID_TYPES)}."
            interaction.interaction_type = interaction_type
        if interaction_date:
            try:
                interaction.interaction_date = datetime.strptime(
                    interaction_date, "%Y-%m-%d"
                ).date()
            except ValueError:
                return f"Error: interaction_date '{interaction_date}' is not YYYY-MM-DD."
        if products_discussed:
            interaction.products_discussed = products_discussed
        if key_topics:
            interaction.key_topics = key_topics
        if sentiment:
            if sentiment not in VALID_SENTIMENTS:
                return f"Error: sentiment must be one of {sorted(VALID_SENTIMENTS)}."
            interaction.sentiment = sentiment
        if summary:
            interaction.summary = summary
        if notes:
            interaction.notes = notes
        db.commit()
        db.refresh(interaction)
        return f"Updated successfully.\n{_fmt_interaction(interaction)}"
    finally:
        db.close()


@tool
def get_interaction_history(hcp_id: int, limit: int = 5) -> str:
    """Retrieve the most recent logged interactions for an HCP, newest first.
    Useful to brief the rep before a visit, or to find an interaction_id to
    edit or schedule a follow-up on."""
    db = SessionLocal()
    try:
        hcp = db.get(HCP, hcp_id)
        if hcp is None:
            return f"Error: no HCP with id {hcp_id}. Use search_hcps to find the right id."
        rows = (
            db.query(Interaction)
            .filter(Interaction.hcp_id == hcp_id)
            .order_by(Interaction.interaction_date.desc(), Interaction.id.desc())
            .limit(max(1, min(limit, 20)))
            .all()
        )
        if not rows:
            return f"No interactions logged yet for {hcp.name}."
        return "\n".join(_fmt_interaction(i) for i in rows)
    finally:
        db.close()


@tool
def schedule_follow_up(interaction_id: int, follow_up_date: str, follow_up_notes: str = "") -> str:
    """Schedule a follow-up on a logged interaction. follow_up_date must be
    YYYY-MM-DD; follow_up_notes describes what to do (e.g. 'send phase III
    trial data'). Returns the updated record."""
    db = SessionLocal()
    try:
        interaction = db.get(Interaction, interaction_id)
        if interaction is None:
            return f"Error: no interaction with id {interaction_id}."
        try:
            interaction.follow_up_date = datetime.strptime(follow_up_date, "%Y-%m-%d").date()
        except ValueError:
            return f"Error: follow_up_date '{follow_up_date}' is not YYYY-MM-DD."
        if follow_up_notes:
            interaction.follow_up_notes = follow_up_notes
        db.commit()
        db.refresh(interaction)
        return f"Follow-up scheduled.\n{_fmt_interaction(interaction)}"
    finally:
        db.close()


AGENT_TOOLS = [
    search_hcps,
    log_interaction,
    edit_interaction,
    get_interaction_history,
    schedule_follow_up,
]
