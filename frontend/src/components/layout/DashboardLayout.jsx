import React from "react";
import Sidebar from "./Sidebar";
import { useApp } from "../../context/AppContext";
import { Bell, Search, Sun, Moon } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function DashboardLayout({ children, title, subtitle }) {
  const { state, dispatch } = useApp();
  const { user } = useAuth();
  const collapsed = !state.sidebarOpen;
  const sidebarWidth = collapsed ? 70 : 240;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0a0e1a" }}>
      <Sidebar />

      {/* Main content */}
      <div style={{
        flex: 1,
        marginLeft: sidebarWidth,
        transition: "margin-left 0.3s cubic-bezier(0.4,0,0.2,1)",
        display: "flex", flexDirection: "column",
        minHeight: "100vh",
      }}>
        {/* Top header */}
        <header style={{
          height: 64,
          background: "rgba(10,14,26,0.95)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          display: "flex", alignItems: "center",
          padding: "0 24px",
          position: "sticky", top: 0, zIndex: 50,
          gap: 16,
        }}>
          {/* Title */}
          <div style={{ flex: 1 }}>
            {title && (
              <div>
                <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 700, color: "#f1f5f9" }}>
                  {title}
                </h1>
                {subtitle && <p style={{ fontSize: 12, color: "#64748b", marginTop: 1 }}>{subtitle}</p>}
              </div>
            )}
          </div>

          {/* Search */}
          <div style={{
            display: "flex", alignItems: "center", gap: 10,
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 10, padding: "8px 14px",
            minWidth: 200,
          }}>
            <Search size={15} color="#475569" />
            <input
              placeholder="Search..."
              style={{
                background: "transparent", border: "none", outline: "none",
                color: "#f1f5f9", fontSize: 13, fontFamily: "'DM Sans', sans-serif",
                width: "100%",
              }}
            />
          </div>

          {/* Notifications */}
          <div style={{ position: "relative", cursor: "pointer" }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10,
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.08)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Bell size={17} color="#94a3b8" />
            </div>
            {state.unreadCount > 0 && (
              <div style={{
                position: "absolute", top: -3, right: -3,
                width: 16, height: 16, borderRadius: 8,
                background: "#f97316", fontSize: 9, color: "white",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 700, border: "2px solid #0a0e1a",
              }}>
                {state.unreadCount}
              </div>
            )}
          </div>

          {/* User avatar */}
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg, #f97316, #ea6c0a)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 14, fontWeight: 700, color: "white",
            cursor: "pointer",
          }}>
            {user?.full_name?.[0] || "U"}
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: "24px", overflowX: "hidden" }}>
          {children}
        </main>
      </div>

      <style>{`
        @media (max-width: 767px) {
          div[style*="margin-left"] {
            margin-left: 0 !important;
            padding-top: 60px;
          }
        }
      `}</style>
    </div>
  );
}
