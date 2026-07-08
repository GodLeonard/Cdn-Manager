from datetime import datetime, date

from pydantic import BaseModel, ConfigDict


class HCPOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    specialty: str
    organization: str
    email: str
    phone: str


class InteractionBase(BaseModel):
    hcp_id: int
    interaction_type: str = "Meeting"
    interaction_date: date
    products_discussed: str = ""
    key_topics: str = ""
    sentiment: str = "Neutral"
    summary: str = ""
    notes: str = ""
    follow_up_date: date | None = None
    follow_up_notes: str = ""


class InteractionCreate(InteractionBase):
    pass


class InteractionUpdate(BaseModel):
    interaction_type: str | None = None
    interaction_date: date | None = None
    products_discussed: str | None = None
    key_topics: str | None = None
    sentiment: str | None = None
    summary: str | None = None
    notes: str | None = None
    follow_up_date: date | None = None
    follow_up_notes: str | None = None


class InteractionOut(InteractionBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    source: str
    created_at: datetime
    updated_at: datetime
    hcp: HCPOut


class ChatRequest(BaseModel):
    message: str
    thread_id: str = "default"


class ChatResponse(BaseModel):
    reply: str
    thread_id: str
    tool_calls: list[str] = []
