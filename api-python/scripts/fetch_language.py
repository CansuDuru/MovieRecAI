"""
One-time script: adds original_language column to movies table and populates
it from the TMDB API using each movie's TMDB ID (stored in the `id` column).

Usage (from api-python/ with venv activated):
    TMDB_API_KEY=your_key python -m scripts.fetch_language

Or set TMDB_API_KEY in .env first, then:
    python -m scripts.fetch_language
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
DATABASE_URL = os.environ.get("DATABASE_URL", "postgresql://cansu@localhost:5432/movierecai")

TMDB_BASE  = "https://api.themoviedb.org/3/movie"
RATE_DELAY = 0.05  # 20 req/s — well under TMDB's 40 req/s limit


def main():
    if not TMDB_API_KEY:
        print("ERROR: TMDB_API_KEY is not set. Add it to .env or pass as env var.")
        sys.exit(1)

    engine = create_engine(DATABASE_URL)

    with engine.begin() as conn:
        conn.execute(text(
            "ALTER TABLE movies ADD COLUMN IF NOT EXISTS original_language VARCHAR(10)"
        ))
    print("Column original_language ensured.")

    with engine.connect() as conn:
        rows = conn.execute(
            text("SELECT id FROM movies WHERE original_language IS NULL ORDER BY id")
        ).fetchall()

    total = len(rows)
    print(f"Fetching original_language for {total} movies...")

    updated = 0
    for i, (tmdb_id,) in enumerate(rows):
        url = f"{TMDB_BASE}/{tmdb_id}?api_key={TMDB_API_KEY}&language=en-US"
        try:
            r = httpx.get(url, timeout=10)
            if r.status_code == 200:
                lang = r.json().get("original_language")
                if lang:
                    with engine.begin() as conn:
                        conn.execute(
                            text("UPDATE movies SET original_language = :lang WHERE id = :id"),
                            {"lang": lang, "id": tmdb_id},
                        )
                    updated += 1
            elif r.status_code == 404:
                pass
            else:
                print(f"  [{tmdb_id}] HTTP {r.status_code}")
        except Exception as exc:
            print(f"  [{tmdb_id}] Error: {exc}")

        if (i + 1) % 100 == 0:
            print(f"  {i + 1}/{total} processed, {updated} languages saved")

        time.sleep(RATE_DELAY)

    print(f"\nDone. {updated}/{total} movies now have original_language.")


if __name__ == "__main__":
    main()
