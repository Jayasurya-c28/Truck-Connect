import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import DashboardLayout from "../components/layout/DashboardLayout";
import Skeleton, { SkeletonCard } from "../components/ui/Skeleton";
import api from "../services/api";
import { Package, Truck, TrendingUp, Clock, Plus, ArrowRight, MapPin, CheckCircle, AlertCircle, MoreHorizontal, Star, Zap, ChevronUp, ChevronDown } from "lucide-react";

const STATUS_DATA = [
  { name: "Delivered", value: 58, color: "#22c55e" },
  { name: "In Transit", value: 24, color: "#f97316" },
  { name: "Assigned", value: 12, color: "#2d5bff" },
  { name: "Pending", value: 6, color: "#f59e0b" },
];

const StatusBadge = ({ status }) => {
  const map = {
    pending: { label: "Pending", class: "badge-pending" },
    assigned: { label: "Assigned", class: "badge-assigned" },
    transit: { label: "In Transit", class: "badge-transit" },
    delivered: { label: "Delivered", class: "badge-delivered" },
    cancelled: { label: "Cancelled", class: "badge-cancelled" },
  };
  const { label, class: cls } = map[status] || map.pending;
  return (
    <span className={cls} style={{ padding: "4px 10px", borderRadius: 100, fontSize: 12, fontWeight: 600 }}>
      {label}
    </span>
  );
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#1a2235", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "10px 14px" }}>
      <p style={{ fontSize: 13, color: "#94a3b8", marginBottom: 4 }}>{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ fontSize: 14, fontWeight: 600, color: p.color }}>
          {p.name === "revenue" ? `₹${(p.value / 1000).toFixed(0)}K` : p.value}
        </p>
      ))}
    </div>
  );
};

export default function CompanyDashboard() {
  const [stats, setStats] = useState([]);
  const [loads, setLoads] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createModal, setCreateModal] = useState(false);
  const [newLoad, setNewLoad] = useState({ from: "", to: "", weight: "", type: "General Cargo", deadline: "" });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, loadsRes, revenueRes] = await Promise.all([
          api.getDashboardStats(),
          api.getLoads(),
          api.getRevenueTrend()
        ]);
        setStats(statsRes);
        setLoads(loadsRes);
        setRevenueData(revenueRes);
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <DashboardLayout title="Company Overview" subtitle="Real-time logistics intelligence and fleet management">

      {/* Top stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20, marginBottom: 28 }}>
        {loading ? (
          [1, 2, 3, 4].map(i => <Skeleton key={i} height="120px" borderRadius="20px" />)
        ) : (
          stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="stat-card"
            >
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${stat.color}, transparent)` }} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <p style={{ fontSize: 12, color: "#64748b", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.08em" }}>{stat.label}</p>
                  <p style={{ fontFamily: "'Syne', sans-serif", fontSize: 32, fontWeight: 800, color: "#f1f5f9", lineHeight: 1 }}>{stat.value}</p>
                </div>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: stat.bg, display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${stat.color}20` }}>
                  {stat.label.includes("Load") ? <Package size={20} color={stat.color} /> : stat.label.includes("Driver") ? <Truck size={20} color={stat.color} /> : <MapPin size={20} color={stat.color} />}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 12 }}>
                {stat.up ? <ChevronUp size={14} color="#22c55e" /> : <ChevronDown size={14} color="#ef4444" />}
                <span style={{ fontSize: 13, color: stat.up ? "#22c55e" : "#ef4444", fontWeight: 600 }}>{stat.change}</span>
                <span style={{ fontSize: 12, color: "#475569" }}>vs last month</span>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Charts row */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20, marginBottom: 28 }}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <div>
              <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "#f1f5f9" }}>Revenue Analytics</h3>
              <p style={{ fontSize: 12, color: "#64748b", marginTop: 3 }}>AI-predicted growth vs actual revenue</p>
            </div>
            {loading ? <Skeleton width="80px" height="24px" /> : (
              <div style={{ fontSize: 22, fontWeight: 800, fontFamily: "'Syne', sans-serif", color: "#f97316" }}>
                ₹3.4L <span style={{ fontSize: 13, color: "#22c55e", fontWeight: 500 }}>↑ 18%</span>
              </div>
            )}
          </div>
          {loading ? <Skeleton height="200px" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}K`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" stroke="#f97316" strokeWidth={2.5} fill="url(#revGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="card">
          <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "#f1f5f9", marginBottom: 20 }}>Load Distribution</h3>
          {loading ? <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: 160 }}><div className="spinner" /></div> : (
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={STATUS_DATA} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                  {STATUS_DATA.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(v, n) => [v, n]} contentStyle={{ background: "#1a2235", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
            {STATUS_DATA.map((s) => (
              <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: s.color }} />
                <span style={{ fontSize: 11, color: "#64748b" }}>{s.name}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent loads */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 20, marginBottom: 28 }}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "#f1f5f9" }}>Active Shipments</h3>
            <div style={{ display: "flex", gap: 10 }}>
              <Link to="/loads" style={{ textDecoration: "none" }}>
                <button style={{ fontSize: 13, color: "#f97316", background: "none", border: "none", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", display: "flex", alignItems: "center", gap: 4 }}>
                  View Network <ArrowRight size={14} />
                </button>
              </Link>
              <button onClick={() => setCreateModal(true)} className="btn-primary" style={{ padding: "8px 14px", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
                <Plus size={14} /> Create Load
              </button>
            </div>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Load ID</th><th>Origin & Destination</th><th>Weight</th><th>Driver</th><th>Status</th><th>ETA</th><th>AI Confidence</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [1, 2, 3, 4].map(i => (
                    <tr key={i}>
                      <td><Skeleton width="60px" /></td>
                      <td><Skeleton width="150px" /></td>
                      <td><Skeleton width="40px" /></td>
                      <td><Skeleton width="80px" /></td>
                      <td><Skeleton width="70px" borderRadius="100px" /></td>
                      <td><Skeleton width="60px" /></td>
                      <td><Skeleton width="40px" /></td>
                    </tr>
                  ))
                ) : (
                  loads.map((load) => (
                    <tr key={load.id}>
                      <td><span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: "#f97316", fontWeight: 700 }}>{load.id}</span></td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ color: "#f1f5f9", fontWeight: 500 }}>{load.from}</span>
                          <ArrowRight size={12} color="#475569" />
                          <span style={{ color: "#f97316", fontWeight: 600 }}>{load.to}</span>
                        </div>
                      </td>
                      <td><span style={{ fontSize: 13, color: "#94a3b8" }}>{load.weight}</span></td>
                      <td><span style={{ color: load.driver === "Pending" ? "#64748b" : "#f1f5f9", fontWeight: 500 }}>{load.driver}</span></td>
                      <td><StatusBadge status={load.status} /></td>
                      <td><span style={{ fontSize: 13, color: "#94a3b8" }}>{load.eta}</span></td>
                      <td>
                        {load.score ? (
                          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                            <Zap size={12} color="#f97316" />
                            <span style={{ fontSize: 13, fontWeight: 700, color: "#f97316" }}>{load.score}%</span>
                          </div>
                        ) : <span style={{ color: "#475569" }}>—</span>}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>

      {/* AI Intelligence banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5 }}
        style={{
          background: "linear-gradient(135deg, rgba(45,91,255,0.1), rgba(249,115,22,0.05))",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(45,91,255,0.2)",
          borderRadius: 24, padding: "24px 28px",
          display: "flex", justifyContent: "space-between", alignItems: "center",
          gap: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: "rgba(45,91,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 20px rgba(45,91,255,0.2)" }}>
            <Zap size={24} color="#2d5bff" />
          </div>
          <div>
            <h4 style={{ fontFamily: "'Syne', sans-serif", fontSize: 17, fontWeight: 800, color: "#f1f5f9", marginBottom: 4 }}>Fleet Optimization Available</h4>
            <p style={{ fontSize: 14, color: "#64748b", maxWidth: 600 }}>AI analysis suggests rerouting 4 trucks near Pune to avoid heavy traffic. Estimated fuel savings: <strong style={{ color: "#22c55e" }}>₹12,400</strong>.</p>
          </div>
        </div>
        <button className="btn-primary" style={{ padding: "12px 24px" }}>Apply Optimizations</button>
      </motion.div>

      {/* Create Load Modal */}
      {createModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(12px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 28, padding: 36, width: "100%", maxWidth: 540, boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
              <div>
                <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 800, color: "#f1f5f9" }}>New Shipment</h3>
                <p style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>Define your load requirements for AI matching</p>
              </div>
              <button onClick={() => setCreateModal(false)} style={{ background: "rgba(255,255,255,0.05)", border: "none", color: "#64748b", cursor: "pointer", width: 32, height: 32, borderRadius: 8, fontSize: 20, display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              {[
                { label: "Origin", key: "from", placeholder: "e.g. Mumbai" },
                { label: "Destination", key: "to", placeholder: "e.g. Delhi" },
                { label: "Weight (tonnes)", key: "weight", placeholder: "e.g. 15.5" },
                { label: "Delivery By", key: "deadline", type: "datetime-local" },
              ].map((f) => (
                <div key={f.key}>
                  <label style={{ fontSize: 11, color: "#94a3b8", fontWeight: 700, display: "block", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>{f.label}</label>
                  <input
                    type={f.type || "text"}
                    value={newLoad[f.key]}
                    onChange={(e) => setNewLoad({ ...newLoad, [f.key]: e.target.value })}
                    placeholder={f.placeholder}
                    className="input-field"
                  />
                </div>
              ))}
              <div style={{ gridColumn: "span 2" }}>
                <label style={{ fontSize: 11, color: "#94a3b8", fontWeight: 700, display: "block", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>Material Category</label>
                <select value={newLoad.type} onChange={(e) => setNewLoad({ ...newLoad, type: e.target.value })} className="input-field" style={{ cursor: "pointer" }}>
                  {["General Cargo", "Refrigerated", "Hazardous", "Fragile", "Heavy Machinery", "Electronics"].map((t) => (
                    <option key={t} value={t} style={{ background: "#1a2235" }}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 32 }}>
              <button onClick={() => setCreateModal(false)} className="btn-secondary" style={{ flex: 1 }}>Discard</button>
              <button className="btn-primary" style={{ flex: 2, display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
                <Zap size={18} /> Smart Matching
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </DashboardLayout>
  );
}
