from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from database import get_db
from models import Message, User
from routers.auth import get_current_user

router = APIRouter()

class SendMessage(BaseModel):
    conversation_id: str
    content:         str
    file_url:        Optional[str] = None

@router.post("/", status_code=201)
async def send_message(
    data: SendMessage,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    msg = Message(conversation_id=data.conversation_id, sender_id=current_user.id, content=data.content, file_url=data.file_url)
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return {"id": msg.id, "conversation_id": msg.conversation_id, "content": msg.content, "created_at": msg.created_at}

@router.get("/{conversation_id}")
async def get_messages(
    conversation_id: str,
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(Message).filter(Message.conversation_id == conversation_id)
    total = q.count()
    msgs  = q.order_by(Message.created_at.desc()).offset((page-1)*limit).limit(limit).all()
    return {
        "total": total, "page": page,
        "items": [{"id": m.id, "sender_id": m.sender_id, "content": m.content,
                   "is_read": m.is_read, "file_url": m.file_url, "created_at": m.created_at} for m in reversed(msgs)],
    }

@router.put("/{conversation_id}/read")
async def mark_read(conversation_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db.query(Message).filter(
        Message.conversation_id == conversation_id,
        Message.sender_id != current_user.id,
        Message.is_read == False,
    ).update({"is_read": True})
    db.commit()
    return {"status": "marked_read"}

@router.get("/conversations/list")
async def list_conversations(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    from sqlalchemy import text
    result = db.execute(text(
        "SELECT DISTINCT conversation_id FROM messages WHERE sender_id = :uid ORDER BY 1 DESC LIMIT 30"
    ), {"uid": current_user.id})
    convos = [row[0] for row in result]
    return {"conversations": convos}
