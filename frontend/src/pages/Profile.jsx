import React, { useState } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "../components/layout/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { User, Mail, Phone, MapPin, Lock, Bell, Shield, Globe, Camera, CheckCircle, Eye, EyeOff, Save } from "lucide-react";
import toast from "react-hot-toast";

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [form, setForm] = useState({
    full_name: user?.full_name || "Demo User",
    email: user?.email || "demo@example.com",
    phone: user?.phone || "+91 98765 43210",
    city: user?.city || "Mumbai",
    company_name: user?.company_name || "Acme Logistics",
    bio: user?.bio || "Logistics professional with 8+ years of experience.",
  });
  const [passForm, setPassForm] = useState({ old: "", new_pass: "", confirm: "" });
  const [notifSettings, setNotifSettings] = useState({
    emailLoads: true, emailPayments: true, smsDelivery: false,
    pushAll: true, pushChat: true, pushPayments: true,
  });

  const handleSaveProfile = () => {
    updateUser(form);
    toast.success("Profile updated successfully!");
  };

  const handleSavePassword = () => {
    if (passForm.new_pass !== passForm.confirm) { toast.error("Passwords don't match"); return; }
    if (passForm.new_pass.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    setPassForm({ old: "", new_pass: "", confirm: "" });
    toast.success("Password updated successfully!");
  };

  const TABS = ["profile", "security", "notifications", "appearance"];

  return (
    <DashboardLayout title="Account Settings" subtitle="Manage your profile and preferences">
      <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 24, maxWidth: 900 }}>

        {/* Left sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Avatar card */}
          <div className="card" style={{ textAlign: "center", padding: 28 }}>
            <div style={{ position: "relative", width: 80, height: 80, margin: "0 auto 16px" }}>
              <div style={{
                width: 80, height: 80, borderRadius: "50%",
                background: "linear-gradient(135deg, #f97316, #ea6c0a)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 28, fontWeight: 800, color: "white",
                boxShadow: "0 0 30px rgba(249,115,22,0.4)",
              }}>
                {form.full_name[0]}
              </div>
              <button style={{
                position: "absolute", bottom: 0, right: 0,
                width: 26, height: 26, borderRadius: "50%",
                background: "#f97316", border: "2px solid #111827",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer",
              }}>
                <Camera size={12} color="white" />
              </button>
            </div>
            <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 17, fontWeight: 700, color: "#f1f5f9", marginBottom: 4 }}>{form.full_name}</h3>
            <p style={{ fontSize: 13, color: "#64748b", textTransform: "capitalize" }}>{user?.role || "company"}</p>
            {user?.verified && (
              <div style={{ display: "inline-flex", alignItems: "center", gap: 5, marginTop: 10, padding: "4px 12px", borderRadius: 100, background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.25)" }}>
                <CheckCircle size={13} color="#22c55e" />
                <span style={{ fontSize: 12, color: "#22c55e", fontWeight: 600 }}>Verified Account</span>
              </div>
            )}
          </div>

          {/* Nav */}
          <div className="card" style={{ padding: 8 }}>
            {TABS.map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                style={{
                  width: "100%", padding: "10px 14px", borderRadius: 10,
                  background: activeTab === tab ? "rgba(249,115,22,0.1)" : "transparent",
                  border: activeTab === tab ? "1px solid rgba(249,115,22,0.25)" : "1px solid transparent",
                  color: activeTab === tab ? "#f97316" : "#64748b",
                  fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 600,
                  cursor: "pointer", textAlign: "left", textTransform: "capitalize",
                  transition: "all 0.2s", marginBottom: 2,
                  display: "flex", alignItems: "center", gap: 10,
                }}
              >
                {tab === "profile" && <User size={16} />}
                {tab === "security" && <Lock size={16} />}
                {tab === "notifications" && <Bell size={16} />}
                {tab === "appearance" && <Globe size={16} />}
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Right content */}
        <div>
          {/* Profile tab */}
          {activeTab === "profile" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
              <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 700, color: "#f1f5f9", marginBottom: 24 }}>Personal Information</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginBottom: 18 }}>
                {[
                  { label: "Full Name", key: "full_name", icon: User, placeholder: "Your name" },
                  { label: "Email Address", key: "email", icon: Mail, placeholder: "you@example.com" },
                  { label: "Phone Number", key: "phone", icon: Phone, placeholder: "+91 XXXXXXXXXX" },
                  { label: "City", key: "city", icon: MapPin, placeholder: "Your city" },
                  ...(user?.role === "company" ? [{ label: "Company Name", key: "company_name", icon: User, placeholder: "Your company" }] : []),
                ].map((f) => (
                  <div key={f.key} style={{ gridColumn: f.key === "bio" ? "span 2" : "auto" }}>
                    <label style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "block", marginBottom: 7, textTransform: "uppercase", letterSpacing: "0.08em" }}>{f.label}</label>
                    <div style={{ position: "relative" }}>
                      <f.icon size={15} style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "#475569" }} />
                      <input value={form[f.key] || ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} placeholder={f.placeholder} className="input-field" style={{ paddingLeft: 40, fontSize: 14 }} />
                    </div>
                  </div>
                ))}
                <div style={{ gridColumn: "span 2" }}>
                  <label style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "block", marginBottom: 7, textTransform: "uppercase", letterSpacing: "0.08em" }}>Bio</label>
                  <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={3} style={{ width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "12px 14px", color: "#f1f5f9", fontSize: 14, fontFamily: "'DM Sans', sans-serif", outline: "none", resize: "vertical" }} />
                </div>
              </div>
              <button onClick={handleSaveProfile} className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 24px" }}>
                <Save size={16} /> Save Changes
              </button>
            </motion.div>
          )}

          {/* Security tab */}
          {activeTab === "security" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
              <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 700, color: "#f1f5f9", marginBottom: 24 }}>Change Password</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 400 }}>
                {[
                  { label: "Current Password", key: "old", show: showOldPass, toggle: () => setShowOldPass(!showOldPass) },
                  { label: "New Password", key: "new_pass", show: showNewPass, toggle: () => setShowNewPass(!showNewPass) },
                  { label: "Confirm New Password", key: "confirm", show: showNewPass, toggle: () => setShowNewPass(!showNewPass) },
                ].map((f) => (
                  <div key={f.key}>
                    <label style={{ fontSize: 12, color: "#64748b", fontWeight: 600, display: "block", marginBottom: 7, textTransform: "uppercase", letterSpacing: "0.08em" }}>{f.label}</label>
                    <div style={{ position: "relative" }}>
                      <Lock size={15} style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "#475569" }} />
                      <input type={f.show ? "text" : "password"} value={passForm[f.key]} onChange={(e) => setPassForm({ ...passForm, [f.key]: e.target.value })} placeholder="••••••••" className="input-field" style={{ paddingLeft: 40, paddingRight: 40, fontSize: 14 }} />
                      <button type="button" onClick={f.toggle} style={{ position: "absolute", right: 13, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#475569" }}>
                        {f.show ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={handleSavePassword} className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 24px", marginTop: 24 }}>
                <Shield size={16} /> Update Password
              </button>

              <div style={{ marginTop: 32, paddingTop: 24, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                <h4 style={{ fontFamily: "'Syne', sans-serif", fontSize: 15, fontWeight: 700, color: "#f1f5f9", marginBottom: 16 }}>Two-Factor Authentication</h4>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", background: "rgba(255,255,255,0.03)", borderRadius: 12, border: "1px solid rgba(255,255,255,0.06)" }}>
                  <div>
                    <p style={{ fontSize: 14, color: "#f1f5f9", fontWeight: 500 }}>Authenticator App</p>
                    <p style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>Use Google or Microsoft Authenticator for extra security</p>
                  </div>
                  <button className="btn-secondary" style={{ padding: "8px 18px", fontSize: 13 }}>Enable 2FA</button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Notifications tab */}
          {activeTab === "notifications" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
              <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 700, color: "#f1f5f9", marginBottom: 24 }}>Notification Preferences</h3>
              {[
                { section: "Email Notifications", items: [
                  { key: "emailLoads", label: "New load assignments", desc: "Get notified when a load is assigned to you" },
                  { key: "emailPayments", label: "Payment receipts", desc: "Email receipts for all transactions" },
                ]},
                { section: "Push Notifications", items: [
                  { key: "pushAll", label: "All activity", desc: "Receive all platform notifications" },
                  { key: "pushChat", label: "New messages", desc: "Instant notifications for chat messages" },
                  { key: "pushPayments", label: "Payment updates", desc: "Payment confirmations and alerts" },
                ]},
                { section: "SMS Notifications", items: [
                  { key: "smsDelivery", label: "Delivery updates", desc: "SMS alerts for delivery status changes" },
                ]},
              ].map((section) => (
                <div key={section.section} style={{ marginBottom: 28 }}>
                  <h4 style={{ fontSize: 13, color: "#94a3b8", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 14 }}>{section.section}</h4>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {section.items.map((item) => (
                      <div key={item.key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", background: "rgba(255,255,255,0.03)", borderRadius: 12, border: "1px solid rgba(255,255,255,0.05)" }}>
                        <div>
                          <p style={{ fontSize: 14, color: "#f1f5f9", fontWeight: 500 }}>{item.label}</p>
                          <p style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{item.desc}</p>
                        </div>
                        <div onClick={() => setNotifSettings({ ...notifSettings, [item.key]: !notifSettings[item.key] })}
                          style={{ width: 44, height: 24, borderRadius: 12, background: notifSettings[item.key] ? "#f97316" : "rgba(255,255,255,0.1)", cursor: "pointer", position: "relative", transition: "background 0.3s", flexShrink: 0 }}>
                          <div style={{ position: "absolute", top: 3, left: notifSettings[item.key] ? 23 : 3, width: 18, height: 18, borderRadius: "50%", background: "white", transition: "left 0.3s", boxShadow: "0 1px 4px rgba(0,0,0,0.3)" }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <button onClick={() => toast.success("Notification settings saved!")} className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 24px" }}>
                <Save size={16} /> Save Preferences
              </button>
            </motion.div>
          )}

          {/* Appearance tab */}
          {activeTab === "appearance" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
              <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 700, color: "#f1f5f9", marginBottom: 24 }}>Appearance & Language</h3>
              <div style={{ marginBottom: 28 }}>
                <h4 style={{ fontSize: 13, color: "#94a3b8", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 14 }}>Theme</h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                  {[
                    { label: "Dark", preview: "#0a0e1a", text: "#f1f5f9", active: true },
                    { label: "Dim", preview: "#1e293b", text: "#f1f5f9", active: false },
                    { label: "Light", preview: "#f8fafc", text: "#0a0e1a", active: false },
                  ].map((theme) => (
                    <div key={theme.label} style={{ padding: 16, borderRadius: 14, background: theme.preview, border: `2px solid ${theme.active ? "#f97316" : "rgba(255,255,255,0.1)"}`, cursor: "pointer", textAlign: "center" }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: theme.text }}>{theme.label}</div>
                      {theme.active && <div style={{ fontSize: 10, color: "#f97316", marginTop: 4 }}>Active</div>}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 style={{ fontSize: 13, color: "#94a3b8", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 14 }}>Language</h4>
                <select className="input-field" style={{ cursor: "pointer", maxWidth: 300 }}>
                  {["English (US)", "Hindi (हिन्दी)", "Tamil (தமிழ்)", "Telugu (తెలుగు)", "Marathi (मराठी)"].map((l) => <option key={l} style={{ background: "#1a2235" }}>{l}</option>)}
                </select>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
