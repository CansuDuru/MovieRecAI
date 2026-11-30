import re
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field
from openai import OpenAI
from app.core.config import settings
from app.core.limiter import limiter

router = APIRouter(prefix="/analyze", tags=["analyze"])

_VALID_EMOTIONS = {"anger", "disgust", "fear", "joy", "sadness", "surprise"}

_ASCII_LETTERS = re.compile(r'[a-z]')
_ASCII_VOWELS  = set('aeiou')
# 5+ consecutive ASCII non-vowel letters (no spaces/digits between)
_CONSONANT_RUN = re.compile(r'(?:[^aeiou\s\d]){5,}')


def _is_gibberish(title: str) -> bool:
    t = title.strip().lower()
    if len(t) < 2:
        return True
    letters = _ASCII_LETTERS.findall(t)
    if not letters:
        return True
    vowel_ratio = sum(1 for c in letters if c in _ASCII_VOWELS) / len(letters)
    if vowel_ratio < 0.20:           # real titles have ≥20% vowels
        return True
    if _CONSONANT_RUN.search(t):     # impossible consonant cluster
        return True
    return False


_SYSTEM = (
    "You are a strict movie title classifier. "
    "Only classify titles you are CERTAIN are real, widely-known films. "
    "When in doubt, return 'unknown'."
)

_PROMPT = (
    'Is "{title}" a real, recognisable movie title?\n'
    "If YES: reply with ONE word — the dominant emotion it evokes — "
    "chosen from: anger, disgust, fear, joy, sadness, surprise.\n"
    "If NO or unsure: reply with exactly one word: unknown"
)


class FilmAnalyzeRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)


class FilmAnalyzeResponse(BaseModel):
    emotion: str


@router.post("/film", response_model=FilmAnalyzeResponse)
@limiter.limit("10/minute")
def analyze_film(request: Request, req: FilmAnalyzeRequest):
    if _is_gibberish(req.title):
        raise HTTPException(status_code=404, detail="movie_not_found")

    if not settings.OPENAI_API_KEY:
        raise HTTPException(status_code=503, detail="OPENAI_API_KEY not configured")

    client = OpenAI(api_key=settings.OPENAI_API_KEY)
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": _SYSTEM},
            {"role": "user", "content": _PROMPT.format(title=req.title)},
        ],
        max_tokens=10,
        temperature=0.0,
    )
    raw = (response.choices[0].message.content or "").strip().lower().strip(".")

    if raw not in _VALID_EMOTIONS:
        raise HTTPException(status_code=404, detail="movie_not_found")

    return FilmAnalyzeResponse(emotion=raw)
