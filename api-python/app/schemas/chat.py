from typing import Optional
from pydantic import BaseModel, Field
from app.schemas.recommendation import RecommendedMovie


class ChatMessage(BaseModel):
    role: str = Field(..., pattern="^(user|assistant)$")
    content: str = Field(..., max_length=2000)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    history: list[ChatMessage] = Field(default=[], max_length=20)
    lang: str = Field(default="tr", pattern="^(tr|en)$")
    top_n: int = Field(default=3, ge=1, le=10)
    exclude_ids: list[int] = Field(default=[], max_length=100)


class ChatResponse(BaseModel):
    reply: str
    mode: int  # 0 = conversation, 1 = favorites, 2 = mood
    recommendations: list[RecommendedMovie] = []
    mood_key: Optional[str] = None
