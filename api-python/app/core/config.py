from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List
import json


class Settings(BaseSettings):
    # App
    APP_NAME: str = "MovieRecAI API"
    APP_VERSION: str = "0.1.0"
    DEBUG: bool = True

    # Database
    DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/movierecai"

    # CORS — allow the Vite dev server and common local ports
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
    ]

    # OpenAI — required for chatbot intent parsing
    OPENAI_API_KEY: str = ""

    # TMDB — required for poster images (https://www.themoviedb.org/settings/api)
    TMDB_API_KEY: str = ""

    # API prefix
    API_V1_PREFIX: str = "/api/v1"

    # Recommendation defaults
    DEFAULT_TOP_K: int = 10

    # Minimum emotion cosine similarity a candidate must reach before genre
    # re-ranking — prevents emotionally unrelated films slipping through
    # (genre-leakage fix, report §5). Set to 0.0 to disable.
    MIN_EMOTION_SIMILARITY: float = 0.05

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, v):
        if isinstance(v, str):
            try:
                return json.loads(v)
            except json.JSONDecodeError:
                return [origin.strip() for origin in v.split(",")]
        return v


settings = Settings()
