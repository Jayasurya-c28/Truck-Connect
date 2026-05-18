"""
TruckConnect Backend - FastAPI Application
"""
from fastapi import FastAPI, Depends, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
import uvicorn
import asyncio
import json
from typing import List, Dict
from datetime import datetime

from database import engine, Base
from routers import auth, loads, vehicles, tracking, payments, notifications, ratings, admin, chat
from middleware.rate_limit import RateLimitMiddleware
from middleware.auth import get_current_user

# Create all DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="TruckConnect API",
    description="AI-Powered Smart Logistics & Transportation Management Platform",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ─────────────────────────────────────────
# MIDDLEWARE
# ─────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://truckconnect.io"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(RateLimitMiddleware, max_requests=100, window_seconds=60)

# ─────────────────────────────────────────
# ROUTERS
# ─────────────────────────────────────────
app.include_router(auth.router,          prefix="/api/auth",          tags=["Authentication"])
app.include_router(loads.router,         prefix="/api/loads",         tags=["Loads"])
app.include_router(vehicles.router,      prefix="/api/vehicles",      tags=["Vehicles"])
app.include_router(tracking.router,      prefix="/api/tracking",      tags=["GPS Tracking"])
app.include_router(payments.router,      prefix="/api/payments",      tags=["Payments"])
app.include_router(notifications.router, prefix="/api/notifications", tags=["Notifications"])
app.include_router(ratings.router,       prefix="/api/ratings",       tags=["Ratings"])
app.include_router(admin.router,         prefix="/api/admin",         tags=["Admin"])
app.include_router(chat.router,          prefix="/api/chat",          tags=["Chat"])

# ─────────────────────────────────────────
# WEBSOCKET CONNECTION MANAGER
# ─────────────────────────────────────────
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, room: str):
        await websocket.accept()
        if room not in self.active_connections:
            self.active_connections[room] = []
        self.active_connections[room].append(websocket)

    def disconnect(self, websocket: WebSocket, room: str):
        if room in self.active_connections:
            self.active_connections[room].remove(websocket)

    async def broadcast(self, message: dict, room: str):
        if room in self.active_connections:
            for connection in self.active_connections[room]:
                try:
                    await connection.send_json(message)
                except Exception:
                    pass

    async def send_personal(self, message: dict, websocket: WebSocket):
        await websocket.send_json(message)

manager = ConnectionManager()

# ─────────────────────────────────────────
# WEBSOCKET ENDPOINTS
# ─────────────────────────────────────────
@app.websocket("/ws/tracking/{load_id}")
async def tracking_websocket(websocket: WebSocket, load_id: str):
    """Real-time GPS tracking WebSocket"""
    await manager.connect(websocket, f"tracking_{load_id}")
    try:
        while True:
            data = await websocket.receive_json()
            if data.get("type") == "location_update":
                await manager.broadcast({
                    "type": "location_update",
                    "load_id": load_id,
                    "lat": data["lat"],
                    "lng": data["lng"],
                    "speed": data.get("speed", 0),
                    "timestamp": datetime.utcnow().isoformat(),
                }, f"tracking_{load_id}")
    except WebSocketDisconnect:
        manager.disconnect(websocket, f"tracking_{load_id}")

@app.websocket("/ws/chat/{conversation_id}")
async def chat_websocket(websocket: WebSocket, conversation_id: str):
    """Real-time chat WebSocket"""
    await manager.connect(websocket, f"chat_{conversation_id}")
    try:
        while True:
            data = await websocket.receive_json()
            await manager.broadcast({
                "type": "message",
                "conversation_id": conversation_id,
                "sender_id": data.get("sender_id"),
                "content": data.get("content"),
                "timestamp": datetime.utcnow().isoformat(),
            }, f"chat_{conversation_id}")
    except WebSocketDisconnect:
        manager.disconnect(websocket, f"chat_{conversation_id}")

@app.websocket("/ws/notifications/{user_id}")
async def notifications_websocket(websocket: WebSocket, user_id: str):
    """Real-time notifications WebSocket"""
    await manager.connect(websocket, f"notif_{user_id}")
    try:
        while True:
            await asyncio.sleep(30)  # Keep alive ping
            await websocket.send_json({"type": "ping"})
    except WebSocketDisconnect:
        manager.disconnect(websocket, f"notif_{user_id}")

# ─────────────────────────────────────────
# HEALTH CHECK
# ─────────────────────────────────────────
@app.get("/", tags=["Health"])
async def root():
    return {"status": "operational", "app": "TruckConnect API", "version": "2.0.0"}

@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True, workers=4)
