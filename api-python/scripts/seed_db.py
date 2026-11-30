"""
Seed script — creates the movies table and populates it from the CSV dataset.

Usage (from api-python/ directory with venv active):
    python scripts/seed_db.py

The script is idempotent: if movies already exist it skips insertion.
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import pandas as pd
from pathlib import Path
from sqlalchemy import text

from app.core.database import Base, SessionLocal, engine
from app.models.movie import Movie  # noqa: F401 — registers model with Base

DATA_PATH = Path(__file__).parent.parent / "data" / "movies_with_emotion.csv"


def create_tables():
    Base.metadata.create_all(bind=engine)
    print("Tables created (or already exist).")


def seed():
    create_tables()

    db = SessionLocal()
    try:
        count = db.execute(text("SELECT COUNT(*) FROM movies")).scalar()
        if count >= 1000:
            print(f"DB already has {count} movies — skipping seed.")
            return
        if count > 0:
            print(f"Partial data found ({count} rows) — clearing and re-seeding.")
            db.execute(text("DELETE FROM movies"))
            db.commit()

        df = pd.read_csv(DATA_PATH)
        before = len(df)
        df = df.drop_duplicates(subset="id", keep="first")
        print(f"Loading {len(df)} movies from CSV (dropped {before - len(df)} duplicates)...")

        movies = []
        for _, row in df.iterrows():
            genres_list = [g.strip() for g in str(row["genres"]).split(",") if g.strip()]

            release_date = None
            try:
                parsed = pd.to_datetime(str(row["release_date"]), errors="coerce")
                if pd.notna(parsed):
                    release_date = parsed.date()
            except Exception:
                pass

            year = str(release_date.year) if release_date else ""

            movies.append(Movie(
                id=int(row["id"]),
                title=str(row["title"]),
                year=year,
                genres=genres_list,
                overview=str(row["overview"]) if pd.notna(row["overview"]) else "",
                vote_average=float(row["vote_average"]) if pd.notna(row["vote_average"]) else 0.0,
                release_date=release_date,
                overview_bin=str(row["overview_bin"]) if pd.notna(row.get("overview_bin", None)) else None,
                overview_word_count=int(row["overview_word_count"]) if pd.notna(row.get("overview_word_count", None)) else None,
                anger=float(row["emotion_anger"]),
                disgust=float(row["emotion_disgust"]),
                fear=float(row["emotion_fear"]),
                joy=float(row["emotion_joy"]),
                neutral=float(row["emotion_neutral"]),
                sadness=float(row["emotion_sadness"]),
                surprise=float(row["emotion_surprise"]),
            ))

        # Bulk insert in batches
        batch_size = 200
        for i in range(0, len(movies), batch_size):
            db.bulk_save_objects(movies[i:i + batch_size])
            db.commit()
            print(f"  Inserted {min(i + batch_size, len(movies))}/{len(movies)}")

        print(f"Done. {len(movies)} movies inserted.")
    except Exception as e:
        db.rollback()
        print(f"Error: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
