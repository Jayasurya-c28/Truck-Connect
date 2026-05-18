import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import DashboardLayout from "../components/layout/DashboardLayout";
import { Navigation, Truck, MapPin, Clock, Zap, Phone, MessageSquare, RefreshCw } from "lucide-react";

// Fix for default marker icons in Leaflet with React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const MOCK_VEHICLES = [
  { id: "TRK-001", driver: "Ramesh Kumar", from: "Mumbai", to: "Delhi", lat: 19.076, lng: 72.877, progress: 65, eta: "14h 30m", load: "L-1041", status: "moving", speed: 78, color: "#f97316" },
  { id: "TRK-002", driver: "Suresh Mehta", from: "Chennai", to: "Bangalore", lat: 12.971, lng: 77.594, progress: 82, eta: "2h 15m", load: "L-1038", status: "moving", speed: 62, color: "#2d5bff" },
  { id: "TRK-003", driver: "Vikram Patel", from: "Delhi", to: "Jaipur", lat: 27.022, lng: 74.217, progress: 44, eta: "3h 45m", load: "L-1035", status: "stopped", speed: 0, color: "#a855f7" },
  { id: "TRK-004", driver: "Ajay Singh", from: "Pune", to: "Hyderabad", lat: 17.385, lng: 78.486, progress: 20, eta: "8h 20m", load: "L-1033", status: "moving", speed: 85, color: "#22c55e" },
  { id: "TRK-005", driver: "Mohan Das", from: "Kolkata", to: "Bhubaneswar", lat: 20.296, lng: 85.824, progress: 55, eta: "4h 10m", load: "L-1032", status: "moving", speed: 70, color: "#f59e0b" },
];

// Custom DivIcon for Truck
const createTruckIcon = (color, isSelected) => L.divIcon({
  className: "custom-truck-icon",
  html: `
    <div style="
      width: ${isSelected ? "44px" : "36px"};
      height: ${isSelected ? "44px" : "36px"};
      background: ${isSelected ? color : "rgba(10,14,26,0.9)"};
      border: 2px solid ${isSelected ? "white" : color};
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 15px rgba(0,0,0,0.5), 0 0 10px ${color}44;
      transition: all 0.3s ease;
      transform: translate(-50%, -50%);
    ">
      <span style="font-size: ${isSelected ? "22px" : "18px"};">🚛</span>
      ${isSelected ? `<div style="position: absolute; bottom: -8px; width: 0; height: 0; border-left: 6px solid transparent; border-right: 6px solid transparent; border-top: 8px solid ${color};"></div>` : ""}
    </div>
  `,
  iconSize: [0, 0],
  iconAnchor: [0, 0],
});

// Component to handle map center updates
function MapRecenter({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (coords) map.setView(coords, map.getZoom(), { animate: true });
  }, [coords]);
  return null;
}

export default function TrackingMap() {
  const [selectedVehicle, setSelectedVehicle] = useState(MOCK_VEHICLES[0]);
  const [vehicles, setVehicles] = useState(MOCK_VEHICLES);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setVehicles((prev) => prev.map((v) => ({
        ...v,
        lat: v.lat + (Math.random() - 0.5) * 0.005,
        lng: v.lng + (Math.random() - 0.5) * 0.005,
        speed: v.status === "moving" ? Math.max(0, v.speed + (Math.random() - 0.5) * 5) : 0,
      })));
      setLastUpdate(new Date());
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <DashboardLayout title="Live Fleet Tracking" subtitle="Real-time GPS monitoring and route analytics">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20, height: "calc(100vh - 180px)" }}>
        
        {/* MAP AREA */}
        <div style={{ position: "relative", borderRadius: 24, overflow: "hidden", border: "1px solid rgba(255,255,255,0.08)", background: "#0a0e1a" }}>
          
          {/* Custom Overlay Controls */}
          <div style={{ position: "absolute", top: 20, left: 20, right: 20, zIndex: 1000, display: "flex", justifyContent: "space-between", pointerEvents: "none" }}>
            <div style={{ pointerEvents: "auto", background: "rgba(10,14,26,0.85)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "10px 16px", display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 10px #22c55e" }} />
              <span style={{ fontSize: 13, fontWeight: 700, color: "#f1f5f9" }}>{vehicles.filter(v => v.status === "moving").length} Active Units</span>
              <div style={{ width: 1, height: 16, background: "rgba(255,255,255,0.1)" }} />
              <span style={{ fontSize: 12, color: "#64748b" }}>Auto-syncing every 4s</span>
            </div>
            
            <button style={{ pointerEvents: "auto", background: "rgba(10,14,26,0.85)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "10px 14px", color: "#94a3b8", display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer", transition: "all 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.borderColor = "#f97316"}
              onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"}>
              <RefreshCw size={14} /> Last update: {lastUpdate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </button>
          </div>

          {/* Leaflet Map */}
          <MapContainer 
            center={[20.5937, 78.9629]} 
            zoom={5} 
            style={{ width: "100%", height: "100%" }}
            zoomControl={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
            
            <MapRecenter coords={selectedVehicle ? [selectedVehicle.lat, selectedVehicle.lng] : null} />

            {vehicles.map((v) => (
              <Marker 
                key={v.id} 
                position={[v.lat, v.lng]} 
                icon={createTruckIcon(v.color, selectedVehicle?.id === v.id)}
                eventHandlers={{ click: () => setSelectedVehicle(v) }}
              >
                <Popup className="custom-popup">
                  <div style={{ padding: 2, minWidth: 140 }}>
                    <div style={{ fontSize: 14, fontWeight: 800, color: "#f97316", marginBottom: 4 }}>{v.id}</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "#334155" }}>{v.driver}</div>
                    <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{v.from} &rarr; {v.to}</div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          {/* Map Style Overrides */}
          <style>{`
            .leaflet-container { background: #0a0e1a !important; }
            .leaflet-popup-content-wrapper { background: #1a2235; color: #f1f5f9; border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; }
            .leaflet-popup-tip { background: #1a2235; }
            .custom-popup .leaflet-popup-content { margin: 12px; }
          `}</style>
        </div>

        {/* SIDE PANEL */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16, overflowY: "auto" }}>
          {selectedVehicle && (
            <motion.div key={selectedVehicle.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
                <div>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 14, color: "#f97316", fontWeight: 700 }}>{selectedVehicle.id}</div>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: "#f1f5f9", marginTop: 4 }}>{selectedVehicle.driver}</h3>
                </div>
                <div style={{ padding: "4px 12px", borderRadius: 100, fontSize: 11, fontWeight: 800, background: selectedVehicle.status === "moving" ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)", color: selectedVehicle.status === "moving" ? "#22c55e" : "#ef4444", border: `1px solid ${selectedVehicle.status === "moving" ? "#22c55e33" : "#ef444433"}`, textTransform: "uppercase" }}>
                  {selectedVehicle.status}
                </div>
              </div>

              <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: 16, padding: 16, marginBottom: 20, border: "1px solid rgba(255,255,255,0.05)" }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#22c55e" }} />
                    <div style={{ width: 2, height: 24, background: "linear-gradient(to bottom, #22c55e, #f97316)", margin: "4px 0" }} />
                    <MapPin size={12} color="#f97316" fill="#f97316" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#f1f5f9" }}>{selectedVehicle.from}</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#f97316", marginTop: 14 }}>{selectedVehicle.to}</div>
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontSize: 12, color: "#64748b", fontWeight: 500 }}>Journey Progress</span>
                  <span style={{ fontSize: 12, fontWeight: 800, color: "#f97316" }}>{selectedVehicle.progress}%</span>
                </div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: `${selectedVehicle.progress}%` }} /></div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
                {[
                  { label: "ETA", value: selectedVehicle.eta, icon: Clock, color: "#f97316" },
                  { label: "Speed", value: `${Math.round(selectedVehicle.speed)} km/h`, icon: Zap, color: "#2d5bff" },
                  { label: "Lat", value: selectedVehicle.lat.toFixed(4), icon: Navigation, color: "#22c55e" },
                  { label: "Lng", value: selectedVehicle.lng.toFixed(4), icon: Navigation, color: "#22c55e" },
                ].map((stat) => (
                  <div key={stat.label} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 12, padding: "12px", border: "1px solid rgba(255,255,255,0.05)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                      <stat.icon size={12} color={stat.color} />
                      <span style={{ fontSize: 10, color: "#475569", fontWeight: 700, textTransform: "uppercase" }}>{stat.label}</span>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#f1f5f9" }}>{stat.value}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <button style={{ flex: 1, padding: "12px", borderRadius: 12, background: "rgba(45,91,255,0.1)", border: "1px solid rgba(45,91,255,0.2)", color: "#2d5bff", fontWeight: 700, fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer" }}>
                  <Phone size={14} /> Call
                </button>
                <button style={{ flex: 1, padding: "12px", borderRadius: 12, background: "rgba(249,115,22,0.1)", border: "1px solid rgba(249,115,22,0.2)", color: "#f97316", fontWeight: 700, fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer" }}>
                  <MessageSquare size={14} /> Chat
                </button>
              </div>
            </motion.div>
          )}

          <div className="card" style={{ flex: 1, overflowY: "auto" }}>
            <h4 style={{ fontSize: 15, fontWeight: 800, color: "#f1f5f9", marginBottom: 16 }}>Fleet Units</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {vehicles.map((v) => (
                <div key={v.id} onClick={() => setSelectedVehicle(v)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px", borderRadius: 14, cursor: "pointer", background: selectedVehicle?.id === v.id ? "rgba(249,115,22,0.1)" : "rgba(255,255,255,0.02)", border: `1px solid ${selectedVehicle?.id === v.id ? "#f9731633" : "transparent"}`, transition: "all 0.2s" }}>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: v.status === "moving" ? "#22c55e" : "#ef4444", boxShadow: v.status === "moving" ? "0 0 8px #22c55e66" : "none" }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9" }}>{v.driver.split(" ")[0]} <span style={{ color: "#475569", fontWeight: 500 }}>({v.id})</span></div>
                    <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{v.from} &rarr; {v.to}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: v.color }}>{v.progress}%</div>
                    <div style={{ fontSize: 10, color: "#475569" }}>{v.eta}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
