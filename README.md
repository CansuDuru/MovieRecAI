# MoodReel — Emotion-Aware Movie Recommendation System

Ege University Computer Engineering undergraduate thesis project.  
**Authors:** Mahir Can Yalın, Cansu Duru  
**Supervisor:** Prof. Dr. Hasan Bulut

---

## Requirements

| Tool | Version |
|------|---------|
| Python | 3.11+ |
| Node.js | 18+ |
| npm | 9+ |

No local database required — the app connects to a hosted PostgreSQL instance on AWS RDS.

---

## Configuration

Before running, create `api-python/.env` from the provided template:

```bash
cp api-python/.env.example api-python/.env
```

Then fill in your API keys in `api-python/.env`:

```
OPENAI_API_KEY=your_openai_key_here
TMDB_API_KEY=your_tmdb_key_here
DATABASE_URL=your_postgres_connection_string
```

---

## Running Locally

Open **two terminal windows**.

### Terminal 1 — Backend (FastAPI)

```bash
cd api-python

# First time only
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Every time
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

The API starts at `http://localhost:8000`.

### Terminal 2 — Frontend (React + Vite)

```bash
cd frontend

# First time only
npm install

# Every time
npm run dev
```

The app opens at `http://localhost:5173`.

---

## If you get a permission error on macOS

If `npm run dev` fails with "bad interpreter: Operation not permitted", run:

```bash
xattr -rd com.apple.quarantine /Users/<your-username>/Downloads/MovieRecAI
```

Then delete `frontend/node_modules` and repeat `npm install`.

---

## Project Structure

```
MovieRecAI/
├── api-python/              # FastAPI backend
│   ├── app/
│   │   ├── api/routes/      # Endpoint definitions
│   │   ├── engine/          # Recommendation engine (cosine similarity)
│   │   ├── services/        # Business logic
│   │   ├── models/          # SQLAlchemy ORM models
│   │   ├── schemas/         # Pydantic request/response schemas
│   │   └── core/            # Config, database, rate limiter
│   ├── data/
│   │   └── movies_with_emotion.csv   # 1,791-film dataset with emotion vectors
│   ├── scripts/             # Utility scripts (DB seed, poster/language fetch)
│   └── requirements.txt
└── frontend/                # React 18 + Vite + Tailwind
    └── src/
        ├── components/      # UI components (chat, favourites, mood grid, etc.)
        ├── context/         # React contexts (favourites, language, theme, chat)
        ├── hooks/           # useChat, useToast
        ├── pages/           # HomePage, FavouritesPage, MovieDetailPage
        └── services/        # api.js — axios client for backend calls
```

---

## Key Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Health check |
| `POST` | `/api/v1/chat` | Chatbot — natural language → film recommendations |
| `POST` | `/api/v1/recommend/mood` | Emotion vector → recommendations |
| `POST` | `/api/v1/recommend/favorites` | Favourite titles → recommendations |
| `POST` | `/api/v1/analyze/film` | Film title → dominant emotion (GPT-4o-mini) |
| `GET` | `/api/v1/movies` | Paginated movie list |
| `GET` | `/api/v1/movies/{id}` | Single movie detail |
| `GET/POST/DELETE/PATCH` | `/api/v1/favourites` | User favourites (anonymous, per-device) |

---

## Tech Stack

**Backend:** Python 3.11, FastAPI, SQLAlchemy, PostgreSQL (AWS RDS), scikit-learn, pandas, OpenAI GPT-4o-mini, SlowAPI  
**Frontend:** React 18, Vite, Tailwind CSS, Axios, React Router  
**Emotion model:** `j-hartmann/emotion-english-distilroberta-base` (offline, precomputed)  
**Deployment:** AWS EC2 (eu-north-1), nginx, ZeroSSL/DuckDNS HTTPS
