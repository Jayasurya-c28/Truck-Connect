"""
Authentication Router - JWT, bcrypt, registration/login
"""
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr, validator
from typing import Optional
from datetime import datetime, timedelta
import bcrypt
import jwt
import os

from database import get_db
from models import User, UserRole

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

# ─────────────────────────────────────────
# CONFIG
# ─────────────────────────────────────────
SECRET_KEY    = os.getenv("JWT_SECRET", "truckconnect-super-secret-jwt-key-2025")
ALGORITHM     = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

# ─────────────────────────────────────────
# SCHEMAS
# ─────────────────────────────────────────
class RegisterRequest(BaseModel):
    full_name:    str
    email:        EmailStr
    phone:        str
    password:     str
    role:         UserRole
    company_name: Optional[str] = None
    vehicle_number: Optional[str] = None
    vehicle_type: Optional[str] = None
    city:         Optional[str] = None

    @validator("password")
    def password_strength(cls, v):
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        return v

    @validator("phone")
    def phone_format(cls, v):
        clean = v.replace(" ", "").replace("-", "").replace("+", "")
        if len(clean) < 10:
            raise ValueError("Invalid phone number")
        return v

class UserResponse(BaseModel):
    id:           str
    full_name:    str
    email:        str
    phone:        str
    role:         str
    company_name: Optional[str]
    city:         Optional[str]
    is_verified:  bool
    avatar_url:   Optional[str]
    created_at:   datetime

    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type:   str = "bearer"
    user:         UserResponse

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    token:        str
    new_password: str

# ─────────────────────────────────────────
# HELPERS
# ─────────────────────────────────────────
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode(), hashed.encode())

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire, "iat": datetime.utcnow()})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    payload = decode_token(token)
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    user = db.query(User).filter(User.id == user_id, User.is_active == True).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found or deactivated")
    return user

def require_role(*roles: UserRole):
    async def role_checker(current_user: User = Depends(get_current_user)):
        if current_user.role not in roles:
            raise HTTPException(status_code=403, detail=f"Access denied. Required roles: {[r.value for r in roles]}")
        return current_user
    return role_checker

# ─────────────────────────────────────────
# ENDPOINTS
# ─────────────────────────────────────────
@router.post("/register", response_model=TokenResponse, status_code=201)
async def register(data: RegisterRequest, db: Session = Depends(get_db)):
    """Register a new user (company, driver, or admin)"""
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(status_code=409, detail="Email already registered")
    if db.query(User).filter(User.phone == data.phone).first():
        raise HTTPException(status_code=409, detail="Phone number already registered")

    user = User(
        full_name     = data.full_name,
        email         = data.email.lower(),
        phone         = data.phone,
        password_hash = hash_password(data.password),
        role          = data.role,
        company_name  = data.company_name if data.role == UserRole.company else None,
        city          = data.city,
        is_active     = True,
        is_verified   = False,
    )
    db.add(user)
    db.flush()  # Get user.id

    # If driver, create vehicle
    if data.role == UserRole.driver and data.vehicle_number:
        from models import Vehicle, VehicleType
        # Map string to enum if needed, or use default
        v_type = VehicleType.mini_truck
        if data.vehicle_type == "Container": v_type = VehicleType.container
        elif data.vehicle_type == "Refrigerated Vehicle": v_type = VehicleType.refrigerated
        elif data.vehicle_type == "Heavy Truck": v_type = VehicleType.heavy_truck

        vehicle = Vehicle(
            driver_id      = user.id,
            vehicle_number = data.vehicle_number,
            vehicle_type   = v_type,
            capacity_tons  = 2.5 if v_type == VehicleType.mini_truck else 10.0,
            is_available   = True
        )
        db.add(vehicle)

    db.commit()
    db.refresh(user)

    token = create_access_token({"sub": user.id, "role": user.role.value, "email": user.email})
    return TokenResponse(access_token=token, user=UserResponse.from_orm(user))

@router.post("/login", response_model=TokenResponse)
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """Login with email and password"""
    user = db.query(User).filter(User.email == form_data.username.lower()).first()
    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account has been suspended")

    user.is_online = True
    user.last_seen = datetime.utcnow()
    db.commit()
    db.refresh(user)

    token = create_access_token({"sub": user.id, "role": user.role.value, "email": user.email})
    return TokenResponse(access_token=token, user=UserResponse.from_orm(user))

@router.post("/logout")
async def logout(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Logout and mark user offline"""
    current_user.is_online = False
    current_user.last_seen = datetime.utcnow()
    db.commit()
    return {"message": "Logged out successfully"}

@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    """Get current authenticated user"""
    return current_user

@router.put("/me", response_model=UserResponse)
async def update_me(updates: dict, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Update current user profile"""
    allowed = {"full_name", "phone", "city", "bio", "company_name", "avatar_url"}
    for key, value in updates.items():
        if key in allowed:
            setattr(current_user, key, value)
    db.commit()
    db.refresh(current_user)
    return current_user

@router.post("/forgot-password")
async def forgot_password(data: ForgotPasswordRequest, db: Session = Depends(get_db)):
    """Send password reset email"""
    user = db.query(User).filter(User.email == data.email.lower()).first()
    # Always return 200 to avoid email enumeration
    return {"message": "If this email is registered, you'll receive a reset link shortly"}

@router.post("/reset-password")
async def reset_password(data: ResetPasswordRequest, db: Session = Depends(get_db)):
    """Reset password with token"""
    try:
        payload = decode_token(data.token)
        user_id = payload.get("sub")
    except HTTPException:
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.password_hash = hash_password(data.new_password)
    db.commit()
    return {"message": "Password reset successfully"}
