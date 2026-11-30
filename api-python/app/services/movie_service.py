"""
Movie service — fetches movie records from the loaded dataset.

Data source: engine/loader.py (PostgreSQL when available, CSV fallback).
This gives the full 1,791-film dataset to all /movies endpoints.
"""
from typing import Optional

import pandas as pd

from app.schemas.movie import EmotionVector, MovieDetail, MovieListItem
from app.engine.loader import get_data

_EMOJI_MAP = {
    "anger": "🔥", "disgust": "🥀", "fear": "🕯️",
    "joy": "🌻", "sadness": "💙", "surprise": "🌀",
}

_EMOTION_KEYS = ["anger", "disgust", "fear", "joy", "sadness", "surprise"]


def _dominant_emotion(row) -> str:
    best, best_val = "joy", -1.0
    for k in _EMOTION_KEYS:
        v = float(row.get(f"emotion_{k}", 0))
        if v > best_val:
            best, best_val = k, v
    return best


def _row_to_emotion_vector(row) -> EmotionVector:
    return EmotionVector(
        anger=float(row.get("emotion_anger", 0)),
        disgust=float(row.get("emotion_disgust", 0)),
        fear=float(row.get("emotion_fear", 0)),
        joy=float(row.get("emotion_joy", 0)),
        neutral=float(row.get("emotion_neutral", 0)),
        sadness=float(row.get("emotion_sadness", 0)),
        surprise=float(row.get("emotion_surprise", 0)),
    )


def _year_from_row(row) -> str:
    val = str(row.get("release_date", "") or row.get("year", ""))
    return val[:4] if val[:4].isdigit() else "N/A"


def _genres_list(row) -> list[str]:
    raw = str(row.get("genres", ""))
    return [g.strip() for g in raw.split("|") if g.strip()]


def get_all_movies(
    genre: Optional[str] = None,
    mood: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
) -> list[MovieListItem]:
    df, _, _, _ = get_data()

    mask = [True] * len(df)

    if genre:
        g_lower = genre.lower()
        mask = [
            m and g_lower in str(df.iloc[i]["genres"]).lower()
            for i, m in enumerate(mask)
        ]

    if mood and mood in _EMOTION_KEYS:
        mask = [
            m and _dominant_emotion(df.iloc[i]) == mood
            for i, m in enumerate(mask)
        ]

    if genre or mood:
        filtered = df[pd.Series(mask, index=df.index)]
    else:
        filtered = df

    page = filtered.iloc[offset: offset + limit]

    results = []
    for _, row in page.iterrows():
        dom = _dominant_emotion(row)
        results.append(MovieListItem(
            id=int(row["id"]),
            title=str(row["title"]),
            year=_year_from_row(row),
            genres=_genres_list(row),
            vote_average=float(row.get("vote_average", 0) or 0),
            emoji=_EMOJI_MAP.get(dom, "🎬"),
        ))
    return results


def get_movie_by_id(movie_id: int) -> Optional[MovieDetail]:
    df, _, _, _ = get_data()
    matches = df[df["id"] == movie_id]
    if matches.empty:
        return None
    row = matches.iloc[0]
    return MovieDetail(
        id=int(row["id"]),
        title=str(row["title"]),
        year=_year_from_row(row),
        genres=_genres_list(row),
        overview=str(row.get("overview", "") or ""),
        vote_average=float(row.get("vote_average", 0) or 0),
        release_date=str(row.get("release_date", "") or ""),
        overview_bin=str(row.get("overview_bin", "") or "") or None,
        emotion_vector=_row_to_emotion_vector(row),
    )
