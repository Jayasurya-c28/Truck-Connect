import React, { useState } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "../components/layout/DashboardLayout";
import { Search, Star, MapPin, Truck, CheckCircle, XCircle, Phone, MessageSquare, Zap, Filter, ChevronDown } from "lucide-react";

const DRIVERS = [
  { id: "D-1021", name: "Ramesh Kumar", phone: "+91 98765 43210", city: "Mumbai", vehicle: "Heavy Truck", vehicleNo: "MH 12 AB 1234", capacity: "20T", rating: 4.9, loads: 247, earnings: "₹2.4L", status: "active", verified: true, online: true, completionRate: 98.2, avatar: "R", color: "#f97316" },
  { id: "D-1020", name: "Suresh Mehta", phone: "+91 87654 32109", city: "Delhi", vehicle: "Container", vehicleNo: "DL 08 CD 5678", capacity: "15T", rating: 4.8, loads: 198, earnings: "₹2.1L", status: "active", verified: true, online: true, completionRate: 97.5, avatar: "S", color: "#2d5bff" },
  { id: "D-1019", name: "Vikram Patel", phone: "+91 76543 21098", city: "Ahmedabad", vehicle: "Mini Truck", vehicleNo: "GJ 01 EF 9012", capacity: "5T", rating: 4.7, loads: 156, earnings: "₹1.9L", status: "active", verified: true, online: false, completionRate: 96.8, avatar: "V", color: "#22c55e" },
  { id: "D-1018", name: "Ajay Singh", phone: "+91 65432 10987", city: "Jaipur", vehicle: "Heavy Truck", vehicleNo: "RJ 14 GH 3456", capacity: "18T", rating: 4.6, loads: 134, earnings: "₹1.8L", status: "active", verified: true, online: true, completionRate: 95.9, avatar: "A", color: "#a855f7" },
  { id: "D-1017", name: "Mohan Das", phone: "+91 54321 09876", city: "Kolkata", vehicle: "Refrigerated Vehicle", vehicleNo: "WB 02 IJ 7890", capacity: "8T", rating: 4.5, loads: 112, earnings: "₹1.5L", status: "active", verified: true, online: false, completionRate: 94.6, avatar: "M", color: "#f59e0b" },
  { id: "D-1016", name: "Ravi Sharma", phone: "+91 43210 98765", city: "Chennai", vehicle: "Container", vehicleNo: "TN 09 KL 1234", capacity: "12T", rating: 4.3, loads: 89, earnings: "₹1.2L", status: "suspended", verified: true, online: false, completionRate: 91.0, avatar: "R", color: "#ef4444" },
  { id: "D-1015", name: "Deepak Yadav", phone: "+91 32109 87654", city: "Pune", vehicle: "Mini Truck", vehicleNo: "MH 14 MN 5678", capacity: "4T", rating: 4.2, loads: 67, earnings: "₹0.9L", status: "pending", verified: false, online: false, completionRate: 88.5, avatar: "D", color: "#64748b" },
];

const VEHICLE_FILTER = ["All Vehicles", "Mini Truck", "Container", "Refrigerated Vehicle", "Heavy Truck"];

export default function DriversPage() {
  const [search, setSearch] = useState("");
  const [vehicleFilter, setVehicleFilter] = useState("All Vehicles");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedDriver, setSelectedDriver] = useState(null);

  const filtered = DRIVERS.filter((d) => {
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase()) || d.city.toLowerCase().includes(search.toLowerCase()) || d.vehicleNo.toLowerCase().includes(search.toLowerCase());
    const matchVehicle = vehicleFilter === "All Vehicles" || d.vehicle === vehicleFilter;
    const matchStatus = statusFilter === "all" || d.status === statusFilter;
    return matchSearch && matchVehicle && matchStatus;
  });

  const StarRating = ({ rating }) => (
    <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
      {[1,2,3,4,5].map((s) => (
        <Star key={s} size={12} color={s <= Math.floor(rating) ? "#f97316" : "rgba(255,255,255,0.15)"} fill={s <= Math.floor(rating) ? "#f97316" : "none"} />
      ))}
      <span style={{ fontSize: 13, fontWeight: 700, color: "#f97316", marginLeft: 4 }}>{rating}</span>
    </div>
  );

  return (
    <DashboardLayout title="Driver Management" subtitle="Browse and manage your driver network">

      {/* Toolbar */}
      <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ flex: 1, minWidth: 220, position: "relative" }}>
          <Search size={14} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#475569" }} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, city, vehicle number..." style={{ width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "10px 12px 10px 36px", color: "#f1f5f9", fontSize: 13, fontFamily: "'DM Sans', sans-serif", outline: "none" }} />
        </div>
        <select value={vehicleFilter} onChange={(e) => setVehicleFilter(e.target.value)}
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "10px 14px", color: "#94a3b8", fontFamily: "'DM Sans', sans-serif", fontSize: 13, cursor: "pointer", outline: "none" }}>
          {VEHICLE_FILTER.map((v) => <option key={v} value={v} style={{ background: "#1a2235" }}>{v}</option>)}
        </select>
        <div style={{ display: "flex", gap: 6 }}>
          {["all", "active", "pending", "suspended"].map((s) => (
            <button key={s} onClick={() => setStatusFilter(s)}
              style={{ padding: "8px 14px", borderRadius: 8, cursor: "pointer", border: `1px solid ${statusFilter === s ? "#f97316" : "rgba(255,255,255,0.1)"}`, background: statusFilter === s ? "rgba(249,115,22,0.1)" : "transparent", color: statusFilter === s ? "#f97316" : "#64748b", fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 500, textTransform: "capitalize", transition: "all 0.2s" }}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Summary cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
        {[
          { label: "Total Drivers", value: DRIVERS.length, color: "#f97316" },
          { label: "Online Now", value: DRIVERS.filter((d) => d.online).length, color: "#22c55e" },
          { label: "Verified", value: DRIVERS.filter((d) => d.verified).length, color: "#2d5bff" },
          { label: "Avg Rating", value: (DRIVERS.reduce((a, d) => a + d.rating, 0) / DRIVERS.length).toFixed(1) + "★", color: "#f59e0b" },
        ].map((s) => (
          <div key={s.label} className="stat-card" style={{ padding: "16px 18px" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${s.color}, transparent)` }} />
            <p style={{ fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>{s.label}</p>
            <p style={{ fontFamily: "'Syne', sans-serif", fontSize: 26, fontWeight: 800, color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Driver cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 18 }}>
        {filtered.map((driver, i) => (
          <motion.div key={driver.id}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            style={{
              background: "linear-gradient(135deg, rgba(26,34,53,0.9), rgba(17,24,39,0.9))",
              border: `1px solid ${selectedDriver?.id === driver.id ? "rgba(249,115,22,0.4)" : "rgba(255,255,255,0.07)"}`,
              borderRadius: 20, padding: 22, cursor: "pointer",
              transition: "all 0.3s ease", position: "relative", overflow: "hidden",
            }}
            whileHover={{ y: -4, boxShadow: "0 12px 40px rgba(0,0,0,0.5)" }}
            onClick={() => setSelectedDriver(selectedDriver?.id === driver.id ? null : driver)}
          >
            {/* Top accent */}
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${driver.color}, transparent)` }} />

            {/* Header */}
            <div style={{ display: "flex", gap: 14, alignItems: "flex-start", marginBottom: 16 }}>
              <div style={{ position: "relative", flexShrink: 0 }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: `${driver.color}20`, border: `2px solid ${driver.color}40`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 800, color: driver.color }}>
                  {driver.avatar}
                </div>
                {driver.online && <div style={{ position: "absolute", bottom: 2, right: 2, width: 12, height: 12, borderRadius: 6, background: "#22c55e", border: "2px solid #111827", boxShadow: "0 0 8px #22c55e" }} />}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: "#f1f5f9", marginBottom: 2 }}>{driver.name}</h3>
                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <MapPin size={11} color="#64748b" />
                      <span style={{ fontSize: 12, color: "#64748b" }}>{driver.city}</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", flex_direction: "column", gap: 4, alignItems: "flex-end" }}>
                    <span style={{
                      padding: "3px 10px", borderRadius: 100, fontSize: 11, fontWeight: 700,
                      background: driver.status === "active" ? "rgba(34,197,94,0.1)" : driver.status === "suspended" ? "rgba(239,68,68,0.1)" : "rgba(245,158,11,0.1)",
                      color: driver.status === "active" ? "#22c55e" : driver.status === "suspended" ? "#ef4444" : "#f59e0b",
                      textTransform: "capitalize",
                    }}>{driver.status}</span>
                    {driver.verified ? <CheckCircle size={14} color="#22c55e" style={{ marginTop: 4 }} /> : <XCircle size={14} color="#ef4444" style={{ marginTop: 4 }} />}
                  </div>
                </div>
                <StarRating rating={driver.rating} />
              </div>
            </div>

            {/* Vehicle info */}
            <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: "10px 12px", marginBottom: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Truck size={14} color={driver.color} />
                <span style={{ fontSize: 13, color: "#f1f5f9", fontWeight: 500 }}>{driver.vehicle}</span>
              </div>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "#64748b" }}>{driver.vehicleNo}</span>
                <span style={{ padding: "2px 8px", borderRadius: 6, background: `${driver.color}15`, fontSize: 11, color: driver.color, fontWeight: 600 }}>{driver.capacity}</span>
              </div>
            </div>

            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 16 }}>
              {[
                { label: "Loads", value: driver.loads },
                { label: "Earnings", value: driver.earnings, color: "#22c55e" },
                { label: "Completion", value: `${driver.completionRate}%`, color: "#f97316" },
              ].map((s) => (
                <div key={s.label} style={{ textAlign: "center", background: "rgba(255,255,255,0.03)", borderRadius: 8, padding: "8px 4px" }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: s.color || "#f1f5f9" }}>{s.value}</div>
                  <div style={{ fontSize: 10, color: "#475569", marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Progress */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                <span style={{ fontSize: 11, color: "#64748b" }}>Completion Rate</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#f97316" }}>{driver.completionRate}%</span>
              </div>
              <div className="progress-bar"><div className="progress-fill" style={{ width: `${driver.completionRate}%` }} /></div>
            </div>

            {/* Actions */}
            <div style={{ display: "flex", gap: 8 }}>
              <button style={{ flex: 1, padding: "8px", borderRadius: 10, background: "rgba(45,91,255,0.1)", border: "1px solid rgba(45,91,255,0.25)", color: "#2d5bff", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
                <Phone size={12} /> Call
              </button>
              <button style={{ flex: 1, padding: "8px", borderRadius: 10, background: "rgba(249,115,22,0.1)", border: "1px solid rgba(249,115,22,0.25)", color: "#f97316", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
                <MessageSquare size={12} /> Chat
              </button>
              <button style={{ flex: 1, padding: "8px", borderRadius: 10, background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.25)", color: "#22c55e", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
                <Zap size={12} /> Assign
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "#475569" }}>
          <Truck size={44} color="#2a3a56" style={{ margin: "0 auto 16px" }} />
          <p style={{ fontSize: 16, color: "#64748b", fontWeight: 500 }}>No drivers match your filters</p>
        </div>
      )}
    </DashboardLayout>
  );
}
