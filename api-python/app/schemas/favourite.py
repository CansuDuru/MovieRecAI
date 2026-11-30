from typing import Optional
from pydantic import BaseModel, Field


class FavouriteCreate(BaseModel):
    movie_id: Optional[int] = None
    title: str = Field(..., max_length=500)
    year: str = Field(default="", max_length=10)
    genre: str = Field(default="", max_length=200)
    emoji: str = Field(default="🎬", max_length=10)
    reason: str = Field(default="", max_length=1000)
    overview: str = Field(default="", max_length=2000)
    rating: int = Field(default=3, ge=1, le=5)
    mood: str = Field(default="", max_length=50)
    added: str = Field(..., max_length=20)
    poster_path: Optional[str] = Field(default=None, max_length=500)
    emotion_vector: Optional[dict] = None


class FavouriteUpdate(BaseModel):
    rating: int = Field(..., ge=1, le=5)


class FavouriteOut(BaseModel):
    id: int
    movie_id: Optional[int] = None
    title: str
    year: str
    genre: str
    emoji: str
    reason: str
    overview: str = ""
    rating: int
    mood: str
    added: str
    poster_path: Optional[str] = None
    emotion_vector: Optional[dict] = None

    model_config = {"from_attributes": True}
