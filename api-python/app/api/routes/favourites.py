from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.schemas.favourite import FavouriteCreate, FavouriteOut, FavouriteUpdate
from app.services import favourite_service

router = APIRouter(prefix="/favourites", tags=["favourites"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def _require_user(x_user_id: str = Header(..., alias="X-User-Id")) -> str:
    if not x_user_id:
        raise HTTPException(status_code=400, detail="X-User-Id header required")
    return x_user_id


@router.get("", response_model=list[FavouriteOut])
def list_favourites(user_id: str = Depends(_require_user), db: Session = Depends(get_db)):
    return favourite_service.get_favourites(db, user_id)


@router.post("", response_model=FavouriteOut, status_code=201)
def add_favourite(
    body: FavouriteCreate,
    user_id: str = Depends(_require_user),
    db: Session = Depends(get_db),
):
    return favourite_service.add_favourite(db, user_id, body)


@router.delete("/{fav_id}", status_code=204)
def remove_favourite(
    fav_id: int,
    user_id: str = Depends(_require_user),
    db: Session = Depends(get_db),
):
    if not favourite_service.remove_favourite(db, user_id, fav_id):
        raise HTTPException(status_code=404, detail="Favourite not found")


@router.patch("/{fav_id}", response_model=FavouriteOut)
def update_rating(
    fav_id: int,
    body: FavouriteUpdate,
    user_id: str = Depends(_require_user),
    db: Session = Depends(get_db),
):
    fav = favourite_service.update_rating(db, user_id, fav_id, body)
    if not fav:
        raise HTTPException(status_code=404, detail="Favourite not found")
    return fav
