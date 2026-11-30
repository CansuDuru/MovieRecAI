"""
Recommendation service — wires the FastAPI request schemas to the
cosine-similarity engine in app/engine/recommendation.py.
"""
import random
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.schemas.movie import EmotionVector
from app.schemas.recommendation import (
    FavoritesRecommendationRequest,
    MoodRecommendationRequest,
    RecommendedMovie,
    RecommendationResponse,
)
from app.core.config import settings
from app.engine.loader import get_data
from app.engine.recommendation import recommend_by_mood as _engine_mood
from app.engine.recommendation import recommend_by_favorites as _engine_fav

_EMOJI_MAP = {
    "anger": "🔥", "disgust": "🥀", "fear": "🕯️",
    "joy": "🌻", "sadness": "💙", "surprise": "🌀",
    "neutral": "🎬",
}


def _dominant_emotion(ev: dict) -> str:
    exclude = {"neutral"}
    candidates = {k: v for k, v in ev.items() if k not in exclude}
    return max(candidates, key=lambda k: candidates[k], default="joy")


def _df_row_to_movie(row, explanation: str, score: float, poster_path: str = None) -> RecommendedMovie:
    ev = EmotionVector(
        anger=float(row.get("emotion_anger", 0.0)),
        disgust=float(row.get("emotion_disgust", 0.0)),
        fear=float(row.get("emotion_fear", 0.0)),
        joy=float(row.get("emotion_joy", 0.0)),
        neutral=float(row.get("emotion_neutral", 0.0)),
        sadness=float(row.get("emotion_sadness", 0.0)),
        surprise=float(row.get("emotion_surprise", 0.0)),
    )
    dominant = _dominant_emotion(ev.model_dump())
    year = str(row.get("release_date", ""))[:4] or "N/A"
    genres_str = str(row.get("genres", "")).replace("|", " / ")

    return RecommendedMovie(
        id=int(row.get("id", 0)),
        title=str(row.get("title", "")),
        year=year,
        genre=genres_str,
        overview=str(row.get("overview", "")),
        emoji=_EMOJI_MAP.get(dominant, "🎬"),
        reason=explanation,
        vote_average=v if isinstance(v := row.get("vote_average"), (int, float)) and v == v else 0.0,
        poster_path=poster_path,
        emotion_similarity=min(score, 1.0),
        genre_similarity=0.6,
        final_score=min(score, 1.0),
        emotion_vector=ev,
    )


def recommend_by_mood(db: Session, req: MoodRecommendationRequest) -> RecommendationResponse:
    df, features, emotion_cols, genre_cols = get_data()

    mood_input = req.emotion_vector.model_dump()
    mood_input.pop("neutral", None)

    # Fetch a larger pool so we have variety after excluding already-seen IDs
    pool_size = max(req.top_k * 6, 30)
    result_df = _engine_mood(
        df, features, emotion_cols, genre_cols,
        mood_input=mood_input,
        top_n=pool_size,
        min_emotion_similarity=settings.MIN_EMOTION_SIMILARITY,
    )

    if result_df is None or result_df.empty:
        return RecommendationResponse(
            recommendations=[],
            mode="mood",
            inferred_emotions=req.emotion_vector,
            total_candidates=len(df),
        )

    exclude_set = set(req.exclude_ids)
    pool = []
    for _, row in result_df.iterrows():
        df_idx = int(row["_df_idx"])
        orig = df.iloc[df_idx]
        movie = _df_row_to_movie(orig, str(row["explanation"]), float(row["_score"]))
        if movie.id not in exclude_set:
            pool.append(movie)

    selected = random.sample(pool, min(req.top_k, len(pool))) if pool else []

    if selected:
        ids = [m.id for m in selected]
        query = text("SELECT id, poster_path FROM movies WHERE id = ANY(:ids)")
        result = db.execute(query, {"ids": ids}).fetchall()
        poster_map = {row[0]: row[1] for row in result}
        for m in selected:
            m.poster_path = poster_map.get(m.id)

    return RecommendationResponse(
        recommendations=selected,
        mode="mood",
        inferred_emotions=req.emotion_vector,
        total_candidates=len(df),
    )


def recommend_by_favorites(db: Session, req: FavoritesRecommendationRequest) -> RecommendationResponse:
    df, features, emotion_cols, genre_cols = get_data()

    result_df = _engine_fav(
        df, features, emotion_cols, genre_cols,
        user_favorites=req.titles,
        top_n=req.top_k,
        min_emotion_similarity=settings.MIN_EMOTION_SIMILARITY,
    )

    if result_df is None or result_df.empty:
        return RecommendationResponse(
            recommendations=[],
            mode="favorites",
            inferred_emotions=None,
            total_candidates=len(df),
        )

    recommendations = []
    for _, row in result_df.iterrows():
        df_idx = int(row["_df_idx"])
        orig = df.iloc[df_idx]
        recommendations.append(
            _df_row_to_movie(orig, str(row["explanation"]), float(row["_score"]))
        )

    if recommendations:
        ids = [m.id for m in recommendations]
        query = text("SELECT id, poster_path FROM movies WHERE id = ANY(:ids)")
        result = db.execute(query, {"ids": ids}).fetchall()
        poster_map = {row[0]: row[1] for row in result}
        for m in recommendations:
            m.poster_path = poster_map.get(m.id)

    # Infer average emotion profile from first result for schema compliance
    if recommendations:
        evs = [r.emotion_vector.model_dump() for r in recommendations]
        keys = ["anger", "disgust", "fear", "joy", "neutral", "sadness", "surprise"]
        avg = {k: sum(e[k] for e in evs) / len(evs) for k in keys}
        inferred = EmotionVector(**avg)
    else:
        inferred = None

    return RecommendationResponse(
        recommendations=recommendations,
        mode="favorites",
        inferred_emotions=inferred,
        total_candidates=len(df),
    )
