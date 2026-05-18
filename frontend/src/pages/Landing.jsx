import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import TruckScene3D from "../components/3d/TruckScene3D";
import { ArrowRight, Zap, Shield, Globe, TrendingUp, Star, CheckCircle, ChevronDown, Play, MapPin, Package, Truck, Users, BarChart2, Clock } from "lucide-react";

const STATS = [
  { value: "50K+", label: "Deliveries Completed", icon: Package },
  { value: "12K+", label: "Active Drivers", icon: Truck },
  { value: "3.2K+", label: "Companies", icon: Users },
  { value: "98.5%", label: "Success Rate", icon: TrendingUp },
];

const FEATURES = [
  {
    icon: "🤖", title: "AI-Powered Matching",
    desc: "Our ML engine matches loads with the most suitable vehicles based on 15+ parameters for optimal efficiency.",
    color: "#f97316",
  },
  {
    icon: "📍", title: "Real-Time GPS Tracking",
    desc: "Live vehicle tracking with traffic-aware ETA predictions. Watch your cargo move on an interactive map.",
    color: "#2d5bff",
  },
  {
    icon: "🛡️", title: "Fraud Detection",
    desc: "AI-based anomaly detection prevents fake drivers, duplicate accounts, and suspicious payment patterns.",
    color: "#22c55e",
  },
  {
    icon: "⚡", title: "Smart Route Optimization",
    desc: "Minimize fuel costs and delivery time with our multi-factor route optimization algorithm.",
    color: "#a855f7",
  },
  {
    icon: "💬", title: "Live Communication",
    desc: "Real-time chat between companies and drivers with file sharing, read receipts, and typing indicators.",
    color: "#f59e0b",
  },
  {
    icon: "📊", title: "Advanced Analytics",
    desc: "Comprehensive dashboards with revenue tracking, driver performance, and route efficiency metrics.",
    color: "#ec4899",
  },
];

const TESTIMONIALS = [
  { name: "Ravi Kumar", role: "Logistics Manager, BlueStar Corp", rating: 5, text: "TruckConnect transformed our supply chain. Delivery time reduced by 35% and costs down 20%." },
  { name: "Priya Sharma", role: "Owner-Operator Driver", rating: 5, text: "The load matching AI finds me perfectly suited loads. My earnings went up 40% in 3 months." },
  { name: "Ahmed Hassan", role: "CEO, FastFreight Inc", rating: 5, text: "The real-time tracking and fraud detection gave us total peace of mind. Outstanding platform." },
];

function CountUp({ target, suffix = "" }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !started.current) {
        started.current = true;
        const numeric = parseFloat(target.replace(/[^0-9.]/g, ""));
        const duration = 2000;
        const steps = 60;
        const increment = numeric / steps;
        let current = 0;
        const timer = setInterval(() => {
          current += increment;
          if (current >= numeric) {
            setCount(numeric);
            clearInterval(timer);
          } else {
            setCount(Math.floor(current * 10) / 10);
          }
        }, duration / steps);
      }
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  const formatted = target.includes("K") ? `${count}K+`
    : target.includes("%") ? `${count}%`
    : `${count}+`;

  return <span ref={ref}>{target.includes(".") ? count.toFixed(1) + "%" : formatted}</span>;
}

export default function LandingPage() {
  const navigate = useNavigate();
  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);
  const heroY = useTransform(scrollY, [0, 400], [0, -100]);
  const [videoModal, setVideoModal] = useState(false);

  return (
    <div style={{ background: "#0a0e1a", color: "#f1f5f9", fontFamily: "'DM Sans', sans-serif", overflowX: "hidden" }}>

      {/* ===== NAVBAR ===== */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        background: "rgba(10,14,26,0.85)", backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        padding: "0 40px", height: 70,
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg, #f97316, #ea6c0a)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18,
          }}>🚛</div>
          <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 20 }}>TruckConnect</span>
        </div>

        <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
          {["Features", "How It Works", "Pricing", "About"].map((item) => (
            <a key={item} href={`#${item.toLowerCase().replace(" ", "-")}`}
              style={{ color: "#94a3b8", fontSize: 14, textDecoration: "none", fontWeight: 500, transition: "color 0.2s" }}
              onMouseEnter={(e) => e.target.style.color = "#f97316"}
              onMouseLeave={(e) => e.target.style.color = "#94a3b8"}
            >
              {item}
            </a>
          ))}
          <Link to="/login" style={{ textDecoration: "none" }}>
            <button className="btn-secondary" style={{ padding: "8px 20px", fontSize: 14 }}>Sign In</button>
          </Link>
          <Link to="/register" style={{ textDecoration: "none" }}>
            <button className="btn-primary" style={{ padding: "8px 20px", fontSize: 14 }}>Get Started</button>
          </Link>
        </div>
      </nav>

      {/* ===== HERO SECTION ===== */}
      <section style={{ minHeight: "100vh", position: "relative", display: "flex", alignItems: "center", paddingTop: 70 }}>
        {/* Gradient background */}
        <div style={{
          position: "absolute", inset: 0,
          background: "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(249,115,22,0.15), transparent), radial-gradient(ellipse 60% 50% at 80% 50%, rgba(45,91,255,0.1), transparent)",
          pointerEvents: "none",
        }} />

        {/* Grid bg */}
        <div className="grid-bg" style={{ position: "absolute", inset: 0, opacity: 0.5 }} />

        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 40px", width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center" }}>

          {/* Left content */}
          <motion.div style={{ opacity: heroOpacity, y: heroY }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 8,
                background: "rgba(249,115,22,0.1)", border: "1px solid rgba(249,115,22,0.3)",
                borderRadius: 100, padding: "6px 16px", marginBottom: 24,
              }}>
                <div style={{ width: 6, height: 6, borderRadius: 3, background: "#f97316", animation: "pulse 2s ease-in-out infinite" }} />
                <span style={{ fontSize: 13, color: "#f97316", fontWeight: 600 }}>AI-Powered Logistics Platform</span>
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              style={{ fontFamily: "'Syne', sans-serif", fontSize: "clamp(40px, 5vw, 64px)", fontWeight: 800, lineHeight: 1.1, marginBottom: 24 }}
            >
              Connect Loads to{" "}
              <span style={{
                background: "linear-gradient(135deg, #f97316, #fbbf24)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              }}>
                Drivers Smarter
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              style={{ fontSize: 18, color: "#94a3b8", lineHeight: 1.7, marginBottom: 36, maxWidth: 520 }}
            >
              The intelligent freight marketplace that uses AI matching, real-time GPS tracking, and smart route optimization to revolutionize transportation logistics.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}
            >
              <Link to="/register" style={{ textDecoration: "none" }}>
                <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, padding: "14px 28px" }}>
                  Start Free Trial <ArrowRight size={18} />
                </button>
              </Link>
              <button
                onClick={() => setVideoModal(true)}
                style={{
                  display: "flex", alignItems: "center", gap: 10,
                  background: "transparent", border: "none", cursor: "pointer",
                  color: "#f1f5f9", fontSize: 15, fontWeight: 500,
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                <div style={{
                  width: 44, height: 44, borderRadius: "50%",
                  background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <Play size={16} fill="white" />
                </div>
                Watch Demo
              </button>
            </motion.div>

            {/* Trust badges */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 40, flexWrap: "wrap" }}
            >
              {["SOC2 Certified", "GDPR Compliant", "ISO 27001"].map((badge) => (
                <div key={badge} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <CheckCircle size={14} color="#22c55e" />
                  <span style={{ fontSize: 13, color: "#64748b" }}>{badge}</span>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right - 3D Scene */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            style={{ height: 500, borderRadius: 24, overflow: "hidden", position: "relative" }}
          >
            <div style={{
              position: "absolute", inset: 0,
              background: "radial-gradient(circle at 50% 50%, rgba(249,115,22,0.05), transparent)",
              borderRadius: 24, zIndex: 1, pointerEvents: "none",
            }} />
            <TruckScene3D />

            {/* Floating info cards */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
              style={{
                position: "absolute", bottom: 40, left: 20, zIndex: 10,
                background: "rgba(17,24,39,0.95)", backdropFilter: "blur(20px)",
                border: "1px solid rgba(249,115,22,0.3)",
                borderRadius: 14, padding: "12px 16px",
                display: "flex", alignItems: "center", gap: 10,
              }}
            >
              <div style={{ width: 8, height: 8, borderRadius: 4, background: "#22c55e", animation: "pulse 2s ease-in-out infinite" }} />
              <div>
                <div style={{ fontSize: 11, color: "#64748b" }}>Live Tracking</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#f1f5f9" }}>12,847 Active Trucks</div>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut", delay: 1 }}
              style={{
                position: "absolute", top: 30, right: 20, zIndex: 10,
                background: "rgba(17,24,39,0.95)", backdropFilter: "blur(20px)",
                border: "1px solid rgba(45,91,255,0.3)",
                borderRadius: 14, padding: "12px 16px",
              }}
            >
              <div style={{ fontSize: 11, color: "#64748b" }}>AI Match Score</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: "#f97316" }}>98.5%</div>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          style={{ position: "absolute", bottom: 30, left: "50%", transform: "translateX(-50%)", cursor: "pointer" }}
          onClick={() => window.scrollTo({ top: window.innerHeight, behavior: "smooth" })}
        >
          <ChevronDown size={24} color="#475569" />
        </motion.div>
      </section>

      {/* ===== STATS SECTION ===== */}
      <section style={{ padding: "80px 40px", maxWidth: 1280, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24 }}>
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              viewport={{ once: true }}
              style={{
                background: "linear-gradient(135deg, rgba(26,34,53,0.8), rgba(17,24,39,0.8))",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 20, padding: "28px 24px",
                textAlign: "center",
                backdropFilter: "blur(10px)",
              }}
            >
              <div style={{
                width: 48, height: 48, borderRadius: 12,
                background: "rgba(249,115,22,0.1)",
                border: "1px solid rgba(249,115,22,0.2)",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 16px",
              }}>
                <stat.icon size={22} color="#f97316" />
              </div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 36, fontWeight: 800, color: "#f97316", marginBottom: 6 }}>
                <CountUp target={stat.value} />
              </div>
              <div style={{ fontSize: 14, color: "#64748b" }}>{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===== FEATURES SECTION ===== */}
      <section id="features" style={{ padding: "80px 40px", maxWidth: 1280, margin: "0 auto" }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ textAlign: "center", marginBottom: 60 }}
        >
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: "rgba(45,91,255,0.1)", border: "1px solid rgba(45,91,255,0.3)",
            borderRadius: 100, padding: "6px 16px", marginBottom: 20,
          }}>
            <Zap size={14} color="#2d5bff" />
            <span style={{ fontSize: 13, color: "#2d5bff", fontWeight: 600 }}>Platform Features</span>
          </div>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "clamp(28px, 4vw, 48px)", fontWeight: 800, marginBottom: 16 }}>
            Everything You Need to{" "}
            <span style={{ background: "linear-gradient(135deg, #f97316, #fbbf24)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Move Smarter
            </span>
          </h2>
          <p style={{ color: "#64748b", fontSize: 17, maxWidth: 600, margin: "0 auto" }}>
            A complete logistics ecosystem powered by artificial intelligence and real-time data.
          </p>
        </motion.div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
          {FEATURES.map((feat, i) => (
            <motion.div
              key={feat.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -6, scale: 1.02 }}
              style={{
                background: "linear-gradient(135deg, rgba(26,34,53,0.8), rgba(17,24,39,0.8))",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 20, padding: "28px",
                backdropFilter: "blur(10px)",
                cursor: "pointer",
                transition: "all 0.3s ease",
                position: "relative", overflow: "hidden",
              }}
            >
              <div style={{
                position: "absolute", top: 0, left: 0, right: 0, height: 2,
                background: `linear-gradient(90deg, transparent, ${feat.color}, transparent)`,
              }} />
              <div style={{
                fontSize: 36, marginBottom: 16, width: 56, height: 56,
                background: `${feat.color}15`, borderRadius: 14,
                border: `1px solid ${feat.color}30`,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {feat.icon}
              </div>
              <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 700, marginBottom: 10, color: "#f1f5f9" }}>
                {feat.title}
              </h3>
              <p style={{ fontSize: 14, color: "#64748b", lineHeight: 1.7 }}>{feat.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section id="how-it-works" style={{ padding: "80px 40px", background: "rgba(17,24,39,0.5)" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ textAlign: "center", marginBottom: 60 }}
          >
            <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "clamp(28px, 4vw, 48px)", fontWeight: 800, marginBottom: 16 }}>
              How TruckConnect Works
            </h2>
            <p style={{ color: "#64748b", fontSize: 17 }}>Three simple steps to start moving cargo efficiently</p>
          </motion.div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 40, position: "relative" }}>
            {/* Connection lines */}
            <div style={{
              position: "absolute", top: 40, left: "25%", right: "25%", height: 2,
              background: "linear-gradient(90deg, transparent, #f97316, transparent)",
              zIndex: 0,
            }} />

            {[
              { step: "01", title: "Post Your Load", desc: "Companies post shipment details including weight, route, deadline, and material type.", icon: Package, color: "#f97316" },
              { step: "02", title: "AI Matches Drivers", desc: "Our engine scores and ranks available drivers based on proximity, capacity, rating, and fuel efficiency.", icon: Zap, color: "#2d5bff" },
              { step: "03", title: "Track & Deliver", desc: "Monitor real-time delivery progress, get ETA updates, and receive instant notifications on completion.", icon: MapPin, color: "#22c55e" },
            ].map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.2 }}
                viewport={{ once: true }}
                style={{ textAlign: "center", position: "relative", zIndex: 1 }}
              >
                <div style={{
                  width: 80, height: 80, borderRadius: "50%",
                  background: `linear-gradient(135deg, ${step.color}22, ${step.color}11)`,
                  border: `2px solid ${step.color}40`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  margin: "0 auto 20px",
                  boxShadow: `0 0 30px ${step.color}20`,
                }}>
                  <step.icon size={28} color={step.color} />
                </div>
                <div style={{ fontSize: 12, color: step.color, fontWeight: 700, letterSpacing: "0.15em", marginBottom: 10 }}>
                  STEP {step.step}
                </div>
                <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 20, fontWeight: 700, marginBottom: 12 }}>{step.title}</h3>
                <p style={{ color: "#64748b", fontSize: 14, lineHeight: 1.7, maxWidth: 280, margin: "0 auto" }}>{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section style={{ padding: "80px 40px", maxWidth: 1280, margin: "0 auto" }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ textAlign: "center", marginBottom: 50 }}
        >
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "clamp(28px, 4vw, 44px)", fontWeight: 800, marginBottom: 12 }}>
            Trusted by Industry Leaders
          </h2>
        </motion.div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 }}
              viewport={{ once: true }}
              style={{
                background: "linear-gradient(135deg, rgba(26,34,53,0.8), rgba(17,24,39,0.8))",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 20, padding: 28,
              }}
            >
              <div style={{ display: "flex", gap: 4, marginBottom: 16 }}>
                {[...Array(t.rating)].map((_, j) => <Star key={j} size={16} color="#f97316" fill="#f97316" />)}
              </div>
              <p style={{ fontSize: 15, color: "#94a3b8", lineHeight: 1.7, marginBottom: 20 }}>"{t.text}"</p>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#f1f5f9" }}>{t.name}</div>
                <div style={{ fontSize: 12, color: "#475569" }}>{t.role}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section style={{ padding: "80px 40px" }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          style={{
            maxWidth: 800, margin: "0 auto",
            background: "linear-gradient(135deg, rgba(249,115,22,0.15), rgba(45,91,255,0.1))",
            border: "1px solid rgba(249,115,22,0.2)",
            borderRadius: 28, padding: "60px 40px",
            textAlign: "center",
            position: "relative", overflow: "hidden",
          }}
        >
          <div style={{
            position: "absolute", top: -50, right: -50,
            width: 200, height: 200, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(249,115,22,0.15), transparent)",
          }} />
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "clamp(24px, 4vw, 40px)", fontWeight: 800, marginBottom: 16 }}>
            Ready to Transform Your Logistics?
          </h2>
          <p style={{ color: "#94a3b8", fontSize: 16, marginBottom: 36, maxWidth: 500, margin: "0 auto 36px" }}>
            Join 3,200+ companies and 12,000+ drivers already using TruckConnect. Start your free 14-day trial today.
          </p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/register?role=company" style={{ textDecoration: "none" }}>
              <button className="btn-primary" style={{ padding: "14px 32px", fontSize: 15, display: "flex", alignItems: "center", gap: 8 }}>
                I'm a Company <ArrowRight size={18} />
              </button>
            </Link>
            <Link to="/register?role=driver" style={{ textDecoration: "none" }}>
              <button className="btn-secondary" style={{ padding: "14px 32px", fontSize: 15 }}>
                I'm a Driver
              </button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer style={{
        padding: "40px 40px 24px",
        borderTop: "1px solid rgba(255,255,255,0.06)",
        maxWidth: 1280, margin: "0 auto",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 22 }}>🚛</span>
            <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 18 }}>TruckConnect</span>
          </div>
          <div style={{ color: "#475569", fontSize: 13 }}>
            © 2025 TruckConnect. All rights reserved.
          </div>
          <div style={{ display: "flex", gap: 24 }}>
            {["Privacy", "Terms", "Support", "API Docs"].map((link) => (
              <a key={link} href="#" style={{ color: "#475569", fontSize: 13, textDecoration: "none" }}
                onMouseEnter={(e) => e.target.style.color = "#f97316"}
                onMouseLeave={(e) => e.target.style.color = "#475569"}
              >
                {link}
              </a>
            ))}
          </div>
        </div>
      </footer>

      {/* Video Modal */}
      <AnimatePresence>
        {videoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setVideoModal(false)}
            style={{
              position: "fixed", inset: 0, zIndex: 1000,
              background: "rgba(0,0,0,0.85)", backdropFilter: "blur(10px)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "#111827", borderRadius: 20, padding: 30,
                maxWidth: 700, width: "90%",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
                <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 20, fontWeight: 700 }}>Platform Demo</h3>
                <button onClick={() => setVideoModal(false)} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer", fontSize: 24 }}>×</button>
              </div>
              <div style={{ background: "#0a0e1a", borderRadius: 12, aspectRatio: "16/9", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ textAlign: "center", color: "#64748b" }}>
                  <div style={{ fontSize: 60, marginBottom: 16 }}>🎬</div>
                  <div>Demo video would be embedded here</div>
                  <div style={{ fontSize: 13, marginTop: 8 }}>Connect your YouTube/Vimeo URL in production</div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 1024px) {
          .hero-grid { grid-template-columns: 1fr !important; }
          .features-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .stats-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .testimonials-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 768px) {
          nav { padding: 0 20px !important; }
          nav > div:nth-child(2) { display: none; }
          section { padding: 50px 20px !important; }
          .features-grid, .steps-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
