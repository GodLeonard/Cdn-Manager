import logging

from fastapi import APIRouter, HTTPException

from ..config import settings
from ..schemas import ChatRequest, ChatResponse

router = APIRouter(prefix="/api/chat", tags=["chat"])
logger = logging.getLogger(__name__)


@router.post("", response_model=ChatResponse)
def chat(payload: ChatRequest):
    if not settings.groq_api_key:
        raise HTTPException(
            status_code=503,
            detail=(
                "GROQ_API_KEY is not set. Add your Groq API key to backend/.env "
                "and restart the server to enable the chat assistant. "
                "The structured form works without it."
            ),
        )
    from ..agent.graph import run_agent

    try:
        reply, tool_calls = run_agent(payload.message, payload.thread_id)
    except Exception:
        logger.exception("Agent run failed")
        raise HTTPException(
            status_code=502,
            detail="The AI agent failed to process the message. Check the Groq API key and server logs.",
        )
    return ChatResponse(reply=reply, thread_id=payload.thread_id, tool_calls=tool_calls)
