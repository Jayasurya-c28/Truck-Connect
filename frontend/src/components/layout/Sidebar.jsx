import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useApp } from "../../context/AppContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Map, Package, TrendingUp, MessageSquare,
  CreditCard, Users, Settings, LogOut, Truck, Bell,
  Shield, ChevronLeft, ChevronRight, FileText,
  Star, BarChart2, Menu, X, User
} from "lucide-react";

const NAV_CONFIG = {
  admin: [
    { icon: LayoutDashboard, label: "Dashboard", path: "/admin" },
    { icon: Users, label: "Users", path: "/admin/users" },
    { icon: Package, label: "All Loads", path: "/loads" },
    { icon: Truck, label: "Fleet", path: "/drivers" },
    { icon: Map, label: "Live Tracking", path: "/tracking" },
    { icon: BarChart2, label: "Analytics", path: "/analytics" },
    { icon: CreditCard, label: "Payments", path: "/payments" },
    { icon: MessageSquare, label: "Chat", path: "/chat" },
    { icon: Shield, label: "Fraud Detection", path: "/admin/fraud" },
    { icon: Settings, label: "Settings", path: "/admin/settings" },
  ],
  company: [
    { icon: LayoutDashboard, label: "Dashboard", path: "/company" },
    { icon: Package, label: "My Loads", path: "/loads" },
    { icon: Truck, label: "Drivers", path: "/drivers" },
    { icon: Map, label: "Live Tracking", path: "/tracking" },
    { icon: TrendingUp, label: "Analytics", path: "/analytics" },
    { icon: CreditCard, label: "Payments", path: "/payments" },
    { icon: MessageSquare, label: "Chat", path: "/chat" },
    { icon: Settings, label: "Settings", path: "/profile" },
  ],
  driver: [
    { icon: LayoutDashboard, label: "Dashboard", path: "/driver" },
    { icon: Package, label: "Available Loads", path: "/driver/loads" },
    { icon: Map, label: "Navigation", path: "/tracking" },
    { icon: CreditCard, label: "Earnings", path: "/payments" },
    { icon: MessageSquare, label: "Chat", path: "/chat" },
    { icon: Truck, label: "My Vehicle", path: "/driver/vehicle" },
    { icon: Settings, label: "Settings", path: "/profile" },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { state, dispatch } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = NAV_CONFIG[user?.role] || [];
  const collapsed = !state.sidebarOpen;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const roleColors = {
    admin: "#ef4444",
    company: "#2d5bff",
    driver: "#f97316",
  };
  const roleColor = roleColors[user?.role] || "#f97316";

  const SidebarContent = () => (
    <div style={{
      display: "flex", flexDirection: "column", height: "100%",
      background: "rgba(10,14,26,0.8)",
      backdropFilter: "blur(20px)",
      borderRight: "1px solid rgba(255,255,255,0.08)",
      boxShadow: "10px 0 30px rgba(0,0,0,0.3)",
      position: "relative",
      overflow: "hidden"
    }}>
      {/* Subtle Background Glow */}
      <div style={{ position: "absolute", top: "-10%", left: "-50%", width: "100%", height: "40%", background: `radial-gradient(circle, ${roleColor}15 0%, transparent 70%)`, pointerEvents: "none" }} />

      {/* Logo Section */}
      <div style={{
        padding: collapsed ? "24px 10px" : "24px 20px",
        display: "flex", alignItems: "center", gap: 14,
        justifyContent: collapsed ? "center" : "flex-start",
        marginBottom: 10
      }}>
        <motion.div 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          style={{
            width: 42, height: 42, borderRadius: 12,
            background: `linear-gradient(135deg, ${roleColor}, #ea6c0a)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: `0 8px 20px ${roleColor}44`, flexShrink: 0,
            cursor: "pointer"
          }}
          onClick={() => navigate("/")}
        >
          <Truck size={22} color="white" />
        </motion.div>
        {!collapsed && (
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
            <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 800, color: "#f1f5f9", letterSpacing: "-0.02em" }}>TruckConnect</h1>
            <p style={{ fontSize: 10, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.15em", fontWeight: 700 }}>Fleet Intelligence</p>
          </motion.div>
        )}
      </div>

      {/* Nav List */}
      <div style={{ flex: 1, overflowY: "auto", padding: "10px 14px", display: "flex", flexDirection: "column", gap: 4 }} className="hide-scrollbar">
        {!collapsed && <p style={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em", marginLeft: 10, marginBottom: 8, marginTop: 10 }}>Main Menu</p>}
        
        {navItems.map((item) => {
          const active = location.pathname === item.path || (item.path !== "/" && location.pathname.startsWith(item.path));
          return (
            <Link key={item.path} to={item.path} style={{ textDecoration: "none" }}>
              <motion.div
                whileHover={{ x: 4 }}
                style={{
                  display: "flex", alignItems: "center", gap: 14,
                  padding: collapsed ? "12px" : "12px 14px",
                  borderRadius: 12,
                  background: active ? `linear-gradient(90deg, ${roleColor}22 0%, transparent 100%)` : "transparent",
                  color: active ? "#f1f5f9" : "#64748b",
                  position: "relative",
                  transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                  justifyContent: collapsed ? "center" : "flex-start",
                }}
              >
                {active && (
                  <motion.div layoutId="activeNav" style={{ position: "absolute", left: -14, top: "20%", bottom: "20%", width: 4, background: roleColor, borderRadius: "0 4px 4px 0", boxShadow: `0 0 10px ${roleColor}` }} />
                )}
                <item.icon size={20} color={active ? roleColor : "currentColor"} strokeWidth={active ? 2.5 : 2} />
                {!collapsed && <span style={{ fontSize: 14, fontWeight: active ? 600 : 500 }}>{item.label}</span>}
              </motion.div>
            </Link>
          );
        })}
      </div>

      {/* Bottom Profile Section */}
      <div style={{ padding: "16px", borderTop: "1px solid rgba(255,255,255,0.06)", background: "rgba(0,0,0,0.1)" }}>
        {!collapsed ? (
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px", borderRadius: 14, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: `linear-gradient(135deg, ${roleColor}, #ea6c0a)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 800, color: "white", flexShrink: 0 }}>
              {user?.full_name?.[0] || "U"}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#f1f5f9", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user?.full_name || "Account"}</div>
              <div style={{ fontSize: 11, color: "#64748b", textTransform: "capitalize" }}>{user?.role || "Member"}</div>
            </div>
            <button onClick={handleLogout} style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", padding: 4, borderRadius: 6, display: "flex" }} title="Logout">
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flex_direction: "column", gap: 14, alignItems: "center" }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: `linear-gradient(135deg, ${roleColor}, #ea6c0a)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 800, color: "white", cursor: "pointer" }} onClick={() => navigate("/profile")}>
              {user?.full_name?.[0] || "U"}
            </div>
            <button onClick={handleLogout} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer" }}>
              <LogOut size={18} />
            </button>
          </div>
        )}

        <button 
          onClick={() => dispatch({ type: "TOGGLE_SIDEBAR" })}
          style={{ width: "100%", marginTop: 12, display: "flex", alignItems: "center", justifyContent: collapsed ? "center" : "flex-start", gap: 10, padding: "8px 10px", borderRadius: 8, background: "transparent", border: "none", color: "#475569", cursor: "pointer", transition: "all 0.2s" }}
        >
          {collapsed ? <ChevronRight size={18} /> : <><ChevronLeft size={16} /><span style={{ fontSize: 12, fontWeight: 600 }}>Collapse Menu</span></>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div style={{
        width: collapsed ? 80 : 260,
        height: "100vh",
        position: "fixed", top: 0, left: 0, zIndex: 100,
        transition: "width 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
        display: "none",
      }} className="desktop-sidebar">
        <SidebarContent />
      </div>

      <button className="mobile-menu-btn" onClick={() => setMobileOpen(true)} style={{ position: "fixed", top: 16, left: 16, zIndex: 200, background: "rgba(10,14,26,0.8)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, width: 42, height: 42, cursor: "pointer", color: "white", display: "none", alignItems: "center", justifyContent: "center" }}>
        <Menu size={22} />
      </button>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(4px)", zIndex: 199 }} />
            <motion.div initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }} transition={{ type: "spring", damping: 25, stiffness: 200 }} style={{ position: "fixed", top: 0, left: 0, width: 260, height: "100vh", zIndex: 200 }}>
              <SidebarContent />
              <button onClick={() => setMobileOpen(false)} style={{ position: "absolute", top: 20, right: -50, background: "rgba(10,14,26,0.8)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, width: 36, height: 36, cursor: "pointer", color: "white", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <X size={20} />
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <style>{`
        @media (min-width: 768px) {
          .desktop-sidebar { display: block !important; }
        }
        @media (max-width: 767px) {
          .mobile-menu-btn { display: flex !important; }
        }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </>
  );
}
