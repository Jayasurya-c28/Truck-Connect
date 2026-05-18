import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import DashboardLayout from "../components/layout/DashboardLayout";
import Skeleton, { SkeletonCard } from "../components/ui/Skeleton";
import api from "../services/api";
import { Users, Truck, Package, DollarSign, Shield, AlertTriangle, CheckCircle, XCircle, Eye, Ban, TrendingUp, Activity, Globe, ChevronUp, ChevronDown, Search, Filter, MoreHorizontal, Zap } from "lucide-react";

const REVENUE_TREND = [
  { month: "Jan", revenue: 2800000, users: 1200 }, { month: "Feb", revenue: 3200000, users: 1450 },
  { month: "Mar", revenue: 2950000, users: 1300 }, { month: "Apr", revenue: 3800000, users: 1800 },
  { month: "May", revenue: 4200000, users: 2100 }, { month: "Jun", revenue: 4800000, users: 2400 },
  { month: "Jul", revenue: 4500000, users: 2250 }, { month: "Aug", revenue: 5200000, users: 2800 },
];

const DELIVERY_HEAT = [
  { route: "Mumbai-Delhi", count: 842, revenue: 4200000 },
  { route: "Delhi-Mumbai", count: 786, revenue: 3900000 },
  { route: "Chennai-Bangalore", count: 654, revenue: 2800000 },
  { route: "Pune-Hyderabad", count: 498, revenue: 2100000 },
  { route: "Kolkata-Patna", count: 423, revenue: 1800000 },
];

const FRAUD_ALERTS = [
  { id: "FA-042", type: "Duplicate Account", user: "driver@fake.com", severity: "high", time: "10m ago" },
  { id: "FA-041", type: "Suspicious Booking", user: "U-4783", severity: "medium", time: "1h ago" },
  { id: "FA-040", type: "Payment Anomaly", user: "U-4756", severity: "high", time: "3h ago" },
  { id: "FA-039", type: "GPS Spoofing", user: "U-4743", severity: "low", time: "5h ago" },
];

const ROLE_PIE = [
  { name: "Companies", value: 3241, color: "#2d5bff" },
  { name: "Drivers", value: 10246, color: "#f97316" },
  { name: "Admins", value: 12, color: "#ef4444" },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#1a2235", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "8px 12px" }}>
      <p style={{ fontSize: 12, color: "#94a3b8", marginBottom: 2 }}>{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ fontSize: 13, fontWeight: 600, color: p.color || "#f97316" }}>
          {p.name}: {p.name === "revenue" ? `₹${(p.value / 100000).toFixed(1)}L` : p.value}
        </p>
      ))}
    </div>
  );
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsData = await api.getDashboardStats();
        // Customize stats for admin view
        const adminStats = [
          { label: "Total Users", value: "14,287", change: "+234", up: true, icon: Users, color: "#2d5bff" },
          { label: "Gross Revenue", value: "₹4.2Cr", change: "+18%", up: true, icon: DollarSign, color: "#22c55e" },
          { label: "Active Network", value: "2,847", change: "+12%", up: true, icon: Package, color: "#f97316" },
          { label: "Security Risk", value: "12", change: "-45%", up: false, icon: Shield, color: "#ef4444" },
        ];
        setStats(adminStats);
        
        // Mock users for admin list
        setUsers([
          { id: "U-4821", name: "Ravi Logistics Pvt", role: "company", status: "active", joined: "2h ago", loads: 12, verified: true },
          { id: "U-4820", name: "Suresh Kumar", role: "driver", status: "pending", joined: "4h ago", loads: 0, verified: false },
          { id: "U-4819", name: "FastFreight Inc", role: "company", status: "active", joined: "1d ago", loads: 34, verified: true },
          { id: "U-4818", name: "Ramesh Yadav", role: "driver", status: "suspended", joined: "3d ago", loads: 8, verified: true },
          { id: "U-4817", name: "SpeedMove Corp", role: "company", status: "active", joined: "5d ago", loads: 67, verified: true },
        ]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const SeverityBadge = ({ level }) => {
    const map = { high: ["#ef4444", "rgba(239,68,68,0.1)"], medium: ["#f97316", "rgba(249,115,22,0.1)"], low: ["#f59e0b", "rgba(245,158,11,0.1)"] };
    const [color, bg] = map[level] || map.low;
    return (
      <span style={{ padding: "3px 10px", borderRadius: 100, fontSize: 11, fontWeight: 700, background: bg, color, border: `1px solid ${color}40`, textTransform: "capitalize" }}>
        {level}
      </span>
    );
  };

  return (
    <DashboardLayout title="System Administration" subtitle="Global platform control and security monitoring">

      {/* Tabs */}
      <div style={{ display: "flex", gap: 6, marginBottom: 28, background: "rgba(255,255,255,0.03)", borderRadius: 14, padding: 5, width: "fit-content", border: "1px solid rgba(255,255,255,0.05)" }}>
        {["overview", "users", "fraud", "analytics"].map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            style={{
              padding: "10px 22px", borderRadius: 10, cursor: "pointer",
              background: activeTab === tab ? "linear-gradient(135deg, #f97316, #ea6c0a)" : "transparent",
              color: activeTab === tab ? "white" : "#64748b",
              border: "none", fontFamily: "'DM Sans', sans-serif",
              fontWeight: 700, fontSize: 13,
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              textTransform: "capitalize",
              boxShadow: activeTab === tab ? "0 4px 15px rgba(249,115,22,0.3)" : "none"
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ===== OVERVIEW TAB ===== */}
      {activeTab === "overview" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20, marginBottom: 28 }}>
            {loading ? (
              [1, 2, 3, 4].map(i => <Skeleton key={i} height="120px" borderRadius="20px" />)
            ) : (
              stats.map((s, i) => (
                <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="stat-card">
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${s.color}, transparent)` }} />
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <p style={{ fontSize: 11, color: "#64748b", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700 }}>{s.label}</p>
                      <p style={{ fontFamily: "'Syne', sans-serif", fontSize: 30, fontWeight: 800, color: "#f1f5f9" }}>{s.value}</p>
                    </div>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: `${s.color}15`, display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${s.color}20` }}>
                      <s.icon size={20} color={s.color} />
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 14 }}>
                    {s.up ? <ChevronUp size={14} color="#22c55e" /> : <ChevronDown size={14} color="#ef4444" />}
                    <span style={{ fontSize: 13, color: s.up ? "#22c55e" : "#ef4444", fontWeight: 700 }}>{s.change}</span>
                    <span style={{ fontSize: 12, color: "#475569" }}>this cycle</span>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20, marginBottom: 28 }}>
            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                  <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "#f1f5f9" }}>Global Revenue Flow</h3>
                  <p style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>Total transaction volume across all roles</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 24, fontWeight: 800, fontFamily: "'Syne', sans-serif", color: "#22c55e" }}>₹5.24Cr</div>
                  <div style={{ fontSize: 12, color: "#22c55e", fontWeight: 600 }}>+24% YoY</div>
                </div>
              </div>
              {loading ? <Skeleton height="200px" /> : (
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={REVENUE_TREND}>
                    <defs>
                      <linearGradient id="revAdmin" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 100000}L`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="revenue" stroke="#22c55e" strokeWidth={2.5} fill="url(#revAdmin)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="card">
              <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "#f1f5f9", marginBottom: 20 }}>User Segmentation</h3>
              {loading ? <div style={{ height: 150, display: "flex", alignItems: "center", justifyContent: "center" }}><div className="spinner" /></div> : (
                <ResponsiveContainer width="100%" height={150}>
                  <PieChart>
                    <Pie data={ROLE_PIE} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={4} dataKey="value">
                      {ROLE_PIE.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip formatter={(v, n) => [v.toLocaleString(), n]} contentStyle={{ background: "#1a2235", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
                {ROLE_PIE.map((r) => (
                  <div key={r.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 10, height: 10, borderRadius: 3, background: r.color, boxShadow: `0 0 8px ${r.color}66` }} />
                      <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 500 }}>{r.name}</span>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#f1f5f9" }}>{r.value.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* ===== USERS TAB ===== */}
      {activeTab === "users" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
            <div style={{ flex: 1, position: "relative" }}>
              <Search size={16} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "#475569" }} />
              <input placeholder="Search entities, drivers, or organizations..." className="input-field" style={{ paddingLeft: 44, height: 46 }} />
            </div>
            <button className="btn-secondary" style={{ display: "flex", alignItems: "center", gap: 8, height: 46, padding: "0 20px" }}>
              <Filter size={16} /> Advanced Filter
            </button>
          </div>
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <table className="data-table">
              <thead>
                <tr style={{ background: "rgba(255,255,255,0.02)" }}><th>User ID</th><th>Name</th><th>Role</th><th>Status</th><th>Activity</th><th>Loads</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {loading ? (
                  [1, 2, 3, 4, 5].map(i => (
                    <tr key={i}>
                      <td><Skeleton width="60px" /></td>
                      <td><Skeleton width="140px" /></td>
                      <td><Skeleton width="80px" borderRadius="100px" /></td>
                      <td><Skeleton width="80px" borderRadius="100px" /></td>
                      <td><Skeleton width="60px" /></td>
                      <td><Skeleton width="40px" /></td>
                      <td><Skeleton width="80px" /></td>
                    </tr>
                  ))
                ) : (
                  users.map((u) => (
                    <tr key={u.id}>
                      <td><span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "#f97316", fontWeight: 700 }}>{u.id}</span></td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{ width: 30, height: 30, borderRadius: 8, background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>{u.role === "company" ? "🏢" : "🚛"}</div>
                          <span style={{ fontWeight: 600, color: "#f1f5f9" }}>{u.name}</span>
                          {u.verified && <CheckCircle size={14} color="#22c55e" />}
                        </div>
                      </td>
                      <td><span style={{ padding: "4px 12px", borderRadius: 100, fontSize: 11, fontWeight: 700, background: u.role === "company" ? "rgba(45,91,255,0.1)" : "rgba(249,115,22,0.1)", color: u.role === "company" ? "#2d5bff" : "#f97316", textTransform: "uppercase" }}>{u.role}</span></td>
                      <td><span style={{ padding: "4px 12px", borderRadius: 100, fontSize: 11, fontWeight: 700, background: u.status === "active" ? "rgba(34,197,94,0.1)" : u.status === "suspended" ? "rgba(239,68,68,0.1)" : "rgba(245,158,11,0.1)", color: u.status === "active" ? "#22c55e" : u.status === "suspended" ? "#ef4444" : "#f59e0b", textTransform: "capitalize" }}>{u.status}</span></td>
                      <td style={{ color: "#64748b", fontSize: 13 }}>{u.joined}</td>
                      <td style={{ fontWeight: 600, color: "#f1f5f9" }}>{u.loads}</td>
                      <td>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(255,255,255,0.05)", border: "none", color: "#94a3b8", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Eye size={14} /></button>
                          <button style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(239,68,68,0.1)", border: "none", color: "#ef4444", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Ban size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* ===== FRAUD TAB ===== */}
      {activeTab === "fraud" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20, marginBottom: 28 }}>
            {[
              { label: "Critical Alerts", value: "12", color: "#ef4444", icon: AlertTriangle },
              { label: "Resolved Today", value: "48", color: "#22c55e", icon: CheckCircle },
              { label: "Sanctioned Units", value: "34", color: "#f97316", icon: Shield },
            ].map((s) => (
              <div key={s.label} className="stat-card">
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${s.color}, transparent)` }} />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <p style={{ fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700 }}>{s.label}</p>
                  <s.icon size={16} color={s.color} />
                </div>
                <p style={{ fontFamily: "'Syne', sans-serif", fontSize: 36, fontWeight: 800, color: s.color, marginTop: 4 }}>{s.value}</p>
              </div>
            ))}
          </div>

          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 17, color: "#f1f5f9", display: "flex", alignItems: "center", gap: 10 }}>
                <Shield size={20} color="#ef4444" />
                Intelligent Threat Detection
              </h3>
              <div style={{ display: "flex", gap: 8, background: "rgba(255,255,255,0.03)", padding: 4, borderRadius: 8 }}>
                <button style={{ padding: "4px 12px", borderRadius: 6, background: "#ef4444", color: "white", border: "none", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>High Risk</button>
                <button style={{ padding: "4px 12px", borderRadius: 6, background: "transparent", color: "#64748b", border: "none", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>All Alerts</button>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {FRAUD_ALERTS.map((alert) => (
                <div key={alert.id} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "18px 20px", borderRadius: 16,
                  background: "rgba(239,68,68,0.04)", border: "1px solid rgba(239,68,68,0.1)",
                  transition: "transform 0.2s",
                }} onMouseEnter={e => e.currentTarget.style.transform = "scale(1.01)"} onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}>
                  <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(239,68,68,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <AlertTriangle size={22} color="#ef4444" />
                    </div>
                    <div>
                      <p style={{ fontSize: 15, fontWeight: 800, color: "#f1f5f9", marginBottom: 4 }}>{alert.type}</p>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{ fontSize: 12, color: "#64748b" }}>ID: <strong style={{ color: "#94a3b8" }}>{alert.user}</strong></span>
                        <div style={{ width: 3, height: 3, borderRadius: "50%", background: "#334155" }} />
                        <span style={{ fontSize: 12, color: "#64748b" }}>{alert.time}</span>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <SeverityBadge level={alert.severity} />
                    <button className="btn-primary" style={{ padding: "8px 20px", fontSize: 13, background: "#ef4444" }}>Investigate</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* ===== ANALYTICS TAB ===== */}
      {activeTab === "analytics" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20 }}>
            <div className="card">
              <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "#f1f5f9", marginBottom: 24 }}>System-Wide Performance</h3>
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={REVENUE_TREND}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="left" tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 100000}L`} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="#22c55e" strokeWidth={3} dot={{ r: 4, fill: "#22c55e", strokeWidth: 2, stroke: "#0a0e1a" }} activeDot={{ r: 6 }} name="revenue" />
                  <Line yAxisId="right" type="monotone" dataKey="users" stroke="#2d5bff" strokeWidth={3} dot={{ r: 4, fill: "#2d5bff", strokeWidth: 2, stroke: "#0a0e1a" }} activeDot={{ r: 6 }} name="users" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="card">
              <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "#f1f5f9", marginBottom: 20 }}>Top Revenue Corridors</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {DELIVERY_HEAT.map((r, i) => (
                  <div key={r.route}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: "#f1f5f9" }}>{r.route}</span>
                      <span style={{ fontSize: 13, fontWeight: 800, color: "#22c55e" }}>₹{(r.revenue / 100000).toFixed(1)}L</span>
                    </div>
                    <div className="progress-bar" style={{ height: 8, background: "rgba(255,255,255,0.05)" }}>
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(r.count / 842) * 100}%` }}
                        transition={{ duration: 1, delay: i * 0.1 }}
                        className="progress-fill" 
                        style={{
                          background: `linear-gradient(90deg, #22c55e, #4ade80)`,
                          boxShadow: "0 0 10px rgba(34,197,94,0.2)"
                        }} 
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </DashboardLayout>
  );
}
