import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { Eye, EyeOff, ArrowRight, Mail, Lock, Truck } from "lucide-react";
import TruckScene3D from "../components/3d/TruckScene3D";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.email) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid email";
    if (!form.password) e.password = "Password is required";
    else if (form.password.length < 6) e.password = "Min 6 characters";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    const result = await login(form.email, form.password);
    setLoading(false);
    if (result.success) {
      const redirects = { admin: "/admin", company: "/company", driver: "/driver" };
      navigate(redirects[result.role] || "/company");
    }
  };

  const demoLogin = async (role) => {
    const demos = {
      company: { email: "company@demo.com", password: "demo123" },
      driver: { email: "driver@demo.com", password: "demo123" },
      admin: { email: "admin@demo.com", password: "demo123" },
    };
    setLoading(true);
    const d = demos[role];
    const result = await login(d.email, d.password);
    setLoading(false);
    if (result.success) {
      const redirects = { admin: "/admin", company: "/company", driver: "/driver" };
      navigate(redirects[result.role] || "/company");
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", background: "#0a0e1a", fontFamily: "'DM Sans', sans-serif" }}>

      {/* Left Panel - 3D visual */}
      <div style={{ flex: 1, position: "relative", display: "none" }} className="left-panel">
        <TruckScene3D />
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(135deg, rgba(10,14,26,0.5), rgba(10,14,26,0.2))",
          display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 48,
        }}>
          <div style={{
            background: "rgba(17,24,39,0.9)", backdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, padding: 28,
          }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>🚛</div>
            <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 800, marginBottom: 8, color: "#f1f5f9" }}>
              Real-Time Logistics Intelligence
            </h2>
            <p style={{ color: "#64748b", fontSize: 14, lineHeight: 1.6 }}>
              Track 12,847 active vehicles across India with live GPS and AI-powered route optimization.
            </p>
            <div style={{ display: "flex", gap: 20, marginTop: 20 }}>
              {[["50K+", "Deliveries"], ["98.5%", "On-time rate"], ["4.9★", "Avg Rating"]].map(([v, l]) => (
                <div key={l}>
                  <div style={{ fontSize: 20, fontWeight: 800, color: "#f97316" }}>{v}</div>
                  <div style={{ fontSize: 12, color: "#64748b" }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div style={{
        width: "100%", maxWidth: 480, margin: "0 auto",
        display: "flex", flexDirection: "column", justifyContent: "center",
        padding: "40px 40px",
      }}>
        {/* Logo */}
        <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10, marginBottom: 48 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg, #f97316, #ea6c0a)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
          }}>🚛</div>
          <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 20, color: "#f1f5f9" }}>TruckConnect</span>
        </Link>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: 30, fontWeight: 800, marginBottom: 8, color: "#f1f5f9" }}>
            Welcome back
          </h1>
          <p style={{ color: "#64748b", fontSize: 15, marginBottom: 36 }}>
            Don't have an account?{" "}
            <Link to="/register" style={{ color: "#f97316", textDecoration: "none", fontWeight: 600 }}>Sign up free</Link>
          </p>

          {/* Demo buttons */}
          <div style={{
            background: "rgba(249,115,22,0.05)", border: "1px solid rgba(249,115,22,0.15)",
            borderRadius: 14, padding: 16, marginBottom: 28,
          }}>
            <p style={{ fontSize: 12, color: "#64748b", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.1em" }}>
              🎯 Try Demo Accounts
            </p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {[
                { role: "company", label: "Company", color: "#2d5bff" },
                { role: "driver", label: "Driver", color: "#f97316" },
                { role: "admin", label: "Admin", color: "#ef4444" },
              ].map(({ role, label, color }) => (
                <button key={role} onClick={() => demoLogin(role)} disabled={loading}
                  style={{
                    padding: "7px 16px", borderRadius: 8,
                    background: `${color}15`, border: `1px solid ${color}30`,
                    color: color, fontSize: 13, fontWeight: 600,
                    cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = `${color}25`}
                  onMouseLeave={(e) => e.currentTarget.style.background = `${color}15`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 28 }}>
            <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.07)" }} />
            <span style={{ fontSize: 13, color: "#475569" }}>or sign in with email</span>
            <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.07)" }} />
          </div>

          <form onSubmit={handleSubmit}>
            {/* Email */}
            <div style={{ marginBottom: 18 }}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#94a3b8", marginBottom: 8 }}>
                Email Address
              </label>
              <div style={{ position: "relative" }}>
                <Mail size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#475569" }} />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => { setForm({ ...form, email: e.target.value }); setErrors({ ...errors, email: "" }); }}
                  placeholder="you@example.com"
                  className="input-field"
                  style={{ paddingLeft: 42, borderColor: errors.email ? "#ef4444" : undefined }}
                />
              </div>
              {errors.email && <p style={{ color: "#ef4444", fontSize: 12, marginTop: 5 }}>{errors.email}</p>}
            </div>

            {/* Password */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <label style={{ fontSize: 13, fontWeight: 500, color: "#94a3b8" }}>Password</label>
                <Link to="/forgot-password" style={{ fontSize: 13, color: "#f97316", textDecoration: "none" }}>Forgot password?</Link>
              </div>
              <div style={{ position: "relative" }}>
                <Lock size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#475569" }} />
                <input
                  type={showPass ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => { setForm({ ...form, password: e.target.value }); setErrors({ ...errors, password: "" }); }}
                  placeholder="••••••••"
                  className="input-field"
                  style={{ paddingLeft: 42, paddingRight: 42, borderColor: errors.password ? "#ef4444" : undefined }}
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#475569" }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p style={{ color: "#ef4444", fontSize: 12, marginTop: 5 }}>{errors.password}</p>}
            </div>

            <button type="submit" className="btn-primary" disabled={loading}
              style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "14px 24px" }}>
              {loading ? (
                <>
                  <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                  Signing in...
                </>
              ) : (
                <>Sign In <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          <p style={{ textAlign: "center", color: "#475569", fontSize: 12, marginTop: 24 }}>
            By signing in, you agree to our{" "}
            <a href="#" style={{ color: "#64748b", textDecoration: "none" }}>Terms of Service</a>{" "}
            and{" "}
            <a href="#" style={{ color: "#64748b", textDecoration: "none" }}>Privacy Policy</a>
          </p>
        </motion.div>
      </div>

      <style>{`
        @media (min-width: 1024px) {
          .left-panel { display: block !important; }
        }
      `}</style>
    </div>
  );
}
