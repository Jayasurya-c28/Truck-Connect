import React, { useState } from "react";
import { motion } from "framer-motion";
import { AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import DashboardLayout from "../components/layout/DashboardLayout";
import { TrendingUp, TrendingDown, Download, Calendar, Filter } from "lucide-react";

const REVENUE_DATA = [
  { month: "Jan", revenue: 185000, loads: 42, drivers: 28 }, { month: "Feb", revenue: 210000, loads: 48, drivers: 32 },
  { month: "Mar", revenue: 195000, loads: 45, drivers: 30 }, { month: "Apr", revenue: 245000, loads: 58, drivers: 38 },
  { month: "May", revenue: 280000, loads: 65, drivers: 44 }, { month: "Jun", revenue: 310000, loads: 72, drivers: 49 },
  { month: "Jul", revenue: 295000, loads: 69, drivers: 46 }, { month: "Aug", revenue: 340000, loads: 80, drivers: 55 },
];

const ROUTE_DATA = [
  { route: "Mumbai-Delhi", loads: 842, revenue: 4200000, growth: 18 },
  { route: "Chennai-BLR", loads: 654, revenue: 2800000, growth: 12 },
  { route: "Delhi-Jaipur", loads: 498, revenue: 1900000, growth: -3 },
  { route: "Pune-HYD", loads: 423, revenue: 1600000, growth: 22 },
  { route: "Kolkata-BBSR", loads: 312, revenue: 1200000, growth: 8 },
];

const VEHICLE_PERF = [
  { type: "Mini Truck", loads: 420, revenue: 1800000, efficiency: 94 },
  { type: "Heavy Truck", loads: 280, revenue: 3200000, efficiency: 87 },
  { type: "Container", loads: 190, revenue: 2800000, efficiency: 91 },
  { type: "Refrigerated", loads: 110, revenue: 1600000, efficiency: 96 },
];

const RADAR_DATA = [
  { subject: "On-time Delivery", A: 92, B: 88 },
  { subject: "Driver Rating", A: 94, B: 85 },
  { subject: "Fuel Efficiency", A: 78, B: 82 },
  { subject: "Load Accuracy", A: 96, B: 90 },
  { subject: "Safety", A: 98, B: 92 },
  { subject: "Route Optim.", A: 85, B: 79 },
];

const SUCCESS_DATA = [
  { name: "Delivered", value: 847, color: "#22c55e" },
  { name: "In Transit", value: 124, color: "#f97316" },
  { name: "Cancelled", value: 23, color: "#ef4444" },
  { name: "Pending", value: 56, color: "#f59e0b" },
];

const DAILY_FUEL = [
  { day: "Mon", fuel: 2400, optimized: 1980 }, { day: "Tue", fuel: 2200, optimized: 1850 },
  { day: "Wed", fuel: 2600, optimized: 2050 }, { day: "Thu", fuel: 2100, optimized: 1720 },
  { day: "Fri", fuel: 2800, optimized: 2200 }, { day: "Sat", fuel: 3100, optimized: 2450 },
  { day: "Sun", fuel: 1800, optimized: 1500 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#1a2235", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "10px 14px" }}>
      <p style={{ fontSize: 12, color: "#94a3b8", marginBottom: 6 }}>{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ fontSize: 13, color: p.color, fontWeight: 600, marginBottom: 2 }}>
          {p.name}: {typeof p.value === "number" && p.value > 9999 ? `₹${(p.value / 1000).toFixed(0)}K` : p.value}
        </p>
      ))}
    </div>
  );
};

const KPICard = ({ title, value, change, up, suffix = "" }) => (
  <div className="stat-card" style={{ padding: "18px 20px" }}>
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${up ? "#22c55e" : "#ef4444"}, transparent)` }} />
    <p style={{ fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>{title}</p>
    <p style={{ fontFamily: "'Syne', sans-serif", fontSize: 28, fontWeight: 800, color: "#f1f5f9", marginBottom: 6 }}>
      {value}{suffix}
    </p>
    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
      {up ? <TrendingUp size={13} color="#22c55e" /> : <TrendingDown size={13} color="#ef4444" />}
      <span style={{ fontSize: 12, color: up ? "#22c55e" : "#ef4444", fontWeight: 600 }}>{change}</span>
      <span style={{ fontSize: 11, color: "#475569" }}>vs last month</span>
    </div>
  </div>
);

export default function Analytics() {
  const [dateRange, setDateRange] = useState("8M");

  return (
    <DashboardLayout title="Analytics Dashboard" subtitle="Deep insights into your logistics performance">

      {/* Controls */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", gap: 4, background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: 3 }}>
          {["7D", "1M", "3M", "8M", "1Y"].map((r) => (
            <button key={r} onClick={() => setDateRange(r)}
              style={{
                padding: "6px 14px", borderRadius: 7, cursor: "pointer",
                background: dateRange === r ? "#f97316" : "transparent",
                color: dateRange === r ? "white" : "#64748b",
                border: "none", fontFamily: "'DM Sans', sans-serif",
                fontWeight: 600, fontSize: 13, transition: "all 0.2s",
              }}>{r}</button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button style={{ display: "flex", alignItems: "center", gap: 7, padding: "8px 16px", borderRadius: 10, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#94a3b8", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>
            <Download size={14} /> Export CSV
          </button>
          <button style={{ display: "flex", alignItems: "center", gap: 7, padding: "8px 16px", borderRadius: 10, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#94a3b8", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>
            <Filter size={14} /> Filter
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 16, marginBottom: 24 }}>
        <KPICard title="Total Revenue" value="₹34.2L" change="+18%" up />
        <KPICard title="Loads Completed" value="1,050" change="+12%" up />
        <KPICard title="Success Rate" value="97.8" suffix="%" change="+2.1%" up />
        <KPICard title="Avg Delivery" value="18.4" suffix="h" change="-8%" up />
        <KPICard title="Fuel Cost" value="₹8.6L" change="-14%" up />
      </div>

      {/* Revenue + Loads chart */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20, marginBottom: 20 }}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "#f1f5f9" }}>Revenue & Load Volume</h3>
            <div style={{ display: "flex", gap: 16 }}>
              {[{ color: "#f97316", label: "Revenue" }, { color: "#2d5bff", label: "Loads" }].map((l) => (
                <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 10, height: 2, background: l.color, borderRadius: 1 }} />
                  <span style={{ fontSize: 12, color: "#64748b" }}>{l.label}</span>
                </div>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={REVENUE_DATA}>
              <defs>
                <linearGradient id="gr1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gr2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2d5bff" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#2d5bff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="l" tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}K`} />
              <YAxis yAxisId="r" orientation="right" tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area yAxisId="l" type="monotone" dataKey="revenue" name="revenue" stroke="#f97316" strokeWidth={2.5} fill="url(#gr1)" dot={false} />
              <Area yAxisId="r" type="monotone" dataKey="loads" name="loads" stroke="#2d5bff" strokeWidth={2} fill="url(#gr2)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="card">
          <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "#f1f5f9", marginBottom: 16 }}>Delivery Status</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={SUCCESS_DATA} cx="50%" cy="50%" innerRadius={40} outerRadius={68} paddingAngle={3} dataKey="value">
                {SUCCESS_DATA.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip formatter={(v, n) => [v, n]} contentStyle={{ background: "#1a2235", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10 }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
            {SUCCESS_DATA.map((s) => (
              <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: s.color }} />
                <span style={{ fontSize: 11, color: "#64748b" }}>{s.name} ({s.value})</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Top routes + Fuel chart */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="card">
          <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "#f1f5f9", marginBottom: 20 }}>Top Routes Performance</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={ROUTE_DATA} layout="vertical" barSize={16}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: "#475569" }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="route" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={90} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="loads" name="Loads" fill="url(#routeGrad)" radius={[0, 6, 6, 0]} />
              <defs>
                <linearGradient id="routeGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#f97316" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#f97316" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "#f1f5f9" }}>Fuel Optimization</h3>
            <div style={{ padding: "4px 10px", borderRadius: 100, background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)", fontSize: 12, color: "#22c55e", fontWeight: 600 }}>
              -21% Saved
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={DAILY_FUEL} barGap={3}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}L`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="fuel" name="Actual" fill="rgba(239,68,68,0.5)" radius={[4, 4, 0, 0]} barSize={14} />
              <Bar dataKey="optimized" name="Optimized" fill="#22c55e" radius={[4, 4, 0, 0]} barSize={14} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Vehicle performance + Radar */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="card">
          <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "#f1f5f9", marginBottom: 18 }}>Vehicle Type Performance</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {VEHICLE_PERF.map((v) => (
              <div key={v.type}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <div>
                    <span style={{ fontSize: 14, fontWeight: 600, color: "#f1f5f9" }}>{v.type}</span>
                    <span style={{ fontSize: 12, color: "#64748b", marginLeft: 10 }}>{v.loads} loads</span>
                  </div>
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <span style={{ fontSize: 13, color: "#22c55e", fontWeight: 600 }}>₹{(v.revenue / 100000).toFixed(1)}L</span>
                    <span style={{ fontSize: 12, padding: "2px 8px", borderRadius: 6, background: "rgba(249,115,22,0.1)", color: "#f97316" }}>
                      {v.efficiency}%
                    </span>
                  </div>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${v.efficiency}%` }} />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="card">
          <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "#f1f5f9", marginBottom: 8 }}>Performance Radar</h3>
          <p style={{ fontSize: 12, color: "#64748b", marginBottom: 12 }}>Your fleet vs industry average</p>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={RADAR_DATA}>
              <PolarGrid stroke="rgba(255,255,255,0.08)" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: "#64748b" }} />
              <Radar name="Your Fleet" dataKey="A" stroke="#f97316" fill="#f97316" fillOpacity={0.15} strokeWidth={2} />
              <Radar name="Industry Avg" dataKey="B" stroke="#2d5bff" fill="#2d5bff" fillOpacity={0.1} strokeWidth={2} />
              <Tooltip contentStyle={{ background: "#1a2235", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10 }} />
              <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
