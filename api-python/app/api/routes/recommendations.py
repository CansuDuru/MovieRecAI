"""
Recommendation endpoints.

POST /api/v1/recommend/mood      — mood-vector based recommendations
POST /api/v1/recommend/favorites — favorite-titles based recommendations
"""
from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.limiter import limiter
from app.schemas.recommendation import (
    FavoritesRecommendationRequest,
    MoodRecommendationRequest,
    RecommendationResponse,
)
from app.services import recommendation_service

router = APIRouter(prefix="/recommend", tags=["recommendations"])


@router.post("/mood", response_model=RecommendationResponse)
@limiter.limit("30/minute")
def recommend_by_mood(
    request: Request,
    req: MoodRecommendationRequest,
    db: Session = Depends(get_db)
) -> RecommendationResponse:
    return recommendation_service.recommend_by_mood(db, req)


@router.post("/favorites", response_model=RecommendationResponse)
@limiter.limit("30/minute")
def recommend_by_favorites(
    request: Request,
    req: FavoritesRecommendationRequest,
    db: Session = Depends(get_db)
) -> RecommendationResponse:
    return recommendation_service.recommend_by_favorites(db, req)
