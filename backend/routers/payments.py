from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from database import get_db
from models import Payment, Load, User, PaymentStatus, PaymentMethod
from routers.auth import get_current_user, require_role, UserRole

router = APIRouter()

class InitiatePayment(BaseModel):
    load_id: str
    method:  PaymentMethod
    amount:  float

class ConfirmPayment(BaseModel):
    payment_id:    str
    gateway_txn_id: str

@router.post("/initiate", status_code=201)
async def initiate(
    data: InitiatePayment,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.company)),
):
    load = db.query(Load).filter(Load.id == data.load_id, Load.company_id == current_user.id).first()
    if not load:
        raise HTTPException(404, "Load not found")
    existing = db.query(Payment).filter(Payment.load_id == data.load_id, Payment.status == PaymentStatus.completed).first()
    if existing:
        raise HTTPException(409, "Payment already completed for this load")
    payment = Payment(load_id=data.load_id, user_id=current_user.id, amount=data.amount, method=data.method)
    db.add(payment)
    db.commit()
    db.refresh(payment)
    return {"payment_id": payment.id, "amount": data.amount, "method": data.method, "status": "pending"}

@router.post("/confirm")
async def confirm(
    data: ConfirmPayment,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    payment = db.query(Payment).filter(Payment.id == data.payment_id).first()
    if not payment:
        raise HTTPException(404, "Payment not found")
    payment.status         = PaymentStatus.completed
    payment.gateway_txn_id = data.gateway_txn_id
    payment.paid_at        = datetime.utcnow()
    db.commit()
    return {"status": "completed", "paid_at": payment.paid_at}

@router.get("/history")
async def history(
    page: int = 1, limit: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(Payment).filter(Payment.user_id == current_user.id)
    total = q.count()
    items = q.order_by(Payment.created_at.desc()).offset((page-1)*limit).limit(limit).all()
    return {
        "total": total, "page": page,
        "items": [{"id": p.id, "load_id": p.load_id, "amount": p.amount,
                   "status": p.status, "method": p.method, "paid_at": p.paid_at} for p in items],
    }

@router.get("/stats")
async def stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    payments = db.query(Payment).filter(Payment.user_id == current_user.id).all()
    completed = [p for p in payments if p.status == PaymentStatus.completed]
    pending   = [p for p in payments if p.status == PaymentStatus.pending]
    return {
        "total_amount":   sum(p.amount for p in completed),
        "completed_count": len(completed),
        "pending_count":   len(pending),
        "pending_amount":  sum(p.amount for p in pending),
    }
