from fastapi import APIRouter, Request
from app.schemas.chat import ChatRequest, ChatResponse
from app.schemas.recommendation import RecommendedMovie
from app.services.chatbot_service import process_chat
from app.core.limiter import limiter

router = APIRouter(tags=["chat"])


@router.post("/chat", response_model=ChatResponse)
@limiter.limit("15/minute")
def chat(request: Request, req: ChatRequest) -> ChatResponse:
    history = [{"role": m.role, "content": m.content} for m in req.history]
    result = process_chat(
        message=req.message,
        history=history,
        lang=req.lang,
        top_n=req.top_n,
        exclude_ids=req.exclude_ids,
    )
    return ChatResponse(
        reply=result["reply"],
        mode=result["mode"],
        recommendations=[RecommendedMovie(**r) for r in result.get("recommendations", [])],
        mood_key=result.get("mood_key"),
    )
