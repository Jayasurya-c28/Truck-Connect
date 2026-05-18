from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import Optional
from datetime import datetime, timedelta
from database import get_db
from models import User, Load, Payment, Vehicle, Document, UserRole, LoadStatus, PaymentStatus, DocumentStatus
from routers.auth import get_current_user, require_role

router = APIRouter()
admin_only = require_role(UserRole.admin)

@router.get("/stats")
async def platform_stats(db: Session = Depends(get_db), _=Depends(admin_only)):
    total_users    = db.query(User).count()
    total_drivers  = db.query(User).filter(User.role == UserRole.driver).count()
    total_companies= db.query(User).filter(User.role == UserRole.company).count()
    active_loads   = db.query(Load).filter(Load.status.in_([LoadStatus.assigned, LoadStatus.transit])).count()
    completed_loads= db.query(Load).filter(Load.status == LoadStatus.delivered).count()
    total_revenue  = db.query(func.sum(Payment.amount)).filter(Payment.status == PaymentStatus.completed).scalar() or 0
    new_today      = db.query(User).filter(User.created_at >= datetime.utcnow() - timedelta(days=1)).count()
    pending_docs   = db.query(Document).filter(Document.status == DocumentStatus.pending).count()

    return {
        "total_users": total_users, "total_drivers": total_drivers,
        "total_companies": total_companies, "active_loads": active_loads,
        "completed_loads": completed_loads, "total_revenue": total_revenue,
        "new_users_today": new_today, "pending_docs": pending_docs,
    }

@router.get("/users")
async def list_users(
    role: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    page: int = 1, limit: int = 20,
    db: Session = Depends(get_db), _=Depends(admin_only),
):
    q = db.query(User)
    if role:   q = q.filter(User.role == role)
    if status == "active":    q = q.filter(User.is_active == True)
    if status == "suspended": q = q.filter(User.is_active == False)
    if search:
        like = f"%{search}%"
        q = q.filter((User.full_name.ilike(like)) | (User.email.ilike(like)))
    total = q.count()
    users = q.order_by(desc(User.created_at)).offset((page-1)*limit).limit(limit).all()
    return {
        "total": total, "page": page,
        "items": [{"id": u.id, "full_name": u.full_name, "email": u.email,
                   "role": u.role, "is_active": u.is_active, "is_verified": u.is_verified,
                   "created_at": u.created_at} for u in users],
    }

@router.put("/users/{user_id}/suspend")
async def suspend_user(user_id: str, db: Session = Depends(get_db), _=Depends(admin_only)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user: raise HTTPException(404, "User not found")
    user.is_active = False
    db.commit()
    return {"status": "suspended", "user_id": user_id}

@router.put("/users/{user_id}/activate")
async def activate_user(user_id: str, db: Session = Depends(get_db), _=Depends(admin_only)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user: raise HTTPException(404, "User not found")
    user.is_active = True
    db.commit()
    return {"status": "activated", "user_id": user_id}

@router.get("/documents/pending")
async def pending_documents(db: Session = Depends(get_db), _=Depends(admin_only)):
    docs = db.query(Document).filter(Document.status == DocumentStatus.pending).all()
    return [{"id": d.id, "user_id": d.user_id, "doc_type": d.doc_type,
             "file_url": d.file_url, "created_at": d.created_at} for d in docs]

@router.put("/documents/{doc_id}/verify")
async def verify_document(
    doc_id: str, approved: bool,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_only),
):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc: raise HTTPException(404, "Document not found")
    doc.status      = DocumentStatus.verified if approved else DocumentStatus.rejected
    doc.verified_by = current_user.id
    doc.verified_at = datetime.utcnow()
    db.commit()
    return {"status": doc.status}

@router.get("/analytics/revenue")
async def revenue_analytics(
    days: int = Query(30, ge=1, le=365),
    db: Session = Depends(get_db), _=Depends(admin_only),
):
    since = datetime.utcnow() - timedelta(days=days)
    payments = db.query(Payment).filter(
        Payment.status == PaymentStatus.completed,
        Payment.paid_at >= since,
    ).all()
    total = sum(p.amount for p in payments)
    return {"period_days": days, "total_revenue": total, "transaction_count": len(payments), "avg_per_transaction": round(total / len(payments), 2) if payments else 0}
