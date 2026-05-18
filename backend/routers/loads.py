"""
Loads Router – CRUD + AI matching trigger
"""
from fastapi import APIRouter, Depends, HTTPException, Query, BackgroundTasks
from sqlalchemy.orm import Session
from sqlalchemy import desc, or_
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
import sys, os

sys.path.append(os.path.join(os.path.dirname(__file__), ".."))
from database import get_db
from models import Load, Vehicle, User, Notification, LoadStatus, VehicleType
from routers.auth import get_current_user, require_role, UserRole

router = APIRouter()

# ─── Schemas ─────────────────────────────────────────────────────────────────
class CreateLoadRequest(BaseModel):
    from_city:     str
    from_pin:      Optional[str] = None
    from_lat:      Optional[float] = None
    from_lng:      Optional[float] = None
    to_city:       str
    to_pin:        Optional[str] = None
    to_lat:        Optional[float] = None
    to_lng:        Optional[float] = None
    weight_tons:   float
    material_type: str
    vehicle_type:  Optional[VehicleType] = None
    payment_amount: float
    deadline:      datetime
    notes:         Optional[str] = None

class UpdateLoadRequest(BaseModel):
    status:        Optional[LoadStatus] = None
    driver_id:     Optional[str] = None
    notes:         Optional[str] = None
    payment_amount: Optional[float] = None
    deadline:      Optional[datetime] = None


# ─── Helper: send notification in background ─────────────────────────────────
def _notify(db: Session, user_id: str, title: str, body: str, ntype: str, data: dict = None):
    notif = Notification(user_id=user_id, title=title, body=body, type=ntype, data=data or {})
    db.add(notif)
    db.commit()


# ─── Endpoints ───────────────────────────────────────────────────────────────
@router.post("/", status_code=201)
async def create_load(
    data: CreateLoadRequest,
    bg: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.company, UserRole.admin)),
):
    load = Load(
        company_id     = current_user.id,
        from_city      = data.from_city,
        from_pin       = data.from_pin,
        from_lat       = data.from_lat,
        from_lng       = data.from_lng,
        to_city        = data.to_city,
        to_pin         = data.to_pin,
        to_lat         = data.to_lat,
        to_lng         = data.to_lng,
        weight_tons    = data.weight_tons,
        material_type  = data.material_type,
        vehicle_type   = data.vehicle_type,
        payment_amount = data.payment_amount,
        deadline       = data.deadline,
        notes          = data.notes,
        status         = LoadStatus.pending,
    )
    db.add(load)
    db.commit()
    db.refresh(load)
    bg.add_task(_notify, db, current_user.id, "Load Posted", f"Load {load.id[:8]} is now live.", "load_created", {"load_id": load.id})
    return {"id": load.id, "status": "pending", "message": "Load posted – AI matching started."}


@router.get("/")
async def list_loads(
    status: Optional[str] = Query(None),
    from_city: Optional[str] = Query(None),
    to_city: Optional[str] = Query(None),
    vehicle_type: Optional[str] = Query(None),
    min_payment: Optional[float] = Query(None),
    max_payment: Optional[float] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(Load)

    if current_user.role == UserRole.company:
        q = q.filter(Load.company_id == current_user.id)
    elif current_user.role == UserRole.driver:
        q = q.filter(or_(Load.driver_id == current_user.id, Load.status == LoadStatus.pending))

    if status:
        q = q.filter(Load.status == status)
    if from_city:
        q = q.filter(Load.from_city.ilike(f"%{from_city}%"))
    if to_city:
        q = q.filter(Load.to_city.ilike(f"%{to_city}%"))
    if vehicle_type:
        q = q.filter(Load.vehicle_type == vehicle_type)
    if min_payment is not None:
        q = q.filter(Load.payment_amount >= min_payment)
    if max_payment is not None:
        q = q.filter(Load.payment_amount <= max_payment)

    total = q.count()
    loads = q.order_by(desc(Load.created_at)).offset((page - 1) * limit).limit(limit).all()

    return {
        "total": total, "page": page, "limit": limit,
        "pages": (total + limit - 1) // limit,
        "items": [_load_dict(l) for l in loads],
    }


@router.get("/{load_id}")
async def get_load(load_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    load = db.query(Load).filter(Load.id == load_id).first()
    if not load:
        raise HTTPException(404, "Load not found")
    return _load_dict(load)


@router.put("/{load_id}")
async def update_load(
    load_id: str, data: UpdateLoadRequest, bg: BackgroundTasks,
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user),
):
    load = db.query(Load).filter(Load.id == load_id).first()
    if not load:
        raise HTTPException(404, "Load not found")
    if current_user.role == UserRole.company and load.company_id != current_user.id:
        raise HTTPException(403, "You don't own this load")

    if data.status:
        load.status = data.status
        if data.status == LoadStatus.delivered:
            load.delivered_at = datetime.utcnow()
            bg.add_task(_notify, db, load.company_id, "Delivered ✅", f"Load {load.id[:8]} delivered!", "delivered", {"load_id": load.id})
            if load.driver_id:
                bg.add_task(_notify, db, load.driver_id, "Delivery Complete", "Payment processing.", "delivered", {"load_id": load.id})
    if data.driver_id:
        load.driver_id = data.driver_id
        load.status = LoadStatus.assigned
        bg.add_task(_notify, db, data.driver_id, "New Load Assigned 🚛", f"You've been assigned load {load.id[:8]}.", "assigned", {"load_id": load.id})
    if data.notes is not None:
        load.notes = data.notes
    if data.payment_amount is not None:
        load.payment_amount = data.payment_amount
    if data.deadline is not None:
        load.deadline = data.deadline

    db.commit()
    db.refresh(load)
    return _load_dict(load)


@router.delete("/{load_id}", status_code=204)
async def delete_load(
    load_id: str, db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.company, UserRole.admin)),
):
    load = db.query(Load).filter(Load.id == load_id).first()
    if not load:
        raise HTTPException(404, "Load not found")
    if current_user.role == UserRole.company and load.company_id != current_user.id:
        raise HTTPException(403, "You don't own this load")
    if load.status == LoadStatus.transit:
        raise HTTPException(400, "Cannot delete a load that is in transit")
    db.delete(load)
    db.commit()


@router.post("/{load_id}/ai-match")
async def ai_match_load(
    load_id: str, db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.company, UserRole.admin)),
):
    """Trigger AI matching for a load and return top driver recommendations."""
    load = db.query(Load).filter(Load.id == load_id).first()
    if not load:
        raise HTTPException(404, "Load not found")

    vehicles = db.query(Vehicle).filter(Vehicle.is_available == True).all()
    if not vehicles:
        return {"matches": [], "message": "No available drivers at this time"}

    import sys
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "ml_models"))
    from ai_engine import matching_engine, LoadFeatures, VehicleFeatures

    load_feat = LoadFeatures(
        load_id=load.id,
        from_lat=load.from_lat or 19.076, from_lng=load.from_lng or 72.877,
        to_lat=load.to_lat or 28.613,     to_lng=load.to_lng or 77.209,
        weight_tons=load.weight_tons, vehicle_type=load.vehicle_type or "Heavy Truck",
        material_type=load.material_type, payment=load.payment_amount, deadline_hours=48,
    )

    vehicle_feats = []
    for v in vehicles:
        driver = db.query(User).filter(User.id == v.driver_id).first()
        ratings = [r.score for r in (driver.ratings_received if driver else [])]
        avg_rating = sum(ratings) / len(ratings) if ratings else 4.0
        vehicle_feats.append(VehicleFeatures(
            driver_id=v.driver_id, lat=v.current_lat or 19.0, lng=v.current_lng or 72.8,
            capacity_tons=v.capacity_tons, vehicle_type=v.vehicle_type.value,
            driver_rating=avg_rating, completion_rate=95.0,
            fuel_efficiency=v.fuel_efficiency or 12.0, total_loads=100, is_available=True,
        ))

    results = matching_engine.rank_drivers(load_feat, vehicle_feats, top_k=5)
    return {
        "load_id": load_id,
        "matches": [{"driver_id": r.driver_id, "score": r.match_score, "distance_km": r.distance_km,
                     "estimated_hours": r.estimated_hours, "fuel_cost": r.fuel_cost,
                     "recommendation": r.recommendation} for r in results],
    }


def _load_dict(load: Load) -> dict:
    return {
        "id": load.id, "from_city": load.from_city, "to_city": load.to_city,
        "weight_tons": load.weight_tons, "material_type": load.material_type,
        "status": load.status, "payment_amount": load.payment_amount,
        "deadline": load.deadline.isoformat() if load.deadline else None,
        "driver_id": load.driver_id, "company_id": load.company_id,
        "ai_match_score": load.ai_match_score, "distance_km": load.distance_km,
        "estimated_hours": load.estimated_hours,
        "created_at": load.created_at.isoformat() if load.created_at else None,
    }
