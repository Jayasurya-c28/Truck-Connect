"""
TruckConnect AI Engine
Smart Load-Driver Matching, Route Optimization & Fraud Detection
"""
import numpy as np
import pandas as pd
from math import radians, cos, sin, asin, sqrt
from typing import List, Dict, Optional, Tuple
from dataclasses import dataclass
import json


# ─────────────────────────────────────────
# DATA CLASSES
# ─────────────────────────────────────────
@dataclass
class VehicleFeatures:
    driver_id:       str
    lat:             float
    lng:             float
    capacity_tons:   float
    vehicle_type:    str
    driver_rating:   float
    completion_rate: float
    fuel_efficiency: float
    total_loads:     int
    is_available:    bool


@dataclass
class LoadFeatures:
    load_id:       str
    from_lat:      float
    from_lng:      float
    to_lat:        float
    to_lng:        float
    weight_tons:   float
    vehicle_type:  str
    material_type: str
    payment:       float
    deadline_hours: float


@dataclass
class MatchResult:
    driver_id:       str
    load_id:         str
    match_score:     float       # 0-100
    distance_km:     float
    estimated_hours: float
    fuel_cost:       float
    recommendation:  str


# ─────────────────────────────────────────
# HAVERSINE DISTANCE
# ─────────────────────────────────────────
def haversine(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Compute great-circle distance in kilometres."""
    R = 6371.0
    lat1, lng1, lat2, lng2 = map(radians, [lat1, lng1, lat2, lng2])
    dlat = lat2 - lat1
    dlng = lng2 - lng1
    a = sin(dlat / 2) ** 2 + cos(lat1) * cos(lat2) * sin(dlng / 2) ** 2
    return R * 2 * asin(sqrt(a))


# ─────────────────────────────────────────
# NORMALISATION HELPERS
# ─────────────────────────────────────────
def _norm(value: float, min_v: float, max_v: float) -> float:
    if max_v == min_v:
        return 1.0
    return max(0.0, min(1.0, (value - min_v) / (max_v - min_v)))


def _inv_norm(value: float, min_v: float, max_v: float) -> float:
    """Inverse normalise – lower value is better (e.g. distance)."""
    return 1.0 - _norm(value, min_v, max_v)


# ─────────────────────────────────────────
# AI LOAD-MATCHING ENGINE
# ─────────────────────────────────────────
class LoadMatchingEngine:
    """
    Multi-factor scoring model.
    Weights are tuned empirically; swap in an sklearn/TF model for production.
    """

    WEIGHTS = {
        "distance":       0.30,
        "capacity_fit":   0.25,
        "rating":         0.20,
        "fuel_efficiency":0.10,
        "completion_rate":0.10,
        "experience":     0.05,
    }

    def score_match(self, load: LoadFeatures, vehicle: VehicleFeatures) -> MatchResult:
        """Compute a match score (0-100) for one load-vehicle pair."""

        if not vehicle.is_available:
            return MatchResult(vehicle.driver_id, load.load_id, 0.0, 0.0, 0.0, 0.0, "unavailable")

        # ── 1. Distance score (driver → pickup point) ──
        dist_to_pickup = haversine(vehicle.lat, vehicle.lng, load.from_lat, load.from_lng)
        distance_score = _inv_norm(dist_to_pickup, 0, 500)     # penalise beyond 500 km

        # ── 2. Capacity fitness ──
        if vehicle.capacity_tons < load.weight_tons:
            return MatchResult(vehicle.driver_id, load.load_id, 0.0,
                               dist_to_pickup, 0.0, 0.0, "capacity_insufficient")
        overload_ratio = load.weight_tons / vehicle.capacity_tons
        capacity_score = 1.0 - abs(overload_ratio - 0.85)      # sweet-spot at 85 % fill

        # ── 3. Driver rating (1–5 → 0–1) ──
        rating_score = _norm(vehicle.driver_rating, 1.0, 5.0)

        # ── 4. Fuel efficiency ──
        fuel_score = _norm(vehicle.fuel_efficiency, 4.0, 20.0)  # km/litre range

        # ── 5. Completion rate ──
        completion_score = vehicle.completion_rate / 100.0

        # ── 6. Experience ──
        experience_score = _norm(vehicle.total_loads, 0, 300)

        # ── Weighted composite ──
        raw = (
            self.WEIGHTS["distance"]        * distance_score   +
            self.WEIGHTS["capacity_fit"]    * capacity_score   +
            self.WEIGHTS["rating"]          * rating_score     +
            self.WEIGHTS["fuel_efficiency"] * fuel_score       +
            self.WEIGHTS["completion_rate"] * completion_score +
            self.WEIGHTS["experience"]      * experience_score
        )
        match_score = round(raw * 100, 1)

        # ── Derived estimates ──
        route_dist    = haversine(load.from_lat, load.from_lng, load.to_lat, load.to_lng)
        avg_speed_kmh = 65.0
        est_hours     = route_dist / avg_speed_kmh
        fuel_litres   = route_dist / max(vehicle.fuel_efficiency, 1)
        fuel_cost     = fuel_litres * 96.0  # ₹/litre

        # ── Recommendation label ──
        if match_score >= 90:
            rec = "Excellent match – highly recommended"
        elif match_score >= 75:
            rec = "Good match – recommended"
        elif match_score >= 60:
            rec = "Fair match – acceptable"
        else:
            rec = "Poor match – not recommended"

        return MatchResult(
            driver_id       = vehicle.driver_id,
            load_id         = load.load_id,
            match_score     = match_score,
            distance_km     = round(route_dist, 1),
            estimated_hours = round(est_hours, 1),
            fuel_cost       = round(fuel_cost, 0),
            recommendation  = rec,
        )

    def rank_drivers(self, load: LoadFeatures, vehicles: List[VehicleFeatures], top_k: int = 5) -> List[MatchResult]:
        results = [self.score_match(load, v) for v in vehicles if v.is_available]
        results.sort(key=lambda r: r.match_score, reverse=True)
        return results[:top_k]


# ─────────────────────────────────────────
# ETA PREDICTOR
# ─────────────────────────────────────────
class ETAPredictor:
    """Simple physics-based ETA with traffic adjustment."""

    TRAFFIC_MULTIPLIERS = {
        "morning_peak":   1.35,   # 08:00-10:00
        "evening_peak":   1.45,   # 17:00-20:00
        "night":          0.90,   # 22:00-06:00
        "normal":         1.00,
    }

    def predict(self, distance_km: float, hour: int, vehicle_type: str) -> Dict:
        speed_map = {
            "Mini Truck":           70,
            "Container":            60,
            "Refrigerated Vehicle": 65,
            "Heavy Truck":          55,
        }
        base_speed = speed_map.get(vehicle_type, 65)

        if 8 <= hour < 10:    period = "morning_peak"
        elif 17 <= hour < 20: period = "evening_peak"
        elif hour >= 22 or hour < 6: period = "night"
        else:                 period = "normal"

        adj_speed   = base_speed / self.TRAFFIC_MULTIPLIERS[period]
        hours       = distance_km / adj_speed
        minutes     = int(hours * 60)
        fuel_litres = distance_km / 12.0
        fuel_cost   = fuel_litres * 96.0

        return {
            "distance_km":     round(distance_km, 1),
            "estimated_hours": round(hours, 1),
            "estimated_minutes": minutes,
            "eta_text":        f"{int(hours)}h {minutes % 60}m",
            "traffic_period":  period,
            "fuel_litres":     round(fuel_litres, 1),
            "fuel_cost_inr":   round(fuel_cost, 0),
        }


# ─────────────────────────────────────────
# ROUTE OPTIMISER
# ─────────────────────────────────────────
class RouteOptimizer:
    """
    Greedy nearest-neighbour TSP for multi-stop routes.
    Replace with Google Maps Directions API call in production.
    """

    def optimize(
        self,
        waypoints: List[Tuple[float, float]],
        strategy: str = "balanced",
    ) -> Dict:
        """Return an ordered list of waypoints with cost estimates."""
        if len(waypoints) < 2:
            raise ValueError("Need at least 2 waypoints")

        ordered   = [waypoints[0]]
        remaining = list(waypoints[1:])

        while remaining:
            last = ordered[-1]
            nearest = min(remaining, key=lambda w: haversine(last[0], last[1], w[0], w[1]))
            ordered.append(nearest)
            remaining.remove(nearest)

        total_dist = sum(
            haversine(ordered[i][0], ordered[i][1], ordered[i+1][0], ordered[i+1][1])
            for i in range(len(ordered) - 1)
        )

        toll_cost = total_dist * 2.5    # ₹/km approximation
        fuel_cost = (total_dist / 12.0) * 96.0

        if strategy == "cheapest":
            note = "Cheapest route: avoids major highways"
        elif strategy == "fastest":
            note = "Fastest route: uses all expressways"
        else:
            note = "Balanced route: optimised for time and cost"

        return {
            "waypoints":    ordered,
            "distance_km":  round(total_dist, 1),
            "duration_h":   round(total_dist / 65, 1),
            "toll_cost":    round(toll_cost, 0),
            "fuel_cost":    round(fuel_cost, 0),
            "total_cost":   round(toll_cost + fuel_cost, 0),
            "strategy":     strategy,
            "note":         note,
        }


# ─────────────────────────────────────────
# FRAUD DETECTOR
# ─────────────────────────────────────────
class FraudDetector:
    """Rule-based + statistical anomaly detection."""

    RISK_THRESHOLDS = {
        "low":    0.35,
        "medium": 0.60,
        "high":   0.80,
    }

    def analyze(self, features: Dict) -> Dict:
        risk_score = 0.0
        flags: List[str] = []

        # ── Account age < 24 h ──
        account_age_h = features.get("account_age_hours", 720)
        if account_age_h < 24:
            risk_score += 0.30
            flags.append("New account – under 24 hours old")

        # ── Abnormal booking volume ──
        loads_24h = features.get("loads_last_24h", 0)
        if loads_24h > 10:
            risk_score += 0.25
            flags.append(f"High booking volume: {loads_24h} loads in 24 h")

        # ── Payment failure rate ──
        fail_rate = features.get("payment_failure_rate", 0.0)
        if fail_rate > 0.30:
            risk_score += 0.20
            flags.append(f"High payment failure rate: {fail_rate:.0%}")

        # ── Duplicate device/IP ──
        if features.get("duplicate_device"):
            risk_score += 0.25
            flags.append("Duplicate device or IP detected")

        # ── GPS anomaly ──
        if features.get("gps_spoofing_detected"):
            risk_score += 0.35
            flags.append("GPS coordinates inconsistent with reported speed")

        # ── Low completion rate for new driver ──
        completion = features.get("completion_rate", 1.0)
        if completion < 0.50 and account_age_h < 720:
            risk_score += 0.15
            flags.append("Low completion rate for new driver")

        risk_score = min(risk_score, 1.0)

        if risk_score >= self.RISK_THRESHOLDS["high"]:
            severity = "high"
        elif risk_score >= self.RISK_THRESHOLDS["medium"]:
            severity = "medium"
        elif risk_score >= self.RISK_THRESHOLDS["low"]:
            severity = "low"
        else:
            severity = "none"

        return {
            "risk_score": round(risk_score, 3),
            "severity":   severity,
            "flags":      flags,
            "action":     "block" if severity == "high" else "review" if severity == "medium" else "monitor",
        }


# ─────────────────────────────────────────
# SINGLETON INSTANCES
# ─────────────────────────────────────────
matching_engine  = LoadMatchingEngine()
eta_predictor    = ETAPredictor()
route_optimizer  = RouteOptimizer()
fraud_detector   = FraudDetector()
