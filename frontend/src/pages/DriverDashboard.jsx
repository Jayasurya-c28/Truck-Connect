import React, { useState } from "react";
import { motion } from "framer-motion";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import DashboardLayout from "../components/layout/DashboardLayout";
import { Truck, MapPin, DollarSign, Star, CheckCircle, Clock, ArrowRight, Navigation, Package, Zap, Bell, ChevronUp, ToggleLeft, ToggleRight, AlertTriangle } from "lucide-react";

const EARNINGS_DATA = [
  { day: "Mon", amount: 3200 }, { day: "Tue", amount: 4100 },
  { day: "Wed", amount: 2800 }, { day: "Thu", amount: 5200 },
  { day: "Fri", amount: 4800 }, { day: "Sat", amount: 6100 },
  { day: "Sun", amount: 3500 },
];

const WEEKLY_DATA = [
  { week: "W1", loads: 8, earnings: 22000 }, { week: "W2", loads: 11, earnings: 28000 },
  { week: "W3", loads: 9, earnings: 25000 }, { week: "W4", loads: 14, earnings: 36000 },
];

const AVAILABLE_LOADS = [
  { id: "L-1043", from: "Mumbai", to: "Pune", weight: "6T", type: "Electronics", payment: "₹8,500", distance: "148 km", match: 98, deadline: "3h" },
  { id: "L-1044", from: "Thane", to: "Nashik", weight: "4.5T", type: "FMCG", payment: "₹6,200", distance: "175 km", match: 94, deadline: "5h" },
  { id: "L-1045", from: "Mumbai", to: "Aurangabad", weight: "8T", type: "General", payment: "₹11,000", distance: "335 km", match: 87, deadline: "8h" },
  { id: "L-1046", from: "Pune", to: "Kolhapur", weight: "5T", type: "Textiles", payment: "₹7,800", distance: "228 km", match: 82, deadline: "Tomorrow" },
];

const ACTIVE_LOAD = {
  id: "L-1041", from: "Mumbai", to: "Delhi", weight: "12T",
  company: "BlueStar Corp", payment: "₹28,000",
  status: "transit", progress: 65,
  eta: "14h 30m", distance_rem: "842 km",
  checkpoints: [
    { name: "Mumbai", done: true },
    { name: "Surat", done: true },
    { name: "Ahmedabad", done: true },
    { name: "Jaipur", done: false },
    { name: "Delhi", done: false },
  ],
};

const NOTIFICATIONS = [
  { type: "load", msg: "New AI-matched load available — 98% match score!", time: "2m ago", icon: "⚡" },
  { type: "payment", msg: "Payment of ₹8,500 received for Load L-1038", time: "1h ago", icon: "💰" },
  { type: "review", msg: "BlueStar Corp gave you ⭐⭐⭐⭐⭐ rating!", time: "3h ago", icon: "🌟" },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#1a2235", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "8px 12px" }}>
      <p style={{ fontSize: 12, color: "#94a3b8", marginBottom: 2 }}>{label}</p>
      <p style={{ fontSize: 14, fontWeight: 600, color: "#f97316" }}>
        {payload[0].name === "amount" || payload[0].name === "earnings"
          ? `₹${payload[0].value.toLocaleString()}`
          : payload[0].value}
      </p>
    </div>
  );
};

export default function DriverDashboard() {
  const [available, setAvailable] = useState(true);
  const [acceptedLoad, setAcceptedLoad] = useState(null);

  const MatchBadge = ({ score }) => (
    <div style={{
      display: "flex", alignItems: "center", gap: 4,
      padding: "3px 10px", borderRadius: 100,
      background: score >= 95 ? "rgba(34,197,94,0.1)" : score >= 85 ? "rgba(249,115,22,0.1)" : "rgba(100,116,139,0.1)",
      border: `1px solid ${score >= 95 ? "rgba(34,197,94,0.3)" : score >= 85 ? "rgba(249,115,22,0.3)" : "rgba(100,116,139,0.2)"}`,
    }}>
      <Zap size={10} color={score >= 95 ? "#22c55e" : score >= 85 ? "#f97316" : "#64748b"} />
      <span style={{ fontSize: 11, fontWeight: 700, color: score >= 95 ? "#22c55e" : score >= 85 ? "#f97316" : "#64748b" }}>
        {score}%
      </span>
    </div>
  );

  return (
    <DashboardLayout title="Driver Dashboard" subtitle="Manage your loads and track earnings">

      {/* Availability Toggle */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: available ? "rgba(34,197,94,0.08)" : "rgba(239,68,68,0.08)",
          border: `1px solid ${available ? "rgba(34,197,94,0.25)" : "rgba(239,68,68,0.2)"}`,
          borderRadius: 16, padding: "14px 20px", marginBottom: 24,
          flexWrap: "wrap", gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 10, height: 10, borderRadius: 5,
            background: available ? "#22c55e" : "#ef4444",
            boxShadow: `0 0 10px ${available ? "#22c55e" : "#ef4444"}`,
            animation: available ? "pulse 2s ease-in-out infinite" : "none",
          }} />
          <div>
            <p style={{ fontSize: 15, fontWeight: 600, color: "#f1f5f9" }}>
              {available ? "You are Available for Loads" : "You are Currently Offline"}
            </p>
            <p style={{ fontSize: 12, color: "#64748b" }}>
              {available ? "AI is matching suitable loads to your vehicle" : "Toggle to start receiving load requests"}
            </p>
          </div>
        </div>
        <button
          onClick={() => setAvailable(!available)}
          style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "8px 18px", borderRadius: 10,
            background: available ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.15)",
            border: `1px solid ${available ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}`,
            color: available ? "#22c55e" : "#ef4444",
            cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 14,
          }}
        >
          {available ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
          {available ? "Go Offline" : "Go Online"}
        </button>
      </motion.div>

      {/* Stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 18, marginBottom: 24 }}>
        {[
          { label: "Today's Earnings", value: "₹6,100", sub: "+28% vs yesterday", icon: DollarSign, color: "#22c55e" },
          { label: "Monthly Earnings", value: "₹1.1L", sub: "28 loads this month", icon: Truck, color: "#f97316" },
          { label: "Driver Rating", value: "4.9 ★", sub: "From 186 reviews", icon: Star, color: "#f59e0b" },
          { label: "Completion Rate", value: "98.2%", sub: "247 total deliveries", icon: CheckCircle, color: "#2d5bff" },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="stat-card">
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${s.color}, transparent)` }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <p style={{ fontSize: 11, color: "#64748b", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.08em" }}>{s.label}</p>
                <p style={{ fontFamily: "'Syne', sans-serif", fontSize: 26, fontWeight: 800, color: "#f1f5f9" }}>{s.value}</p>
              </div>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: `${s.color}15`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <s.icon size={18} color={s.color} />
              </div>
            </div>
            <p style={{ fontSize: 12, color: "#64748b", marginTop: 8 }}>{s.sub}</p>
          </motion.div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20, marginBottom: 24 }}>
        {/* Active Load */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "#f1f5f9" }}>Active Load</h3>
            <span className="badge-transit" style={{ padding: "4px 12px", borderRadius: 100, fontSize: 12, fontWeight: 600 }}>In Transit</span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 24 }}>
            {[
              { label: "Load ID", value: ACTIVE_LOAD.id, mono: true },
              { label: "Company", value: ACTIVE_LOAD.company },
              { label: "Payment", value: ACTIVE_LOAD.payment, color: "#22c55e" },
              { label: "Weight", value: ACTIVE_LOAD.weight },
              { label: "ETA", value: ACTIVE_LOAD.eta, icon: Clock },
              { label: "Distance Left", value: ACTIVE_LOAD.distance_rem },
            ].map((info) => (
              <div key={info.label} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "10px 12px" }}>
                <p style={{ fontSize: 11, color: "#475569", marginBottom: 4 }}>{info.label}</p>
                <p style={{
                  fontSize: 14, fontWeight: 600,
                  color: info.color || "#f1f5f9",
                  fontFamily: info.mono ? "'JetBrains Mono', monospace" : "inherit",
                }}>{info.value}</p>
              </div>
            ))}
          </div>

          {/* Route progress */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: "#f1f5f9" }}>{ACTIVE_LOAD.from} → {ACTIVE_LOAD.to}</span>
              <span style={{ fontSize: 13, color: "#f97316", fontWeight: 600 }}>{ACTIVE_LOAD.progress}%</span>
            </div>
            <div className="progress-bar" style={{ marginBottom: 16 }}>
              <div className="progress-fill" style={{ width: `${ACTIVE_LOAD.progress}%` }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              {ACTIVE_LOAD.checkpoints.map((cp, i) => (
                <div key={cp.name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: "50%",
                    background: cp.done ? "#22c55e" : "rgba(255,255,255,0.08)",
                    border: cp.done ? "none" : "2px solid rgba(255,255,255,0.1)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 12,
                  }}>
                    {cp.done ? <CheckCircle size={14} color="white" fill="white" /> : <div style={{ width: 6, height: 6, borderRadius: 3, background: "#475569" }} />}
                  </div>
                  <span style={{ fontSize: 10, color: cp.done ? "#22c55e" : "#475569" }}>{cp.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
            <button className="btn-primary" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "10px 16px", fontSize: 14 }}>
              <Navigation size={16} /> Open Navigation
            </button>
            <button style={{
              flex: 1, padding: "10px 16px", borderRadius: 10,
              background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)",
              color: "#22c55e", cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
              fontWeight: 600, fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            }}>
              <CheckCircle size={16} /> Mark Delivered
            </button>
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "#f1f5f9" }}>Notifications</h3>
            <div style={{ position: "relative" }}>
              <Bell size={16} color="#64748b" />
              <div style={{ position: "absolute", top: -4, right: -4, width: 8, height: 8, background: "#f97316", borderRadius: 4 }} />
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {NOTIFICATIONS.map((n, i) => (
              <div key={i} style={{
                padding: "12px", borderRadius: 12,
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.05)",
                display: "flex", gap: 10,
              }}>
                <div style={{ fontSize: 22, flexShrink: 0 }}>{n.icon}</div>
                <div>
                  <p style={{ fontSize: 13, color: "#cbd5e1", lineHeight: 1.5 }}>{n.msg}</p>
                  <p style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>{n.time}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Available loads + Earnings chart */}
      <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 20 }}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <div>
              <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "#f1f5f9" }}>AI-Matched Loads</h3>
              <p style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>Ranked by compatibility score</p>
            </div>
            <div style={{
              padding: "5px 12px", borderRadius: 100,
              background: "rgba(249,115,22,0.1)", border: "1px solid rgba(249,115,22,0.25)",
              fontSize: 12, color: "#f97316", fontWeight: 600,
            }}>
              4 Matches
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {AVAILABLE_LOADS.map((load) => (
              <div key={load.id} style={{
                padding: "16px", borderRadius: 14,
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.05)",
                transition: "all 0.2s ease",
              }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(249,115,22,0.3)"; e.currentTarget.style.background = "rgba(249,115,22,0.04)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)"; e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: "#f97316" }}>{load.id}</span>
                      <MatchBadge score={load.match} />
                      <span style={{
                        padding: "2px 8px", borderRadius: 6,
                        background: "rgba(255,255,255,0.06)", fontSize: 11, color: "#64748b",
                      }}>{load.type}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <MapPin size={13} color="#64748b" />
                      <span style={{ fontSize: 14, fontWeight: 500, color: "#f1f5f9" }}>{load.from}</span>
                      <ArrowRight size={12} color="#475569" />
                      <span style={{ fontSize: 14, fontWeight: 500, color: "#f1f5f9" }}>{load.to}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 18, fontWeight: 800, color: "#22c55e", fontFamily: "'Syne', sans-serif" }}>{load.payment}</div>
                    <div style={{ fontSize: 11, color: "#475569" }}>{load.distance}</div>
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", gap: 16 }}>
                    <span style={{ fontSize: 12, color: "#64748b" }}><Package size={12} style={{ display: "inline", marginRight: 4 }} />{load.weight}</span>
                    <span style={{ fontSize: 12, color: "#64748b" }}><Clock size={12} style={{ display: "inline", marginRight: 4 }} />Deadline: {load.deadline}</span>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button style={{
                      padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600,
                      background: "transparent", border: "1px solid rgba(255,255,255,0.1)",
                      color: "#94a3b8", cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                    }}>Decline</button>
                    <button className="btn-primary" style={{ padding: "6px 14px", fontSize: 12 }}>
                      Accept Load
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Earnings chart */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }} className="card">
          <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "#f1f5f9", marginBottom: 4 }}>Weekly Earnings</h3>
          <p style={{ fontSize: 12, color: "#64748b", marginBottom: 20 }}>This week's daily breakdown</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={EARNINGS_DATA} barSize={20}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}K`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="amount" fill="url(#barGrad)" radius={[6, 6, 0, 0]} />
              <defs>
                <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f97316" />
                  <stop offset="100%" stopColor="#f97316" stopOpacity={0.4} />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>

          <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 16, marginTop: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <span style={{ fontSize: 13, color: "#64748b" }}>Week Total</span>
              <span style={{ fontSize: 15, fontWeight: 700, color: "#22c55e" }}>₹29,700</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <span style={{ fontSize: 13, color: "#64748b" }}>Loads Completed</span>
              <span style={{ fontSize: 15, fontWeight: 700, color: "#f1f5f9" }}>7</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontSize: 13, color: "#64748b" }}>Avg per Load</span>
              <span style={{ fontSize: 15, fontWeight: 700, color: "#f97316" }}>₹4,243</span>
            </div>
          </div>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
