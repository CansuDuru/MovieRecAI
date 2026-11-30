"""
Loads the movie dataset at first access and caches it in memory.

Priority: PostgreSQL (via SQLAlchemy engine) → CSV fallback.
After loading, normalises genre strings to pipe-separated format so the
recommendation engine's split("|") logic works correctly.
"""
import pandas as pd
from pathlib import Path
from app.engine.recommendation import build_hybrid_features

_DATA_PATH = Path(__file__).parent.parent.parent / "data" / "movies_with_emotion.csv"

_df = None
_features = None
_emotion_cols = None
_genre_cols = None
_data_source = None


def _normalize_genres(genres) -> str:
    """Convert any genre format to pipe-separated string."""
    if isinstance(genres, list):
        return "|".join(g.strip() for g in genres if g.strip())
    return "|".join(g.strip() for g in str(genres).split(",") if g.strip())


def _load_from_postgresql() -> pd.DataFrame:
    from app.core.database import engine as db_engine
    from sqlalchemy import text

    with db_engine.connect() as conn:
        conn.execute(text("SELECT 1"))  # verify connectivity
        df = pd.read_sql("SELECT * FROM movies", conn)

    # Rename ORM column names → engine's emotion_ prefix convention
    rename_map = {
        col: f"emotion_{col}"
        for col in ["anger", "disgust", "fear", "joy", "neutral", "sadness", "surprise"]
    }
    df = df.rename(columns=rename_map)
    return df


def _load_from_csv() -> pd.DataFrame:
    return pd.read_csv(_DATA_PATH)


def get_data():
    global _df, _features, _emotion_cols, _genre_cols, _data_source
    if _df is None:
        try:
            df = _load_from_postgresql()
            _data_source = "postgresql"
        except Exception:
            df = _load_from_csv()
            _data_source = "csv"

        df["genres"] = df["genres"].apply(_normalize_genres)
        _features, _emotion_cols, _genre_cols = build_hybrid_features(df)
        _df = df

    return _df, _features, _emotion_cols, _genre_cols


def get_data_source() -> str:
    """Returns 'postgresql' or 'csv' — which backend is in use."""
    if _data_source is None:
        get_data()
    return _data_source
