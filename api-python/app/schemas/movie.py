from typing import Optional
from pydantic import BaseModel, Field


class EmotionVector(BaseModel):
    """Seven-dimensional emotion probability vector (each value in [0, 1])."""
    anger: float = Field(default=0.0, ge=0.0, le=1.0)
    disgust: float = Field(default=0.0, ge=0.0, le=1.0)
    fear: float = Field(default=0.0, ge=0.0, le=1.0)
    joy: float = Field(default=0.0, ge=0.0, le=1.0)
    neutral: float = Field(default=0.0, ge=0.0, le=1.0)
    sadness: float = Field(default=0.0, ge=0.0, le=1.0)
    surprise: float = Field(default=0.0, ge=0.0, le=1.0)


class MovieBase(BaseModel):
    id: int
    title: str
    year: str
    genres: list[str]
    overview: str
    vote_average: float
    emotion_vector: EmotionVector

    model_config = {"from_attributes": True}


class MovieDetail(MovieBase):
    """Full movie record — returned by GET /movies/{id}."""
    overview_bin: Optional[str] = None
    release_date: Optional[str] = None


class MovieListItem(BaseModel):
    """Compact representation used in list endpoints."""
    id: int
    title: str
    year: str
    genres: list[str]
    vote_average: float
    emoji: str
