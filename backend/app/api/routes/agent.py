
from uuid import uuid4, UUID

from fastapi import APIRouter, Depends

from app.core.auth import get_current_user
from app.agent.graph import run_agent
from app.agent.schemas import AgentChatRequest, AgentChatResponse


router = APIRouter()


@router.post("/chat", response_model=AgentChatResponse)
def chat_with_agent(
    payload: AgentChatRequest,
    current_user: dict = Depends(get_current_user),
):
    user_id = str(UUID(current_user["id"]))

    conversation_id = payload.conversation_id or str(uuid4())

    conversation_history = [
        item.model_dump()
        for item in payload.conversation_history
    ]

    result = run_agent(
        message=payload.message,
        user_id=user_id,
        conversation_id=conversation_id,
        conversation_history=conversation_history,
    )

    return AgentChatResponse(
        conversation_id=conversation_id,
        intent=result["intent"],
        response=result["response"],
        tool_used=result["tool_used"],
    )
