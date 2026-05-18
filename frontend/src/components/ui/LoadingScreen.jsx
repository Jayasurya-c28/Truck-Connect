import React, { useEffect, useState } from "react";

export default function LoadingScreen() {
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("Initializing TruckConnect...");

  const messages = [
    "Initializing TruckConnect...",
    "Loading route data...",
    "Connecting to fleet...",
    "Almost ready...",
  ];

  useEffect(() => {
    let idx = 0;
    const msgInterval = setInterval(() => {
      idx = (idx + 1) % messages.length;
      setMessage(messages[idx]);
    }, 600);

    const progInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progInterval);
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 100);

    return () => {
      clearInterval(msgInterval);
      clearInterval(progInterval);
    };
  }, []);

  return (
    <div
      style={{
        position: "fixed", inset: 0,
        background: "#0a0e1a",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        zIndex: 9999,
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      {/* Animated rings */}
      <div style={{ position: "relative", width: 120, height: 120, marginBottom: 40 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{
            position: "absolute", inset: i * 15,
            borderRadius: "50%",
            border: "2px solid transparent",
            borderTopColor: i === 0 ? "#f97316" : i === 1 ? "#2d5bff" : "#22c55e",
            animation: `spin ${0.8 + i * 0.3}s linear infinite ${i % 2 === 1 ? "reverse" : ""}`,
          }} />
        ))}
        {/* Truck icon center */}
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 32,
        }}>
          🚛
        </div>
      </div>

      {/* Logo */}
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <h1 style={{
          fontFamily: "'Syne', sans-serif",
          fontSize: 28, fontWeight: 800,
          background: "linear-gradient(135deg, #f97316, #fbbf24)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          marginBottom: 4,
        }}>
          TruckConnect
        </h1>
        <p style={{ color: "#64748b", fontSize: 13 }}>Smart Logistics Platform</p>
      </div>

      {/* Progress */}
      <div style={{ width: 240 }}>
        <div style={{
          height: 4, background: "rgba(255,255,255,0.08)",
          borderRadius: 2, overflow: "hidden", marginBottom: 12,
        }}>
          <div style={{
            height: "100%",
            width: `${Math.min(progress, 100)}%`,
            background: "linear-gradient(90deg, #f97316, #fbbf24)",
            borderRadius: 2,
            transition: "width 0.1s ease",
            boxShadow: "0 0 10px rgba(249,115,22,0.5)",
          }} />
        </div>
        <p style={{ color: "#64748b", fontSize: 12, textAlign: "center" }}>{message}</p>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
