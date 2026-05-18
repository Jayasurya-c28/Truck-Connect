"""
TruckConnect - SQLAlchemy Database Models
Complete schema with relationships and indexing
"""
from sqlalchemy import (
    Column, String, Integer, Float, Boolean, DateTime, Text,
    ForeignKey, Enum, Index, JSON, ARRAY
)
from sqlalchemy.orm import relationship, backref
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.sql import func
import enum
import uuid

from database import Base

def generate_uuid():
    return str(uuid.uuid4())

# ─────────────────────────────────────────
# ENUMS
# ─────────────────────────────────────────
class UserRole(str, enum.Enum):
    admin   = "admin"
    company = "company"
    driver  = "driver"

class LoadStatus(str, enum.Enum):
    pending   = "pending"
    assigned  = "assigned"
    transit   = "transit"
    delivered = "delivered"
    cancelled = "cancelled"

class VehicleType(str, enum.Enum):
    mini_truck   = "Mini Truck"
    container    = "Container"
    refrigerated = "Refrigerated Vehicle"
    heavy_truck  = "Heavy Truck"

class PaymentStatus(str, enum.Enum):
    pending   = "pending"
    completed = "completed"
    failed    = "failed"
    refunded  = "refunded"

class PaymentMethod(str, enum.Enum):
    razorpay      = "Razorpay"
    stripe        = "Stripe"
    paypal        = "PayPal"
    bank_transfer = "Bank Transfer"
    upi           = "UPI"

class DocumentType(str, enum.Enum):
    driving_license = "driving_license"
    rc_book         = "rc_book"
    insurance       = "insurance"
    aadhar          = "aadhar"
    pan             = "pan"

class DocumentStatus(str, enum.Enum):
    pending  = "pending"
    verified = "verified"
    rejected = "rejected"
    expired  = "expired"

# ─────────────────────────────────────────
# USER MODEL
# ─────────────────────────────────────────
class User(Base):
    __tablename__ = "users"

    id            = Column(String, primary_key=True, default=generate_uuid)
    full_name     = Column(String(100), nullable=False)
    email         = Column(String(150), unique=True, nullable=False, index=True)
    phone         = Column(String(20), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role          = Column(Enum(UserRole), nullable=False, index=True)
    company_name  = Column(String(200))
    city          = Column(String(100))
    bio           = Column(Text)
    avatar_url    = Column(String(500))
    is_active     = Column(Boolean, default=True, index=True)
    is_verified   = Column(Boolean, default=False)
    is_online     = Column(Boolean, default=False)
    last_seen     = Column(DateTime(timezone=True))
    created_at    = Column(DateTime(timezone=True), server_default=func.now())
    updated_at    = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    loads_posted  = relationship("Load", foreign_keys="Load.company_id", back_populates="company")
    loads_driven  = relationship("Load", foreign_keys="Load.driver_id",  back_populates="driver")
    vehicle       = relationship("Vehicle", back_populates="driver", uselist=False)
    payments      = relationship("Payment", back_populates="user")
    notifications = relationship("Notification", back_populates="user")
    documents     = relationship("Document", back_populates="user")
    ratings_given = relationship("Rating", foreign_keys="Rating.rater_id", back_populates="rater")
    ratings_received = relationship("Rating", foreign_keys="Rating.ratee_id", back_populates="ratee")

    __table_args__ = (
        Index("idx_users_role_active", "role", "is_active"),
        Index("idx_users_email_role",  "email", "role"),
    )

# ─────────────────────────────────────────
# VEHICLE MODEL
# ─────────────────────────────────────────
class Vehicle(Base):
    __tablename__ = "vehicles"

    id             = Column(String, primary_key=True, default=generate_uuid)
    driver_id      = Column(String, ForeignKey("users.id"), unique=True, nullable=False, index=True)
    vehicle_number = Column(String(20), unique=True, nullable=False)
    vehicle_type   = Column(Enum(VehicleType), nullable=False, index=True)
    capacity_tons  = Column(Float, nullable=False)
    make           = Column(String(50))
    model          = Column(String(50))
    year           = Column(Integer)
    current_lat    = Column(Float)
    current_lng    = Column(Float)
    is_available   = Column(Boolean, default=True, index=True)
    fuel_type      = Column(String(20), default="diesel")
    fuel_efficiency = Column(Float)  # km/litre
    insurance_expiry = Column(DateTime(timezone=True))
    created_at     = Column(DateTime(timezone=True), server_default=func.now())
    updated_at     = Column(DateTime(timezone=True), onupdate=func.now())

    driver = relationship("User", back_populates="vehicle")
    loads  = relationship("Load", back_populates="vehicle")

    __table_args__ = (
        Index("idx_vehicles_available_type", "is_available", "vehicle_type"),
        Index("idx_vehicles_location", "current_lat", "current_lng"),
    )

# ─────────────────────────────────────────
# LOAD MODEL
# ─────────────────────────────────────────
class Load(Base):
    __tablename__ = "loads"

    id              = Column(String, primary_key=True, default=generate_uuid)
    company_id      = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    driver_id       = Column(String, ForeignKey("users.id"), index=True)
    vehicle_id      = Column(String, ForeignKey("vehicles.id"))
    from_city       = Column(String(100), nullable=False)
    from_pin        = Column(String(10))
    from_lat        = Column(Float)
    from_lng        = Column(Float)
    to_city         = Column(String(100), nullable=False)
    to_pin          = Column(String(10))
    to_lat          = Column(Float)
    to_lng          = Column(Float)
    weight_tons     = Column(Float, nullable=False)
    material_type   = Column(String(100), nullable=False)
    vehicle_type    = Column(Enum(VehicleType))
    status          = Column(Enum(LoadStatus), default=LoadStatus.pending, nullable=False, index=True)
    payment_amount  = Column(Float, nullable=False)
    deadline        = Column(DateTime(timezone=True), nullable=False)
    notes           = Column(Text)
    distance_km     = Column(Float)
    estimated_hours = Column(Float)
    ai_match_score  = Column(Float)
    polyline        = Column(Text)
    created_at      = Column(DateTime(timezone=True), server_default=func.now())
    updated_at      = Column(DateTime(timezone=True), onupdate=func.now())
    delivered_at    = Column(DateTime(timezone=True))

    company  = relationship("User", foreign_keys=[company_id], back_populates="loads_posted")
    driver   = relationship("User", foreign_keys=[driver_id],  back_populates="loads_driven")
    vehicle  = relationship("Vehicle", back_populates="loads")
    payment  = relationship("Payment", back_populates="load", uselist=False)
    tracking = relationship("TrackingPoint", back_populates="load")
    rating   = relationship("Rating", back_populates="load", uselist=False)
    route    = relationship("Route", back_populates="load", uselist=False)

    __table_args__ = (
        Index("idx_loads_status_company", "status", "company_id"),
        Index("idx_loads_status_driver",  "status", "driver_id"),
        Index("idx_loads_cities", "from_city", "to_city"),
    )

# ─────────────────────────────────────────
# TRACKING MODEL
# ─────────────────────────────────────────
class TrackingPoint(Base):
    __tablename__ = "tracking_points"

    id         = Column(String, primary_key=True, default=generate_uuid)
    load_id    = Column(String, ForeignKey("loads.id"), nullable=False, index=True)
    driver_id  = Column(String, ForeignKey("users.id"), nullable=False)
    lat        = Column(Float, nullable=False)
    lng        = Column(Float, nullable=False)
    speed_kmh  = Column(Float, default=0)
    heading    = Column(Float)
    accuracy   = Column(Float)
    timestamp  = Column(DateTime(timezone=True), server_default=func.now(), index=True)

    load = relationship("Load", back_populates="tracking")

    __table_args__ = (
        Index("idx_tracking_load_time", "load_id", "timestamp"),
    )

# ─────────────────────────────────────────
# PAYMENT MODEL
# ─────────────────────────────────────────
class Payment(Base):
    __tablename__ = "payments"

    id             = Column(String, primary_key=True, default=generate_uuid)
    load_id        = Column(String, ForeignKey("loads.id"), unique=True, index=True)
    user_id        = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    amount         = Column(Float, nullable=False)
    currency       = Column(String(3), default="INR")
    status         = Column(Enum(PaymentStatus), default=PaymentStatus.pending, index=True)
    method         = Column(Enum(PaymentMethod))
    gateway_txn_id = Column(String(200))
    invoice_url    = Column(String(500))
    refund_amount  = Column(Float, default=0)
    paid_at        = Column(DateTime(timezone=True))
    created_at     = Column(DateTime(timezone=True), server_default=func.now())

    load = relationship("Load", back_populates="payment")
    user = relationship("User", back_populates="payments")

# ─────────────────────────────────────────
# NOTIFICATION MODEL
# ─────────────────────────────────────────
class Notification(Base):
    __tablename__ = "notifications"

    id         = Column(String, primary_key=True, default=generate_uuid)
    user_id    = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    title      = Column(String(200), nullable=False)
    body       = Column(Text, nullable=False)
    type       = Column(String(50), index=True)
    data       = Column(JSON)
    is_read    = Column(Boolean, default=False, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="notifications")

    __table_args__ = (
        Index("idx_notif_user_read", "user_id", "is_read"),
    )

# ─────────────────────────────────────────
# RATING MODEL
# ─────────────────────────────────────────
class Rating(Base):
    __tablename__ = "ratings"

    id         = Column(String, primary_key=True, default=generate_uuid)
    load_id    = Column(String, ForeignKey("loads.id"), unique=True, index=True)
    rater_id   = Column(String, ForeignKey("users.id"), nullable=False)
    ratee_id   = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    score      = Column(Float, nullable=False)
    review     = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    load  = relationship("Load", back_populates="rating")
    rater = relationship("User", foreign_keys=[rater_id], back_populates="ratings_given")
    ratee = relationship("User", foreign_keys=[ratee_id], back_populates="ratings_received")

# ─────────────────────────────────────────
# MESSAGE MODEL
# ─────────────────────────────────────────
class Message(Base):
    __tablename__ = "messages"

    id              = Column(String, primary_key=True, default=generate_uuid)
    conversation_id = Column(String, nullable=False, index=True)
    sender_id       = Column(String, ForeignKey("users.id"), nullable=False)
    content         = Column(Text, nullable=False)
    file_url        = Column(String(500))
    is_read         = Column(Boolean, default=False)
    created_at      = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        Index("idx_messages_conv_time", "conversation_id", "created_at"),
    )

# ─────────────────────────────────────────
# DOCUMENT MODEL
# ─────────────────────────────────────────
class Document(Base):
    __tablename__ = "documents"

    id          = Column(String, primary_key=True, default=generate_uuid)
    user_id     = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    doc_type    = Column(Enum(DocumentType), nullable=False)
    file_url    = Column(String(500), nullable=False)
    status      = Column(Enum(DocumentStatus), default=DocumentStatus.pending, index=True)
    ocr_data    = Column(JSON)
    expiry_date = Column(DateTime(timezone=True))
    verified_by = Column(String, ForeignKey("users.id"))
    verified_at = Column(DateTime(timezone=True))
    notes       = Column(Text)
    created_at  = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", foreign_keys=[user_id], back_populates="documents")

# ─────────────────────────────────────────
# ROUTE MODEL
# ─────────────────────────────────────────
class Route(Base):
    __tablename__ = "routes"

    id              = Column(String, primary_key=True, default=generate_uuid)
    load_id         = Column(String, ForeignKey("loads.id"), unique=True, index=True)
    polyline        = Column(Text)
    waypoints       = Column(JSON)
    distance_km     = Column(Float)
    duration_hours  = Column(Float)
    toll_cost       = Column(Float, default=0)
    fuel_cost       = Column(Float, default=0)
    optimization    = Column(String(20), default="balanced")
    created_at      = Column(DateTime(timezone=True), server_default=func.now())

    load = relationship("Load", back_populates="route")

# ─────────────────────────────────────────
# ANALYTICS SNAPSHOT MODEL
# ─────────────────────────────────────────
class AnalyticsSnapshot(Base):
    __tablename__ = "analytics_snapshots"

    id              = Column(String, primary_key=True, default=generate_uuid)
    date            = Column(DateTime(timezone=True), nullable=False, index=True)
    total_loads     = Column(Integer, default=0)
    completed_loads = Column(Integer, default=0)
    total_revenue   = Column(Float, default=0)
    active_drivers  = Column(Integer, default=0)
    new_users       = Column(Integer, default=0)
    avg_delivery_h  = Column(Float)
    top_routes      = Column(JSON)
    created_at      = Column(DateTime(timezone=True), server_default=func.now())
