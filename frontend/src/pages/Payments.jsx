import React, { useState } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "../components/layout/DashboardLayout";
import { CreditCard, ArrowUpRight, ArrowDownLeft, Download, Filter, Search, CheckCircle, Clock, XCircle, DollarSign, TrendingUp, Wallet, FileText } from "lucide-react";

const TRANSACTIONS = [
  { id: "PAY-8821", load: "L-1041", party: "BlueStar Corp", amount: 28000, type: "received", status: "completed", date: "Today, 10:45 AM", method: "Razorpay" },
  { id: "PAY-8820", load: "L-1038", party: "Suresh Mehta", amount: 8500, type: "paid", status: "completed", date: "Today, 09:12 AM", method: "Stripe" },
  { id: "PAY-8819", load: "L-1035", party: "FastFreight Inc", amount: 42000, type: "received", status: "pending", date: "Yesterday, 6:30 PM", method: "Bank Transfer" },
  { id: "PAY-8818", load: "L-1033", party: "Ramesh Kumar", amount: 12500, type: "paid", status: "completed", date: "Yesterday, 3:15 PM", method: "UPI" },
  { id: "PAY-8817", load: "L-1030", party: "SpeedMove Corp", amount: 35000, type: "received", status: "completed", date: "2 days ago", method: "Razorpay" },
  { id: "PAY-8816", load: "L-1028", party: "Vikram Patel", amount: 9800, type: "paid", status: "failed", date: "2 days ago", method: "Stripe" },
  { id: "PAY-8815", load: "L-1025", party: "LogiPack Ltd", amount: 58000, type: "received", status: "completed", date: "3 days ago", method: "Bank Transfer" },
];

const PAYMENT_METHODS = [
  { name: "Razorpay", icon: "💳", connected: true, default: true },
  { name: "Stripe", icon: "🔷", connected: true, default: false },
  { name: "PayPal", icon: "🅿️", connected: false, default: false },
];

export default function PaymentsPage() {
  const [activeTab, setActiveTab] = useState("transactions");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const filtered = TRANSACTIONS.filter((t) => {
    const matchSearch = t.id.toLowerCase().includes(search.toLowerCase()) || t.party.toLowerCase().includes(search.toLowerCase()) || t.load.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || t.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const totalReceived = TRANSACTIONS.filter((t) => t.type === "received" && t.status === "completed").reduce((s, t) => s + t.amount, 0);
  const totalPaid = TRANSACTIONS.filter((t) => t.type === "paid" && t.status === "completed").reduce((s, t) => s + t.amount, 0);
  const pending = TRANSACTIONS.filter((t) => t.status === "pending").reduce((s, t) => s + t.amount, 0);

  const StatusIcon = ({ status }) => {
    if (status === "completed") return <CheckCircle size={14} color="#22c55e" />;
    if (status === "pending") return <Clock size={14} color="#f59e0b" />;
    return <XCircle size={14} color="#ef4444" />;
  };

  return (
    <DashboardLayout title="Payments" subtitle="Transaction history and payment management">

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 18, marginBottom: 24 }}>
        {[
          { label: "Total Received", value: `₹${(totalReceived / 1000).toFixed(0)}K`, icon: ArrowDownLeft, color: "#22c55e", bg: "rgba(34,197,94,0.1)" },
          { label: "Total Paid Out", value: `₹${(totalPaid / 1000).toFixed(0)}K`, icon: ArrowUpRight, color: "#ef4444", bg: "rgba(239,68,68,0.1)" },
          { label: "Pending", value: `₹${(pending / 1000).toFixed(0)}K`, icon: Clock, color: "#f59e0b", bg: "rgba(245,158,11,0.1)" },
          { label: "Net Balance", value: `₹${((totalReceived - totalPaid) / 1000).toFixed(0)}K`, icon: Wallet, color: "#f97316", bg: "rgba(249,115,22,0.1)" },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="stat-card">
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${s.color}, transparent)` }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <p style={{ fontSize: 11, color: "#64748b", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.08em" }}>{s.label}</p>
                <p style={{ fontFamily: "'Syne', sans-serif", fontSize: 28, fontWeight: 800, color: "#f1f5f9" }}>{s.value}</p>
              </div>
              <div style={{ width: 42, height: 42, borderRadius: 11, background: s.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <s.icon size={19} color={s.color} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 20, background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: 3, width: "fit-content" }}>
        {["transactions", "methods", "invoices"].map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            style={{ padding: "7px 16px", borderRadius: 7, cursor: "pointer", background: activeTab === tab ? "#f97316" : "transparent", color: activeTab === tab ? "white" : "#64748b", border: "none", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 13, transition: "all 0.2s", textTransform: "capitalize" }}>
            {tab}
          </button>
        ))}
      </div>

      {/* Transactions tab */}
      {activeTab === "transactions" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
          <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 200, position: "relative" }}>
              <Search size={14} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#475569" }} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search transactions..." style={{ width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "9px 12px 9px 34px", color: "#f1f5f9", fontSize: 13, fontFamily: "'DM Sans', sans-serif", outline: "none" }} />
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {["all", "completed", "pending", "failed"].map((f) => (
                <button key={f} onClick={() => setFilterStatus(f)}
                  style={{ padding: "8px 14px", borderRadius: 8, cursor: "pointer", border: `1px solid ${filterStatus === f ? "#f97316" : "rgba(255,255,255,0.1)"}`, background: filterStatus === f ? "rgba(249,115,22,0.1)" : "transparent", color: filterStatus === f ? "#f97316" : "#64748b", fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 500, textTransform: "capitalize", transition: "all 0.2s" }}>
                  {f}
                </button>
              ))}
            </div>
            <button style={{ display: "flex", alignItems: "center", gap: 7, padding: "8px 16px", borderRadius: 10, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#94a3b8", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>
              <Download size={14} /> Export
            </button>
          </div>

          <table className="data-table">
            <thead>
              <tr><th>Transaction ID</th><th>Load</th><th>Party</th><th>Amount</th><th>Type</th><th>Method</th><th>Status</th><th>Date</th><th>Action</th></tr>
            </thead>
            <tbody>
              {filtered.map((tx) => (
                <tr key={tx.id}>
                  <td><span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "#f97316" }}>{tx.id}</span></td>
                  <td><span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "#2d5bff" }}>{tx.load}</span></td>
                  <td style={{ color: "#f1f5f9", fontWeight: 500 }}>{tx.party}</td>
                  <td>
                    <span style={{ fontSize: 14, fontWeight: 700, color: tx.type === "received" ? "#22c55e" : "#ef4444" }}>
                      {tx.type === "received" ? "+" : "-"}₹{tx.amount.toLocaleString()}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      {tx.type === "received" ? <ArrowDownLeft size={13} color="#22c55e" /> : <ArrowUpRight size={13} color="#ef4444" />}
                      <span style={{ fontSize: 12, color: tx.type === "received" ? "#22c55e" : "#ef4444", textTransform: "capitalize" }}>{tx.type}</span>
                    </div>
                  </td>
                  <td><span style={{ fontSize: 13, color: "#94a3b8" }}>{tx.method}</span></td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <StatusIcon status={tx.status} />
                      <span style={{ fontSize: 12, color: tx.status === "completed" ? "#22c55e" : tx.status === "pending" ? "#f59e0b" : "#ef4444", textTransform: "capitalize" }}>{tx.status}</span>
                    </div>
                  </td>
                  <td style={{ fontSize: 12, color: "#475569" }}>{tx.date}</td>
                  <td>
                    <button style={{ padding: "4px 10px", borderRadius: 6, background: "rgba(255,255,255,0.05)", border: "none", color: "#94a3b8", cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", gap: 4 }}>
                      <FileText size={12} /> Receipt
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}

      {/* Payment methods tab */}
      {activeTab === "methods" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
            {PAYMENT_METHODS.map((pm) => (
              <div key={pm.name} className="card" style={{ position: "relative" }}>
                {pm.default && (
                  <div style={{ position: "absolute", top: 14, right: 14, padding: "3px 8px", borderRadius: 100, background: "rgba(249,115,22,0.1)", border: "1px solid rgba(249,115,22,0.3)", fontSize: 11, color: "#f97316", fontWeight: 600 }}>
                    Default
                  </div>
                )}
                <div style={{ fontSize: 36, marginBottom: 14 }}>{pm.icon}</div>
                <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 700, color: "#f1f5f9", marginBottom: 6 }}>{pm.name}</h3>
                <p style={{ fontSize: 13, color: "#64748b", marginBottom: 18 }}>
                  {pm.connected ? "Connected and ready to use" : "Not connected"}
                </p>
                <div style={{ display: "flex", gap: 10 }}>
                  <button className={pm.connected ? "btn-secondary" : "btn-primary"} style={{ flex: 1, padding: "9px 14px", fontSize: 13 }}>
                    {pm.connected ? "Manage" : "Connect"}
                  </button>
                  {pm.connected && !pm.default && (
                    <button style={{ flex: 1, padding: "9px 14px", borderRadius: 10, background: "rgba(249,115,22,0.1)", border: "1px solid rgba(249,115,22,0.3)", color: "#f97316", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600 }}>
                      Set Default
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Invoices tab */}
      {activeTab === "invoices" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "#f1f5f9" }}>Invoice History</h3>
            <button className="btn-primary" style={{ padding: "8px 16px", fontSize: 13, display: "flex", alignItems: "center", gap: 7 }}>
              <FileText size={14} /> Generate Invoice
            </button>
          </div>
          <div style={{ textAlign: "center", padding: "40px 20px", color: "#475569" }}>
            <FileText size={40} color="#2a3a56" style={{ margin: "0 auto 14px" }} />
            <p style={{ fontSize: 15, fontWeight: 500, color: "#64748b" }}>Invoice generation ready</p>
            <p style={{ fontSize: 13, marginTop: 6 }}>Select transactions to generate PDF invoices</p>
          </div>
        </motion.div>
      )}
    </DashboardLayout>
  );
}
