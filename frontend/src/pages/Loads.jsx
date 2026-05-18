import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import DashboardLayout from "../components/layout/DashboardLayout";
import { Plus, Search, Filter, MapPin, Package, Clock, Zap, ArrowRight, Edit2, Trash2, Eye, ChevronDown, MoreHorizontal, Truck, Calendar } from "lucide-react";

const ALL_LOADS = [
  { id: "L-1042", from: "Mumbai", to: "Delhi", fromPin: "400001", toPin: "110001", weight: "8.5T", type: "Electronics", status: "transit", driver: "Ramesh Kumar", payment: 28000, posted: "2h ago", deadline: "Tomorrow 6 PM", distance: "1,400 km", match: 97 },
  { id: "L-1041", from: "Chennai", to: "Bangalore", fromPin: "600001", toPin: "560001", weight: "6T", type: "FMCG", status: "delivered", driver: "Suresh Mehta", payment: 8500, posted: "1d ago", deadline: "Completed", distance: "346 km", match: 94 },
  { id: "L-1040", from: "Delhi", to: "Jaipur", fromPin: "110001", toPin: "302001", weight: "12T", type: "Machinery", status: "pending", driver: null, payment: 18000, posted: "3h ago", deadline: "Tomorrow 10 AM", distance: "281 km", match: null },
  { id: "L-1039", from: "Pune", to: "Hyderabad", fromPin: "411001", toPin: "500001", weight: "5T", type: "Textiles", status: "assigned", driver: "Vikram Patel", payment: 14000, posted: "5h ago", deadline: "2 days", distance: "566 km", match: 89 },
  { id: "L-1038", from: "Mumbai", to: "Ahmedabad", fromPin: "400001", toPin: "380001", weight: "4T", type: "Pharma", status: "delivered", driver: "Ajay Singh", payment: 9500, posted: "2d ago", deadline: "Completed", distance: "524 km", match: 92 },
  { id: "L-1037", from: "Kolkata", to: "Bhubaneswar", fromPin: "700001", toPin: "751001", weight: "9T", type: "Steel", status: "transit", driver: "Mohan Das", payment: 22000, posted: "1d ago", deadline: "Tomorrow 8 PM", distance: "442 km", match: 88 },
  { id: "L-1036", from: "Bangalore", to: "Chennai", fromPin: "560001", toPin: "600001", weight: "3T", type: "Automotive Parts", status: "cancelled", driver: null, payment: 7000, posted: "3d ago", deadline: "Expired", distance: "346 km", match: null },
];

const STATUSES = ["all", "pending", "assigned", "transit", "delivered", "cancelled"];
const VEHICLE_TYPES = ["All Types", "Mini Truck", "Container", "Refrigerated Vehicle", "Heavy Truck"];
const MATERIAL_TYPES = ["General Cargo", "Electronics", "FMCG", "Machinery", "Textiles", "Pharma", "Steel", "Refrigerated", "Automotive Parts", "Hazardous"];

const StatusBadge = ({ status }) => {
  const map = {
    pending: { label: "Pending", bg: "rgba(245,158,11,0.15)", color: "#fbbf24", border: "rgba(245,158,11,0.3)" },
    assigned: { label: "Assigned", bg: "rgba(59,130,246,0.15)", color: "#60a5fa", border: "rgba(59,130,246,0.3)" },
    transit: { label: "In Transit", bg: "rgba(249,115,22,0.15)", color: "#fb923c", border: "rgba(249,115,22,0.3)" },
    delivered: { label: "Delivered", bg: "rgba(34,197,94,0.15)", color: "#4ade80", border: "rgba(34,197,94,0.3)" },
    cancelled: { label: "Cancelled", bg: "rgba(239,68,68,0.15)", color: "#f87171", border: "rgba(239,68,68,0.3)" },
  };
  const s = map[status] || map.pending;
  return (
    <span style={{ padding: "4px 12px", borderRadius: 100, fontSize: 12, fontWeight: 600, background: s.bg, color: s.color, border: `1px solid ${s.border}` }}>
      {s.label}
    </span>
  );
};

export default function LoadsPage() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("table");
  const [createModal, setCreateModal] = useState(false);
  const [selectedLoad, setSelectedLoad] = useState(null);
  const [newLoad, setNewLoad] = useState({ from: "", to: "", weight: "", type: "General Cargo", vehicleType: "Mini Truck", deadline: "", notes: "" });

  const filtered = ALL_LOADS.filter((l) => {
    const matchStatus = statusFilter === "all" || l.status === statusFilter;
    const matchSearch = l.id.toLowerCase().includes(search.toLowerCase()) || l.from.toLowerCase().includes(search.toLowerCase()) || l.to.toLowerCase().includes(search.toLowerCase()) || l.type.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const counts = STATUSES.reduce((acc, s) => {
    acc[s] = s === "all" ? ALL_LOADS.length : ALL_LOADS.filter((l) => l.status === s).length;
    return acc;
  }, {});

  return (
    <DashboardLayout title="Load Management" subtitle="Create and manage all your transportation loads">

      {/* Status filter chips */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {STATUSES.map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)}
            style={{
              padding: "7px 16px", borderRadius: 100, cursor: "pointer",
              background: statusFilter === s ? "#f97316" : "rgba(255,255,255,0.05)",
              border: `1px solid ${statusFilter === s ? "#f97316" : "rgba(255,255,255,0.1)"}`,
              color: statusFilter === s ? "white" : "#64748b",
              fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 13,
              transition: "all 0.2s", textTransform: "capitalize",
              display: "flex", alignItems: "center", gap: 6,
            }}
          >
            {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
            <span style={{
              padding: "1px 7px", borderRadius: 100, fontSize: 11,
              background: statusFilter === s ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.08)",
              color: statusFilter === s ? "white" : "#475569",
            }}>{counts[s]}</span>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 220, position: "relative" }}>
          <Search size={14} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#475569" }} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search loads, routes, types..." style={{ width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "10px 12px 10px 36px", color: "#f1f5f9", fontSize: 13, fontFamily: "'DM Sans', sans-serif", outline: "none" }} />
        </div>
        <div style={{ display: "flex", gap: 4, background: "rgba(255,255,255,0.04)", borderRadius: 8, padding: 3 }}>
          {["table", "card"].map((m) => (
            <button key={m} onClick={() => setViewMode(m)}
              style={{ padding: "6px 14px", borderRadius: 6, background: viewMode === m ? "#f97316" : "transparent", border: "none", color: viewMode === m ? "white" : "#64748b", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, transition: "all 0.2s" }}>
              {m === "table" ? "≡ Table" : "⊞ Cards"}
            </button>
          ))}
        </div>
        <button onClick={() => setCreateModal(true)} className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 18px", fontSize: 14, whiteSpace: "nowrap" }}>
          <Plus size={16} /> Create Load
        </button>
      </div>

      {/* Table view */}
      {viewMode === "table" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card" style={{ overflowX: "auto" }}>
          <table className="data-table" style={{ minWidth: 900 }}>
            <thead>
              <tr>
                <th>Load ID</th><th>Route</th><th>Type</th><th>Weight</th>
                <th>Driver</th><th>Status</th><th>Payment</th><th>AI Match</th><th>Posted</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((load) => (
                <tr key={load.id}>
                  <td><span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: "#f97316", fontWeight: 600 }}>{load.id}</span></td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                          <MapPin size={11} color="#22c55e" />
                          <span style={{ fontSize: 13, color: "#f1f5f9" }}>{load.from}</span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
                          <MapPin size={11} color="#f97316" />
                          <span style={{ fontSize: 13, color: "#94a3b8" }}>{load.to}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td><span style={{ padding: "3px 10px", borderRadius: 6, background: "rgba(255,255,255,0.06)", fontSize: 12, color: "#94a3b8" }}>{load.type}</span></td>
                  <td style={{ color: "#f1f5f9", fontSize: 13 }}>{load.weight}</td>
                  <td>
                    {load.driver
                      ? <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <div style={{ width: 24, height: 24, borderRadius: 6, background: "rgba(249,115,22,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#f97316", fontWeight: 700 }}>{load.driver[0]}</div>
                          <span style={{ fontSize: 13, color: "#f1f5f9" }}>{load.driver}</span>
                        </div>
                      : <span style={{ fontSize: 12, color: "#475569", fontStyle: "italic" }}>Unassigned</span>
                    }
                  </td>
                  <td><StatusBadge status={load.status} /></td>
                  <td><span style={{ fontSize: 14, fontWeight: 700, color: "#22c55e" }}>₹{load.payment.toLocaleString()}</span></td>
                  <td>
                    {load.match
                      ? <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                          <Zap size={12} color="#f97316" />
                          <span style={{ fontSize: 13, fontWeight: 700, color: load.match >= 95 ? "#22c55e" : load.match >= 85 ? "#f97316" : "#94a3b8" }}>{load.match}%</span>
                        </div>
                      : <span style={{ fontSize: 12, color: "#475569" }}>—</span>
                    }
                  </td>
                  <td style={{ fontSize: 12, color: "#64748b" }}>{load.posted}</td>
                  <td>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button onClick={() => setSelectedLoad(load)} style={{ padding: "5px 10px", borderRadius: 7, background: "rgba(45,91,255,0.1)", border: "none", cursor: "pointer", color: "#2d5bff", fontSize: 12 }}><Eye size={13} /></button>
                      <button style={{ padding: "5px 10px", borderRadius: 7, background: "rgba(249,115,22,0.1)", border: "none", cursor: "pointer", color: "#f97316", fontSize: 12 }}><Edit2 size={13} /></button>
                      <button style={{ padding: "5px 10px", borderRadius: 7, background: "rgba(239,68,68,0.1)", border: "none", cursor: "pointer", color: "#ef4444", fontSize: 12 }}><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div style={{ textAlign: "center", padding: "40px 20px", color: "#475569" }}>
              <Package size={40} color="#2a3a56" style={{ margin: "0 auto 12px" }} />
              <p style={{ fontSize: 15, color: "#64748b" }}>No loads match your filters</p>
            </div>
          )}
        </motion.div>
      )}

      {/* Card view */}
      {viewMode === "card" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 18 }}>
            {filtered.map((load, i) => (
              <motion.div key={load.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                style={{
                  background: "linear-gradient(135deg, rgba(26,34,53,0.9), rgba(17,24,39,0.9))",
                  border: "1px solid rgba(255,255,255,0.07)", borderRadius: 18, padding: 20,
                  cursor: "pointer", transition: "all 0.3s ease",
                }}
                whileHover={{ y: -4, boxShadow: "0 12px 40px rgba(0,0,0,0.5)" }}
                onClick={() => setSelectedLoad(load)}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 14, color: "#f97316", fontWeight: 700 }}>{load.id}</span>
                  <StatusBadge status={load.status} />
                </div>

                <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 14, background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "10px 12px" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e" }} />
                      <span style={{ fontSize: 14, fontWeight: 600, color: "#f1f5f9" }}>{load.from}</span>
                    </div>
                    <div style={{ marginLeft: 3, width: 2, height: 12, background: "rgba(255,255,255,0.2)", marginBottom: 6 }} />
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <MapPin size={8} color="#f97316" fill="#f97316" />
                      <span style={{ fontSize: 14, fontWeight: 600, color: "#f97316" }}>{load.to}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 12, color: "#64748b" }}>{load.distance}</div>
                    <ArrowRight size={18} color="#475569" style={{ marginTop: 4 }} />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 14 }}>
                  {[
                    { label: "Weight", value: load.weight },
                    { label: "Type", value: load.type },
                    { label: "Payment", value: `₹${(load.payment / 1000).toFixed(0)}K`, green: true },
                  ].map((info) => (
                    <div key={info.label} style={{ background: "rgba(255,255,255,0.04)", borderRadius: 8, padding: "8px" }}>
                      <div style={{ fontSize: 10, color: "#475569", marginBottom: 2 }}>{info.label}</div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: info.green ? "#22c55e" : "#f1f5f9", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{info.value}</div>
                    </div>
                  ))}
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    {load.driver
                      ? <><div style={{ width: 22, height: 22, borderRadius: 6, background: "rgba(249,115,22,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "#f97316", fontWeight: 700 }}>{load.driver[0]}</div>
                          <span style={{ fontSize: 12, color: "#94a3b8" }}>{load.driver}</span></>
                      : <span style={{ fontSize: 12, color: "#475569", fontStyle: "italic" }}>No driver assigned</span>}
                  </div>
                  {load.match && (
                    <div style={{ display: "flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 100, background: "rgba(249,115,22,0.1)", border: "1px solid rgba(249,115,22,0.25)" }}>
                      <Zap size={11} color="#f97316" />
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#f97316" }}>{load.match}%</span>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Create Load Modal */}
      <AnimatePresence>
        {createModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(12px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
              style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 24, padding: 36, width: "100%", maxWidth: 580 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
                <div>
                  <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 800, color: "#f1f5f9" }}>Create New Load</h3>
                  <p style={{ fontSize: 13, color: "#64748b", marginTop: 3 }}>AI will automatically find the best driver matches</p>
                </div>
                <button onClick={() => setCreateModal(false)} style={{ background: "rgba(255,255,255,0.06)", border: "none", borderRadius: 10, width: 36, height: 36, cursor: "pointer", color: "#94a3b8", fontSize: 20, display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                {[
                  { label: "Pickup City", key: "from", placeholder: "e.g. Mumbai" },
                  { label: "Delivery City", key: "to", placeholder: "e.g. Delhi" },
                  { label: "Load Weight (tonnes)", key: "weight", placeholder: "e.g. 8.5" },
                  { label: "Delivery Deadline", key: "deadline", type: "datetime-local" },
                ].map((f) => (
                  <div key={f.key}>
                    <label style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "block", marginBottom: 7, textTransform: "uppercase", letterSpacing: "0.08em" }}>{f.label}</label>
                    <input type={f.type || "text"} value={newLoad[f.key]} onChange={(e) => setNewLoad({ ...newLoad, [f.key]: e.target.value })} placeholder={f.placeholder} className="input-field" style={{ fontSize: 14 }} />
                  </div>
                ))}
                <div>
                  <label style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "block", marginBottom: 7, textTransform: "uppercase", letterSpacing: "0.08em" }}>Material Type</label>
                  <select value={newLoad.type} onChange={(e) => setNewLoad({ ...newLoad, type: e.target.value })} className="input-field" style={{ cursor: "pointer", fontSize: 14 }}>
                    {MATERIAL_TYPES.map((t) => <option key={t} value={t} style={{ background: "#1a2235" }}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "block", marginBottom: 7, textTransform: "uppercase", letterSpacing: "0.08em" }}>Vehicle Type</label>
                  <select value={newLoad.vehicleType} onChange={(e) => setNewLoad({ ...newLoad, vehicleType: e.target.value })} className="input-field" style={{ cursor: "pointer", fontSize: 14 }}>
                    {VEHICLE_TYPES.slice(1).map((t) => <option key={t} value={t} style={{ background: "#1a2235" }}>{t}</option>)}
                  </select>
                </div>
                <div style={{ gridColumn: "span 2" }}>
                  <label style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "block", marginBottom: 7, textTransform: "uppercase", letterSpacing: "0.08em" }}>Special Instructions</label>
                  <textarea value={newLoad.notes} onChange={(e) => setNewLoad({ ...newLoad, notes: e.target.value })} placeholder="Any special handling or delivery notes..." rows={2} style={{ width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "12px 14px", color: "#f1f5f9", fontSize: 14, fontFamily: "'DM Sans', sans-serif", outline: "none", resize: "none" }} />
                </div>
              </div>

              <div style={{ background: "rgba(45,91,255,0.08)", border: "1px solid rgba(45,91,255,0.2)", borderRadius: 12, padding: "12px 16px", display: "flex", alignItems: "center", gap: 10, margin: "20px 0" }}>
                <Zap size={16} color="#2d5bff" />
                <p style={{ fontSize: 13, color: "#94a3b8" }}>AI will analyze <strong style={{ color: "#2d5bff" }}>12,847 drivers</strong> and return the top 5 matches based on distance, capacity, rating & fuel efficiency.</p>
              </div>

              <div style={{ display: "flex", gap: 12 }}>
                <button onClick={() => setCreateModal(false)} className="btn-secondary" style={{ flex: 1 }}>Cancel</button>
                <button className="btn-primary" style={{ flex: 2, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  <Zap size={16} /> Post & Find AI Matches
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Load Detail Modal */}
      <AnimatePresence>
        {selectedLoad && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setSelectedLoad(null)}
            style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(12px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 24, padding: 32, width: "100%", maxWidth: 500 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
                <div>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 15, color: "#f97316", fontWeight: 700 }}>{selectedLoad.id}</span>
                  <div style={{ marginTop: 6 }}><StatusBadge status={selectedLoad.status} /></div>
                </div>
                <button onClick={() => setSelectedLoad(null)} style={{ background: "rgba(255,255,255,0.06)", border: "none", borderRadius: 10, width: 36, height: 36, cursor: "pointer", color: "#94a3b8", fontSize: 20, display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
                {[
                  { label: "From", value: selectedLoad.from }, { label: "To", value: selectedLoad.to },
                  { label: "Distance", value: selectedLoad.distance }, { label: "Weight", value: selectedLoad.weight },
                  { label: "Material", value: selectedLoad.type }, { label: "Payment", value: `₹${selectedLoad.payment.toLocaleString()}`, green: true },
                  { label: "Deadline", value: selectedLoad.deadline }, { label: "Driver", value: selectedLoad.driver || "Unassigned" },
                ].map((info) => (
                  <div key={info.label} style={{ background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: "12px 14px" }}>
                    <div style={{ fontSize: 11, color: "#475569", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.08em" }}>{info.label}</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: info.green ? "#22c55e" : "#f1f5f9" }}>{info.value}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn-secondary" style={{ flex: 1, fontSize: 13 }}>Edit Load</button>
                <button className="btn-primary" style={{ flex: 1, fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                  <Truck size={14} /> Find Driver
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
