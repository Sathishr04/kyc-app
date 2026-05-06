from fastapi import APIRouter, HTTPException
from models.schemas import ChatMessage, ChatResponse
from services.chat_service import get_chat_reply

router  = APIRouter()
sessions: dict[str, list] = {}   # in-memory; use Redis in production


@router.post("/message", response_model=ChatResponse)
async def chat(payload: ChatMessage):
    history = sessions.setdefault(payload.session_id, [])

    try:
        reply = await get_chat_reply(payload.session_id, payload.message, history)
    except Exception as e:
        raise HTTPException(500, f"Chat error: {str(e)}")

    # Append turn to history (keep last 20 for context window efficiency)
    history.append({"role": "user",      "content": payload.message})
    history.append({"role": "assistant", "content": reply})
    sessions[payload.session_id] = history[-20:]

    return ChatResponse(reply=reply, step=payload.step)


@router.delete("/session/{session_id}")
async def clear_session(session_id: str):
    sessions.pop(session_id, None)
    return {"cleared": True}
