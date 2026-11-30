"""
Movie metadata endpoints.

GET /api/v1/movies          — paginated movie list with optional filters
GET /api/v1/movies/{id}     — full detail for a single movie
"""
from typing import Optional

from fastapi import APIRouter, HTTPException, Query

from app.schemas.movie import MovieDetail, MovieListItem
from app.services import movie_service

router = APIRouter(prefix="/movies", tags=["movies"])


@router.get("", response_model=list[MovieListItem])
def list_movies(
    genre: Optional[str] = Query(None, description="Filter by genre (case-insensitive)"),
    mood: Optional[str] = Query(None, description="Filter by dominant emotion"),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
) -> list[MovieListItem]:
    """
    Return a paginated list of movies.

    Optionally filter by genre name (substring) or dominant mood key
    (anger | disgust | fear | joy | sadness | surprise).
    """
    return movie_service.get_all_movies(genre=genre, mood=mood, limit=limit, offset=offset)


@router.get("/{movie_id}", response_model=MovieDetail)
def get_movie(movie_id: int) -> MovieDetail:
    """
    Return full metadata for a single movie including emotion vector and overview.
    """
    movie = movie_service.get_movie_by_id(movie_id)
    if not movie:
        raise HTTPException(status_code=404, detail=f"Movie {movie_id} not found")
    return movie
