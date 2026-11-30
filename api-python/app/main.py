"""
MovieRecAI — FastAPI application entry point.

Three-layer architecture:
  Layer 1 — Data:       PostgreSQL  (app/models, app/core/database.py)
  Layer 2 — Processing: Recommendation engine  (app/engine/recommendation.py)
  Layer 3 — Service:    This FastAPI app  (app/api/routes)

Run in development:
  uvicorn app.main:app --reload --port 8000
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from app.core.limiter import limiter

from app.core.config import settings
from app.api.routes import health, movies, recommendations
from app.api.routes.chat import router as chat_router
from app.api.routes.favourites import router as favourites_router
from app.api.routes.analyze import router as analyze_router

from app.core.database import Base, engine
from app.models.movie import Movie
from app.models.favourite import Favourite

Base.metadata.create_all(bind=engine)

def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description=(
            "Emotion-Aware Movie Recommendation API. "
            "Implements POST /recommend/mood, POST /recommend/favorites, "
            "POST /chat, and GET /movies endpoints."
        ),
        docs_url="/docs" if settings.DEBUG else None,
        redoc_url="/redoc" if settings.DEBUG else None,
    )

    app.state.limiter = limiter
    app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(health.router)
    app.include_router(movies.router, prefix=settings.API_V1_PREFIX)
    app.include_router(recommendations.router, prefix=settings.API_V1_PREFIX)
    app.include_router(chat_router, prefix=settings.API_V1_PREFIX)
    app.include_router(favourites_router, prefix=settings.API_V1_PREFIX)
    app.include_router(analyze_router, prefix=settings.API_V1_PREFIX)

    return app


app = create_app()
