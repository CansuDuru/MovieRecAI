"""
API contract schemas for recommendation endpoints.
"""
from typing import Annotated, Optional
from pydantic import BaseModel, Field

from app.schemas.movie import EmotionVector


# ── Request schemas ────────────────────────────────────────────────────────


class MoodRecommendationRequest(BaseModel):
    """POST /api/v1/recommend/mood"""
    emotion_vector: EmotionVector
    preferred_genres: list[Annotated[str, Field(max_length=50)]] = Field(default=[], max_length=10)
    top_k: int = Field(default=10, ge=1, le=20)
    lang: str = Field(default="tr", pattern="^(tr|en)$")
    exclude_ids: list[int] = Field(default=[], max_length=100)


class FavoritesRecommendationRequest(BaseModel):
    """POST /api/v1/recommend/favorites"""
    titles: list[Annotated[str, Field(min_length=1, max_length=200)]] = Field(..., min_length=1, max_length=20)
    top_k: int = Field(default=10, ge=1, le=20)
    lang: str = Field(default="tr", pattern="^(tr|en)$")


# ── Response schemas ───────────────────────────────────────────────────────


class RecommendedMovie(BaseModel):
    """A single movie in the recommendation list."""
    id: int
    title: str
    year: str
    genre: str          # "Drama / Thriller" — formatted for UI display
    overview: str
    emoji: str
    reason: str         # natural-language explanation of why this film was recommended
    vote_average: float = Field(default=0.0, ge=0.0, le=10.0)
    poster_path: Optional[str] = None
    emotion_similarity: float = Field(ge=0.0, le=1.0)
    genre_similarity: float = Field(ge=0.0, le=1.0)
    final_score: float = Field(ge=0.0, le=1.0)
    emotion_vector: EmotionVector


class RecommendationResponse(BaseModel):
    """
    Shared envelope for both recommendation modes.

    mode: "mood" | "favorites"
    inferred_emotions: populated in favorites mode (averaged emotion profile)
    total_candidates: movies evaluated before top_k selection
    """
    recommendations: list[RecommendedMovie]
    mode: str
    inferred_emotions: Optional[EmotionVector] = None
    total_candidates: int
