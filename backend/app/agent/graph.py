"""LangGraph ReAct-style agent for the HCP Log Interaction chat.

Graph topology:

    START -> agent -> (tool calls?) -> tools -> agent -> ... -> END

The `agent` node is the Groq-hosted LLM with the five CRM tools bound.
Whenever the model emits tool calls, the `tools` node executes them and the
results are fed back to the model until it produces a plain answer.
Conversation state is checkpointed per thread_id so multi-turn logging works
("log a visit with Dr Chen" -> "actually make the sentiment positive").
"""

from datetime import date
from functools import lru_cache

from langchain_core.messages import AIMessage, HumanMessage, SystemMessage
from langchain_groq import ChatGroq
from langgraph.checkpoint.memory import MemorySaver
from langgraph.graph import END, START, MessagesState, StateGraph
from langgraph.prebuilt import ToolNode, tools_condition

from ..config import settings
from .tools import AGENT_TOOLS

SYSTEM_PROMPT = """\
You are the AI assistant inside a life-sciences CRM, helping pharmaceutical \
field representatives log and manage their interactions with healthcare \
professionals (HCPs). Today's date is {today}.

How to work:
- When the rep describes a meeting/call/email with an HCP, first resolve the \
HCP with search_hcps, then call log_interaction, extracting the interaction \
type, date, products discussed, key topics and sentiment from their message \
and writing a concise professional summary yourself.
- If details are missing, use sensible defaults (today's date, Meeting, \
Neutral) rather than interrogating the rep; only ask when the HCP is ambiguous.
- Use edit_interaction for corrections, get_interaction_history for recaps, \
and schedule_follow_up for reminders.
- After a tool succeeds, confirm to the rep in one or two friendly sentences \
what was recorded, including the interaction id.
- Stay compliant: never invent clinical claims, and keep summaries factual.
"""


@lru_cache(maxsize=1)
def build_agent_graph():
    llm = ChatGroq(
        api_key=settings.groq_api_key,
        model=settings.groq_model,
        temperature=0,
    )
    llm_with_tools = llm.bind_tools(AGENT_TOOLS)

    def agent_node(state: MessagesState):
        messages = [
            SystemMessage(content=SYSTEM_PROMPT.format(today=date.today().isoformat()))
        ] + state["messages"]
        return {"messages": [llm_with_tools.invoke(messages)]}

    graph = StateGraph(MessagesState)
    graph.add_node("agent", agent_node)
    graph.add_node("tools", ToolNode(AGENT_TOOLS))
    graph.add_edge(START, "agent")
    graph.add_conditional_edges("agent", tools_condition, {"tools": "tools", END: END})
    graph.add_edge("tools", "agent")

    return graph.compile(checkpointer=MemorySaver())


def run_agent(message: str, thread_id: str) -> tuple[str, list[str]]:
    """Send one user message through the agent; returns (reply, tool_calls_made)."""
    app = build_agent_graph()
    config = {"configurable": {"thread_id": thread_id}}
    result = app.invoke({"messages": [HumanMessage(content=message)]}, config)

    # the checkpointer returns the whole thread; only look at this turn,
    # i.e. everything after the last HumanMessage
    messages = result["messages"]
    turn_start = max(
        (i for i, m in enumerate(messages) if isinstance(m, HumanMessage)), default=0
    )
    tool_calls: list[str] = []
    reply = ""
    for msg in messages[turn_start:]:
        if isinstance(msg, AIMessage):
            for call in msg.tool_calls or []:
                tool_calls.append(call["name"])
            if isinstance(msg.content, str) and msg.content.strip():
                reply = msg.content.strip()
    return reply or "Done.", tool_calls
