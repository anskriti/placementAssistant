
from typing import Any, Literal, TypedDict


AgentIntent = Literal[
    "career_guidance",
    "resume_analysis",
    "skill_planning",
    "mock_interview",
    "application_query",
    "general_query",
]

AgentTool = Literal[
    "career_guidance",
    "resume_matcher",
    "skill_planner",
    "mock_interview",
    "application_tracker",
    "none",
]


class AgentState(TypedDict, total=False):
    """Shared state passed between nodes in the KARMAKHETRA Career Agent."""

    user_id: str
    conversation_id: str

    # Current message and recent conversation history
    message: str
    messages: list[dict[str, Any]]

    # Intent recognition and tool selection
    intent: AgentIntent
    selected_tool: AgentTool
    tool_input: dict[str, Any]

    # Tool execution
    tool_result: dict[str, Any]

    # Final response
    response: str

    # Error handling
    error: str | None
