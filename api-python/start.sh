#!/usr/bin/env bash
# MovieRecAI — FastAPI backend startup script
# Usage: bash start.sh

set -e
cd "$(dirname "$0")"

source .venv/bin/activate
uvicorn app.main:app --reload --port 8000
