from sqlalchemy.orm import Session
from app.models.favourite import Favourite
from app.schemas.favourite import FavouriteCreate, FavouriteUpdate


def get_favourites(db: Session, user_id: str) -> list[Favourite]:
    return db.query(Favourite).filter(Favourite.user_id == user_id).all()


def add_favourite(db: Session, user_id: str, data: FavouriteCreate) -> Favourite:
    fav = Favourite(user_id=user_id, **data.model_dump())
    db.add(fav)
    db.commit()
    db.refresh(fav)
    return fav


def remove_favourite(db: Session, user_id: str, fav_id: int) -> bool:
    fav = db.query(Favourite).filter(
        Favourite.id == fav_id, Favourite.user_id == user_id
    ).first()
    if not fav:
        return False
    db.delete(fav)
    db.commit()
    return True


def update_rating(db: Session, user_id: str, fav_id: int, data: FavouriteUpdate) -> Favourite | None:
    fav = db.query(Favourite).filter(
        Favourite.id == fav_id, Favourite.user_id == user_id
    ).first()
    if not fav:
        return None
    fav.rating = data.rating
    db.commit()
    db.refresh(fav)
    return fav
