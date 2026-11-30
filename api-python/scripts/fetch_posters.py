"""
One-time script: adds poster_path column to movies table and populates it
from the TMDB API using each movie's TMDB ID (stored in the `id` column).

Usage (from api-python/ with venv activated):
    TMDB_API_KEY=your_key python -m scripts.fetch_posters

Or set TMDB_API_KEY in .env first, then:
    python -m scripts.fetch_posters
"""
import os
import sys
import time
import httpx
from pathlib import Path
from sqlalchemy import create_engine, text
from dotenv import load_dotenv

load_dotenv(Path(__file__).parent.parent / ".env")

TMDB_API_KEY = os.environ.get("TMDB_API_KEY", "").strip()
DATABASE_URL  = os.environ.get("DATABASE_URL", "postgresql://cansu@localhost:5432/movierecai")

TMDB_BASE  = "https://api.themoviedb.org/3/movie"
RATE_DELAY = 0.05  # 20 req/s — well under TMDB's 40 req/s limit


def main():
    if not TMDB_API_KEY:
        print("ERROR: TMDB_API_KEY is not set. Add it to .env or pass as env var.")
        sys.exit(1)

    engine = create_engine(DATABASE_URL)

    # Add column if it doesn't exist yet
    with engine.begin() as conn:
        conn.execute(text(
            "ALTER TABLE movies ADD COLUMN IF NOT EXISTS poster_path VARCHAR(500)"
        ))
    print("Column poster_path ensured.")

    # Fetch all movie IDs that still need a poster
    with engine.connect() as conn:
        rows = conn.execute(
            text("SELECT id FROM movies WHERE poster_path IS NULL ORDER BY id")
        ).fetchall()

    total = len(rows)
    print(f"Fetching posters for {total} movies...")

    updated = 0
    for i, (tmdb_id,) in enumerate(rows):
        url = f"{TMDB_BASE}/{tmdb_id}?api_key={TMDB_API_KEY}&language=en-US"
        try:
            r = httpx.get(url, timeout=10)
            if r.status_code == 200:
                poster = r.json().get("poster_path")
                if poster:
                    with engine.begin() as conn:
                        conn.execute(
                            text("UPDATE movies SET poster_path = :p WHERE id = :id"),
                            {"p": poster, "id": tmdb_id},
                        )
                    updated += 1
            elif r.status_code == 404:
                pass  # movie removed from TMDB — leave poster_path NULL
            else:
                print(f"  [{tmdb_id}] HTTP {r.status_code}")
        except Exception as exc:
            print(f"  [{tmdb_id}] Error: {exc}")

        if (i + 1) % 100 == 0:
            print(f"  {i + 1}/{total} processed, {updated} posters saved")

        time.sleep(RATE_DELAY)

    print(f"\nDone. {updated}/{total} movies now have a poster_path.")


if __name__ == "__main__":
    main()
