"""
SQLAlchemy ORM model for the movies table.

Flat schema as per report Section 4.2 — one table, no separate emotions table.
Emotion columns store pre-computed DistilRoBERTa scores (offline pipeline).
"""
from sqlalchemy import Column, Date, Float, Integer, String, Text
from sqlalchemy.dialects.postgresql import ARRAY

from app.core.database import Base


class Movie(Base):
    __tablename__ = "movies"

    id = Column(Integer, primary_key=True, index=True, autoincrement=False)
    title = Column(String(500), nullable=False, index=True)
    year = Column(String(10))
    genres = Column(ARRAY(String), nullable=False, default=list)
    overview = Column(Text)
    vote_average = Column(Float, default=0.0)
    release_date = Column(Date, nullable=True)
    overview_bin = Column(String(50), nullable=True)
    overview_word_count = Column(Integer, nullable=True)

    original_language = Column(String(10), nullable=True)

    # Precomputed emotion vectors — populated offline by DistilRoBERTa pipeline
    anger = Column(Float, default=0.0)
    disgust = Column(Float, default=0.0)
    fear = Column(Float, default=0.0)
    joy = Column(Float, default=0.0)
    neutral = Column(Float, default=0.0)
    sadness = Column(Float, default=0.0)
    surprise = Column(Float, default=0.0)
