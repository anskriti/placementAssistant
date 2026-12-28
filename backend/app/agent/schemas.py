
from typing import Literal

from pydantic import BaseModel, Field


class AgentConversationMessage(BaseModel):
    """A single message from the recent conversation."""

    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=5000)


class AgentChatRequest(BaseModel):
    """Request sent by the frontend to the Career Agent."""

    message: str = Field(
        ...,
        min_length=1,
        max_length=5000,
        description="The user's message to the Career Agent.",
    )

    conversation_id: str | None = Field(
        default=None,
        description="Existing conversation ID, if continuing a conversation.",
    )

    conversation_history: list[AgentConversationMessage] = Field(
        default_factory=list,
        max_length=12,
        description="The most recent conversation messages, in chronological order.",
    )


class AgentChatResponse(BaseModel):
    """Response returned by the Career Agent."""

    conversation_id: str = Field(
        ...,
        description="Identifier of the conversation.",
    )

    intent: str = Field(
        ...,
        description="Intent identified by the Career Agent.",
    )

    response: str = Field(
        ...,
        description="The Career Agent's response to the user.",
    )

    tool_used: str = Field(
        default="none",
        description="The capability used to answer the request.",
    )
