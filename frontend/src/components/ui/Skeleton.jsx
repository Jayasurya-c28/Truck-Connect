import React from "react";
import { motion } from "framer-motion";

export default function Skeleton({ width = "100%", height = "20px", borderRadius = "8px", className = "" }) {
  return (
    <motion.div
      className={className}
      style={{
        width,
        height,
        borderRadius,
        background: "linear-gradient(90deg, rgba(255,255,255,0.03) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.03) 75%)",
        backgroundSize: "200% 100%",
      }}
      animate={{
        backgroundPosition: ["200% 0", "-200% 0"],
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: "linear",
      }}
    />
  );
}

export function SkeletonCard() {
  return (
    <div style={{ background: "rgba(17,24,39,0.5)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 20, padding: 24 }}>
      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        <Skeleton width="48px" height="48px" borderRadius="12px" />
        <div style={{ flex: 1 }}>
          <Skeleton width="60%" height="18px" style={{ marginBottom: 8 }} />
          <Skeleton width="40%" height="14px" />
        </div>
      </div>
      <Skeleton height="100px" style={{ marginBottom: 16 }} />
      <div style={{ display: "flex", gap: 8 }}>
        <Skeleton width="33%" height="36px" borderRadius="10px" />
        <Skeleton width="33%" height="36px" borderRadius="10px" />
        <Skeleton width="33%" height="36px" borderRadius="10px" />
      </div>
    </div>
  );
}
