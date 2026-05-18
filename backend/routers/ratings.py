from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel, validator
from typing import Optional
from database import get_db
from models import Rating, Load, User, LoadStatus
from routers.auth import get_current_user

router = APIRouter()

class RatingCreate(BaseModel):
    load_id: str
    score:   float
    review:  Optional[str] = None

    @validator("score")
    def valid_score(cls, v):
        if not 1.0 <= v <= 5.0:
            raise ValueError("Score must be between 1 and 5")
        return round(v, 1)

@router.post("/", status_code=201)
async def create_rating(
    data: RatingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    load = db.query(Load).filter(Load.id == data.load_id).first()
    if not load:
        raise HTTPException(404, "Load not found")
    if load.status != LoadStatus.delivered:
        raise HTTPException(400, "Can only rate after delivery is complete")

    # Determine who is rating whom
    if current_user.id == load.company_id:
        ratee_id = load.driver_id
    elif current_user.id == load.driver_id:
        ratee_id = load.company_id
    else:
        raise HTTPException(403, "Not authorised to rate this load")

    if not ratee_id:
        raise HTTPException(400, "No counterparty to rate")

    existing = db.query(Rating).filter(Rating.load_id == data.load_id, Rating.rater_id == current_user.id).first()
    if existing:
        raise HTTPException(409, "You have already rated this load")

    rating = Rating(load_id=data.load_id, rater_id=current_user.id, ratee_id=ratee_id, score=data.score, review=data.review)
    db.add(rating)
    db.commit()
    db.refresh(rating)
    return {"id": rating.id, "score": rating.score, "message": "Rating submitted"}

@router.get("/driver/{driver_id}")
async def driver_ratings(driver_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    ratings = db.query(Rating).filter(Rating.ratee_id == driver_id).all()
    if not ratings:
        return {"driver_id": driver_id, "avg_score": None, "total": 0, "reviews": []}
    avg = sum(r.score for r in ratings) / len(ratings)
    return {
        "driver_id": driver_id,
        "avg_score": round(avg, 2),
        "total": len(ratings),
        "reviews": [{"score": r.score, "review": r.review, "created_at": r.created_at} for r in ratings[-10:]],
    }
