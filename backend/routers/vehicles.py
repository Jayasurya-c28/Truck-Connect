from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from database import get_db
from models import Vehicle, User, VehicleType
from routers.auth import get_current_user, require_role, UserRole

router = APIRouter()

class VehicleCreate(BaseModel):
    vehicle_number: str
    vehicle_type:   VehicleType
    capacity_tons:  float
    make:           Optional[str] = None
    model:          Optional[str] = None
    year:           Optional[int] = None
    fuel_type:      Optional[str] = "diesel"
    fuel_efficiency: Optional[float] = 12.0

class LocationUpdate(BaseModel):
    lat:   float
    lng:   float
    speed: Optional[float] = 0.0

@router.post("/", status_code=201)
async def register_vehicle(
    data: VehicleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.driver, UserRole.admin)),
):
    if db.query(Vehicle).filter(Vehicle.vehicle_number == data.vehicle_number).first():
        raise HTTPException(409, "Vehicle number already registered")
    existing = db.query(Vehicle).filter(Vehicle.driver_id == current_user.id).first()
    if existing:
        raise HTTPException(409, "Driver already has a vehicle registered")
    vehicle = Vehicle(**data.dict(), driver_id=current_user.id)
    db.add(vehicle)
    db.commit()
    db.refresh(vehicle)
    return vehicle

@router.get("/me")
async def get_my_vehicle(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.driver)),
):
    v = db.query(Vehicle).filter(Vehicle.driver_id == current_user.id).first()
    if not v:
        raise HTTPException(404, "No vehicle registered")
    return v

@router.get("/available")
async def get_available_vehicles(
    vehicle_type: Optional[str] = Query(None),
    min_capacity: Optional[float] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(Vehicle).filter(Vehicle.is_available == True)
    if vehicle_type:
        q = q.filter(Vehicle.vehicle_type == vehicle_type)
    if min_capacity:
        q = q.filter(Vehicle.capacity_tons >= min_capacity)
    return q.all()

@router.put("/location")
async def update_location(
    data: LocationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.driver)),
):
    v = db.query(Vehicle).filter(Vehicle.driver_id == current_user.id).first()
    if not v:
        raise HTTPException(404, "No vehicle found")
    v.current_lat = data.lat
    v.current_lng = data.lng
    v.updated_at  = datetime.utcnow()
    db.commit()
    return {"status": "updated", "lat": data.lat, "lng": data.lng}

@router.put("/availability")
async def toggle_availability(
    available: bool,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.driver)),
):
    v = db.query(Vehicle).filter(Vehicle.driver_id == current_user.id).first()
    if not v:
        raise HTTPException(404, "No vehicle found")
    v.is_available = available
    db.commit()
    return {"is_available": available}

@router.get("/{vehicle_id}")
async def get_vehicle(vehicle_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    v = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
    if not v:
        raise HTTPException(404, "Vehicle not found")
    return v
