from sqlalchemy import Column, Integer, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from app.core.database import Base


class Favourite(Base):
    __tablename__ = "favourites"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(String(64), nullable=False, index=True)
    movie_id = Column(Integer, nullable=True)
    title = Column(String(500), nullable=False)
    year = Column(String(10), default="")
    genre = Column(String(200), default="")
    emoji = Column(String(10), default="🎬")
    reason = Column(Text, default="")
    overview = Column(Text, default="")
    rating = Column(Integer, default=3)
    mood = Column(String(50), default="")
    added = Column(String(10), nullable=False)
    poster_path = Column(String(500), nullable=True)
    emotion_vector = Column(JSONB, nullable=True)
