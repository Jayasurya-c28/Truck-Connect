"""tracking.py – GPS tracking router"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from database import get_db
from models import TrackingPoint, Load, User
from routers.auth import get_current_user, require_role, UserRole

router = APIRouter()

class TrackingIn(BaseModel):
    load_id:  str
    lat:      float
    lng:      float
    speed:    Optional[float] = 0.0
    heading:  Optional[float] = None
    accuracy: Optional[float] = None

@router.post("/")
async def add_point(
    data: TrackingIn,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.driver)),
):
    load = db.query(Load).filter(Load.id == data.load_id, Load.driver_id == current_user.id).first()
    if not load:
        raise HTTPException(404, "Load not found or not assigned to you")
    pt = TrackingPoint(
        load_id=data.load_id, driver_id=current_user.id,
        lat=data.lat, lng=data.lng,
        speed_kmh=data.speed, heading=data.heading, accuracy=data.accuracy,
    )
    db.add(pt)
    db.commit()
    return {"status": "recorded", "timestamp": pt.timestamp}

@router.get("/{load_id}")
async def get_tracking(
    load_id: str,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    pts = (db.query(TrackingPoint)
           .filter(TrackingPoint.load_id == load_id)
           .order_by(TrackingPoint.timestamp.desc())
           .limit(limit).all())
    return [{"lat": p.lat, "lng": p.lng, "speed": p.speed_kmh, "timestamp": p.timestamp} for p in pts]

@router.get("/{load_id}/latest")
async def get_latest(load_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    pt = (db.query(TrackingPoint)
          .filter(TrackingPoint.load_id == load_id)
          .order_by(TrackingPoint.timestamp.desc()).first())
    if not pt:
        raise HTTPException(404, "No tracking data")
    return {"lat": pt.lat, "lng": pt.lng, "speed": pt.speed_kmh, "timestamp": pt.timestamp}
