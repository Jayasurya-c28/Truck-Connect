import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { Eye, EyeOff, ArrowRight, Mail, Lock, User, Phone, Building, Truck, CheckCircle } from "lucide-react";

const ROLES = [
  { value: "company", label: "Company", icon: Building, desc: "Post loads and manage deliveries", color: "#2d5bff" },
  { value: "driver", label: "Driver", icon: Truck, desc: "Accept loads and earn money", color: "#f97316" },
];

const InputField = ({ icon: Icon, label, name, type = "text", placeholder, required, value, onChange, showPass, setShowPass, error }) => (
  <div style={{ marginBottom: 18 }}>
    <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#94a3b8", marginBottom: 8 }}>{label}</label>
    <div style={{ position: "relative" }}>
      {Icon && <Icon size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#475569" }} />}
      <input
        type={name === "password" ? (showPass ? "text" : "password") : name === "confirm_password" ? (showPass ? "text" : "password") : type}
        value={value}
        onChange={(e) => onChange(name, e.target.value)}
        placeholder={placeholder}
        required={required}
        className="input-field"
        style={{
          paddingLeft: Icon ? 42 : 16,
          paddingRight: (name === "password" || name === "confirm_password") ? 42 : 16,
          borderColor: error ? "#ef4444" : undefined
        }}
      />
      {(name === "password" || name === "confirm_password") && (
        <button type="button" onClick={() => setShowPass(!showPass)}
          style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#475569" }}>
          {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      )}
    </div>
    {error && <p style={{ color: "#ef4444", fontSize: 12, marginTop: 5 }}>{error}</p>}
  </div>
);

export default function RegisterPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { register } = useAuth();

  const [step, setStep] = useState(1);
  const [role, setRole] = useState(params.get("role") || "company");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    full_name: "", email: "", phone: "",
    password: "", confirm_password: "",
    company_name: "", vehicle_number: "",
    vehicle_type: "Mini Truck", city: "",
  });
  const [errors, setErrors] = useState({});

  const update = (k, v) => {
    setForm({ ...form, [k]: v });
    setErrors({ ...errors, [k]: "" });
  };

  const validateStep1 = () => {
    const e = {};
    if (!form.full_name.trim()) e.full_name = "Name is required";
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = "Valid email required";
    if (!form.phone.trim() || form.phone.length < 10) e.phone = "Valid phone required";
    return e;
  };

  const validateStep2 = () => {
    const e = {};
    if (!form.password || form.password.length < 8) e.password = "Min 8 characters";
    if (form.password !== form.confirm_password) e.confirm_password = "Passwords don't match";
    if (role === "company" && !form.company_name.trim()) e.company_name = "Company name required";
    if (role === "driver" && !form.vehicle_number.trim()) e.vehicle_number = "Vehicle number required";
    return e;
  };

  const handleNext = () => {
    const errs = validateStep1();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateStep2();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    const result = await register({ ...form, role });
    setLoading(false);
    if (result.success) {
      const redirects = { company: "/company", driver: "/driver" };
      navigate(redirects[role] || "/company");
    }
  };


  return (
    <div style={{ minHeight: "100vh", background: "#0a0e1a", fontFamily: "'DM Sans', sans-serif", padding: "40px 20px", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 520 }}>
        {/* Logo */}
        <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10, marginBottom: 40, justifyContent: "center" }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #f97316, #ea6c0a)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🚛</div>
          <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 20, color: "#f1f5f9" }}>TruckConnect</span>
        </Link>

        {/* Progress bar */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#f1f5f9" }}>Create Account</span>
            <span style={{ fontSize: 13, color: "#64748b" }}>Step {step} of 2</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${step * 50}%` }} />
          </div>
        </div>

        <motion.div
          key={step}
          initial={{ opacity: 0, x: step === 1 ? -20 : 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          style={{
            background: "rgba(17,24,39,0.8)", backdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.07)", borderRadius: 24,
            padding: 36,
          }}
        >
          {step === 1 ? (
            <>
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 24, fontWeight: 800, marginBottom: 6, color: "#f1f5f9" }}>
                Create your account
              </h2>
              <p style={{ color: "#64748b", fontSize: 14, marginBottom: 28 }}>
                Already have an account? <Link to="/login" style={{ color: "#f97316", textDecoration: "none", fontWeight: 600 }}>Sign in</Link>
              </p>

              {/* Role selector */}
              <div style={{ marginBottom: 24 }}>
                <label style={{ fontSize: 13, fontWeight: 500, color: "#94a3b8", display: "block", marginBottom: 10 }}>I am a...</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  {ROLES.map((r) => (
                    <button key={r.value} type="button" onClick={() => setRole(r.value)}
                      style={{
                        padding: "14px 16px", borderRadius: 12, cursor: "pointer",
                        border: `2px solid ${role === r.value ? r.color : "rgba(255,255,255,0.08)"}`,
                        background: role === r.value ? `${r.color}15` : "transparent",
                        transition: "all 0.2s", textAlign: "left",
                        fontFamily: "'DM Sans', sans-serif",
                      }}
                    >
                      <r.icon size={20} color={role === r.value ? r.color : "#64748b"} style={{ marginBottom: 8 }} />
                      <div style={{ fontSize: 14, fontWeight: 600, color: role === r.value ? "#f1f5f9" : "#94a3b8" }}>{r.label}</div>
                      <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>{r.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <InputField icon={User} label="Full Name" name="full_name" placeholder="John Doe" required value={form.full_name} onChange={update} error={errors.full_name} />
              <InputField icon={Mail} label="Email Address" name="email" type="email" placeholder="you@example.com" required value={form.email} onChange={update} error={errors.email} />
              <InputField icon={Phone} label="Phone Number" name="phone" placeholder="+91 9876543210" required value={form.phone} onChange={update} error={errors.phone} />

              <button onClick={handleNext} className="btn-primary" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "14px 24px" }}>
                Continue <ArrowRight size={18} />
              </button>
            </>
          ) : (
            <form onSubmit={handleSubmit}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
                <button type="button" onClick={() => setStep(1)}
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "6px 12px", color: "#94a3b8", cursor: "pointer", fontSize: 13, fontFamily: "'DM Sans', sans-serif" }}>
                  ← Back
                </button>
                <div>
                  <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 20, fontWeight: 800, color: "#f1f5f9" }}>Security & Details</h2>
                  <p style={{ color: "#64748b", fontSize: 13 }}>Set up your password and profile</p>
                </div>
              </div>

              <InputField icon={Lock} label="Password" name="password" placeholder="Min 8 characters" required value={form.password} onChange={update} showPass={showPass} setShowPass={setShowPass} error={errors.password} />
              <InputField icon={Lock} label="Confirm Password" name="confirm_password" placeholder="Re-enter password" required value={form.confirm_password} onChange={update} showPass={showPass} setShowPass={setShowPass} error={errors.confirm_password} />

              {role === "company" ? (
                <InputField icon={Building} label="Company Name" name="company_name" placeholder="Acme Logistics Pvt Ltd" required value={form.company_name} onChange={update} error={errors.company_name} />
              ) : (
                <>
                  <InputField icon={Truck} label="Vehicle Number" name="vehicle_number" placeholder="MH 12 AB 1234" required value={form.vehicle_number} onChange={update} error={errors.vehicle_number} />
                  <div style={{ marginBottom: 18 }}>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#94a3b8", marginBottom: 8 }}>Vehicle Type</label>
                    <select
                      value={form.vehicle_type}
                      onChange={(e) => update("vehicle_type", e.target.value)}
                      className="input-field"
                      style={{ appearance: "none", cursor: "pointer" }}
                    >
                      {["Mini Truck", "Container", "Refrigerated Vehicle", "Heavy Truck"].map((t) => (
                        <option key={t} value={t} style={{ background: "#1a2235" }}>{t}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <InputField icon={null} label="City" name="city" placeholder="Mumbai, Chennai..." value={form.city} onChange={update} error={errors.city} />

              {/* Password strength */}
              {form.password && (
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 12, color: "#64748b", marginBottom: 6 }}>Password Strength</div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{
                      width: form.password.length >= 12 ? "100%" : form.password.length >= 8 ? "66%" : "33%",
                      background: form.password.length >= 12 ? "linear-gradient(90deg, #22c55e, #86efac)" : form.password.length >= 8 ? "linear-gradient(90deg, #f97316, #fbbf24)" : "linear-gradient(90deg, #ef4444, #f87171)",
                    }} />
                  </div>
                </div>
              )}

              <button type="submit" className="btn-primary" disabled={loading}
                style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "14px 24px" }}>
                {loading ? (
                  <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Creating account...</>
                ) : (
                  <><CheckCircle size={18} /> Create Account</>
                )}
              </button>

              <p style={{ textAlign: "center", color: "#475569", fontSize: 12, marginTop: 16 }}>
                By creating an account, you agree to our Terms of Service and Privacy Policy.
              </p>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}
