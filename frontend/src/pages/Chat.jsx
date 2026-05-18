import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import DashboardLayout from "../components/layout/DashboardLayout";
import { Send, Paperclip, Search, Phone, Video, MoreHorizontal, Check, CheckCheck, Smile, Image, File, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const CONVERSATIONS = [
  { id: 1, name: "Ramesh Kumar", role: "Driver", avatar: "R", color: "#f97316", lastMsg: "I'll reach the pickup in 20 mins", time: "2m", unread: 2, online: true, load: "L-1041" },
  { id: 2, name: "BlueStar Corp", role: "Company", avatar: "B", color: "#2d5bff", lastMsg: "Please confirm the delivery ETA", time: "15m", unread: 0, online: true, load: "L-1039" },
  { id: 3, name: "Suresh Mehta", role: "Driver", avatar: "S", color: "#22c55e", lastMsg: "Delivery completed ✅", time: "1h", unread: 0, online: false, load: "L-1038" },
  { id: 4, name: "FastFreight Inc", role: "Company", avatar: "F", color: "#a855f7", lastMsg: "Can you handle 12T load?", time: "3h", unread: 1, online: false, load: "L-1035" },
  { id: 5, name: "Vikram Patel", role: "Driver", avatar: "V", color: "#f59e0b", lastMsg: "Route changed due to traffic", time: "5h", unread: 0, online: true, load: "L-1033" },
];

const INITIAL_MESSAGES = {
  1: [
    { id: 1, from: "other", text: "Hello! I've started from the warehouse.", time: "09:12", read: true },
    { id: 2, from: "me", text: "Great! The goods are ready for pickup at Gate 3.", time: "09:15", read: true },
    { id: 3, from: "other", text: "Understood. Any special handling instructions?", time: "09:16", read: true },
    { id: 4, from: "me", text: "Yes, the electronics are fragile. Please use padding.", time: "09:18", read: true },
    { id: 5, from: "other", text: "Got it. Will take extra precautions 👍", time: "09:20", read: true },
    { id: 6, from: "other", text: "I'll reach the pickup in 20 mins", time: "10:42", read: false },
  ],
  2: [
    { id: 1, from: "other", text: "Hi, we need an update on Load L-1039", time: "10:00", read: true },
    { id: 2, from: "me", text: "The driver is 45 km away, ETA 2 hours.", time: "10:05", read: true },
    { id: 3, from: "other", text: "Please confirm the delivery ETA", time: "10:30", read: true },
  ],
};

const QUICK_REPLIES = ["On my way!", "Received, thank you.", "ETA updated.", "Delivery confirmed ✅", "Please share the address."];

export default function ChatPage() {
  const { user } = useAuth();
  const [activeConv, setActiveConv] = useState(CONVERSATIONS[0]);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [search, setSearch] = useState("");
  const [showEmojiPick, setShowEmojiPick] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const activeMessages = messages[activeConv.id] || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages, activeConv]);

  // Simulate typing indicator
  useEffect(() => {
    if (activeConv.online) {
      const t = setTimeout(() => setTyping(true), 3000);
      const t2 = setTimeout(() => {
        setTyping(false);
        if (activeConv.id === 1) {
          addMessage(activeConv.id, "Parking now, be there in 5 minutes.", "other");
        }
      }, 5500);
      return () => { clearTimeout(t); clearTimeout(t2); };
    }
  }, [activeConv]);

  const addMessage = (convId, text, from) => {
    const newMsg = {
      id: Date.now(), from, text,
      time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      read: from === "me",
    };
    setMessages((prev) => ({ ...prev, [convId]: [...(prev[convId] || []), newMsg] }));
  };

  const sendMessage = (text = input) => {
    if (!text.trim()) return;
    addMessage(activeConv.id, text, "me");
    setInput("");
    setShowEmojiPick(false);
    // Simulate reply
    setTimeout(() => {
      setTyping(true);
      setTimeout(() => {
        setTyping(false);
        const replies = [
          "Got it, thanks for the update!",
          "Understood, proceeding accordingly.",
          "Will do! Keeping you posted.",
          "Confirmed ✅",
          "On it right now.",
        ];
        addMessage(activeConv.id, replies[Math.floor(Math.random() * replies.length)], "other");
      }, 2000);
    }, 500);
  };

  const filteredConvs = CONVERSATIONS.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) || c.load.toLowerCase().includes(search.toLowerCase())
  );

  const EMOJIS = ["👍", "✅", "🚛", "📦", "⏰", "🔥", "💰", "🗺️", "⚡", "🎯"];

  return (
    <DashboardLayout title="Live Chat" subtitle="Real-time communication with drivers and companies">
      <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: 0, height: "calc(100vh - 180px)", borderRadius: 20, overflow: "hidden", border: "1px solid rgba(255,255,255,0.07)" }}>

        {/* ===== CONVERSATIONS LIST ===== */}
        <div style={{ background: "rgba(13,21,38,0.95)", borderRight: "1px solid rgba(255,255,255,0.06)", display: "flex", flexDirection: "column" }}>
          {/* Header */}
          <div style={{ padding: "18px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "#f1f5f9", marginBottom: 12 }}>Messages</h3>
            <div style={{ position: "relative" }}>
              <Search size={14} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#475569" }} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search conversations..." style={{ width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "9px 12px 9px 34px", color: "#f1f5f9", fontSize: 13, fontFamily: "'DM Sans', sans-serif", outline: "none" }} />
            </div>
          </div>

          {/* List */}
          <div style={{ flex: 1, overflowY: "auto" }}>
            {filteredConvs.map((conv) => (
              <div key={conv.id}
                onClick={() => setActiveConv(conv)}
                style={{
                  display: "flex", gap: 12, padding: "14px 16px",
                  background: activeConv.id === conv.id ? "rgba(249,115,22,0.08)" : "transparent",
                  borderLeft: activeConv.id === conv.id ? "3px solid #f97316" : "3px solid transparent",
                  cursor: "pointer", transition: "all 0.2s",
                  alignItems: "flex-start",
                }}
                onMouseEnter={(e) => { if (activeConv.id !== conv.id) e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
                onMouseLeave={(e) => { if (activeConv.id !== conv.id) e.currentTarget.style.background = "transparent"; }}
              >
                {/* Avatar */}
                <div style={{ position: "relative", flexShrink: 0 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 13, background: `${conv.color}22`, border: `1px solid ${conv.color}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700, color: conv.color }}>
                    {conv.avatar}
                  </div>
                  {conv.online && (
                    <div style={{ position: "absolute", bottom: 1, right: 1, width: 10, height: 10, borderRadius: 5, background: "#22c55e", border: "2px solid #0d1526" }} />
                  )}
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "#f1f5f9", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 140 }}>{conv.name}</span>
                    <span style={{ fontSize: 11, color: "#475569", flexShrink: 0 }}>{conv.time}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 12, color: "#64748b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 160 }}>{conv.lastMsg}</span>
                    <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                      {conv.unread > 0 && (
                        <div style={{ width: 18, height: 18, borderRadius: 9, background: "#f97316", fontSize: 10, color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>
                          {conv.unread}
                        </div>
                      )}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 3 }}>
                    <span style={{ padding: "1px 6px", borderRadius: 4, fontSize: 10, background: `${conv.color}15`, color: conv.color }}>
                      {conv.role}
                    </span>
                    <span style={{ fontSize: 10, color: "#475569" }}>{conv.load}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ===== CHAT AREA ===== */}
        <div style={{ background: "rgba(10,14,26,0.97)", display: "flex", flexDirection: "column" }}>
          {/* Chat header */}
          <div style={{ padding: "14px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ position: "relative" }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: `${activeConv.color}22`, border: `1px solid ${activeConv.color}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700, color: activeConv.color }}>
                  {activeConv.avatar}
                </div>
                {activeConv.online && <div style={{ position: "absolute", bottom: 1, right: 1, width: 9, height: 9, borderRadius: 5, background: "#22c55e", border: "2px solid #0a0e1a" }} />}
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 600, color: "#f1f5f9" }}>{activeConv.name}</div>
                <div style={{ fontSize: 12, color: activeConv.online ? "#22c55e" : "#475569" }}>
                  {activeConv.online ? "● Online" : "○ Offline"} · Load {activeConv.load}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              {[Phone, Video, MoreHorizontal].map((Icon, i) => (
                <button key={i} style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#94a3b8" }}>
                  <Icon size={16} />
                </button>
              ))}
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: "auto", padding: "20px 20px 10px", display: "flex", flexDirection: "column", gap: 8 }}>
            {/* Date divider */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "8px 0" }}>
              <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.06)" }} />
              <span style={{ fontSize: 11, color: "#475569", padding: "3px 10px", background: "rgba(255,255,255,0.04)", borderRadius: 100 }}>Today</span>
              <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.06)" }} />
            </div>

            {activeMessages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.2 }}
                style={{
                  display: "flex",
                  justifyContent: msg.from === "me" ? "flex-end" : "flex-start",
                }}
              >
                {msg.from === "other" && (
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: `${activeConv.color}22`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: activeConv.color, marginRight: 8, flexShrink: 0, alignSelf: "flex-end" }}>
                    {activeConv.avatar}
                  </div>
                )}
                <div style={{
                  maxWidth: "70%",
                  background: msg.from === "me"
                    ? "linear-gradient(135deg, #f97316, #ea6c0a)"
                    : "rgba(26,34,53,0.9)",
                  borderRadius: msg.from === "me" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                  padding: "10px 14px",
                  border: msg.from === "me" ? "none" : "1px solid rgba(255,255,255,0.07)",
                }}>
                  <p style={{ fontSize: 14, color: "white", lineHeight: 1.5, wordBreak: "break-word" }}>{msg.text}</p>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, justifyContent: "flex-end", marginTop: 4 }}>
                    <span style={{ fontSize: 10, color: "rgba(255,255,255,0.5)" }}>{msg.time}</span>
                    {msg.from === "me" && (
                      msg.read ? <CheckCheck size={12} color="rgba(255,255,255,0.7)" /> : <Check size={12} color="rgba(255,255,255,0.4)" />
                    )}
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Typing indicator */}
            <AnimatePresence>
              {typing && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: `${activeConv.color}22`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: activeConv.color }}>
                    {activeConv.avatar}
                  </div>
                  <div style={{ background: "rgba(26,34,53,0.9)", borderRadius: "18px 18px 18px 4px", padding: "12px 16px", border: "1px solid rgba(255,255,255,0.07)", display: "flex", gap: 4, alignItems: "center" }}>
                    {[0, 1, 2].map((i) => (
                      <div key={i} style={{ width: 6, height: 6, borderRadius: 3, background: "#64748b", animation: `bounce ${0.6 + i * 0.1}s ease-in-out infinite alternate`, animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          {/* Quick replies */}
          <div style={{ padding: "8px 20px 0", display: "flex", gap: 8, overflowX: "auto" }}>
            {QUICK_REPLIES.map((qr) => (
              <button key={qr} onClick={() => sendMessage(qr)}
                style={{
                  padding: "5px 12px", borderRadius: 100, fontSize: 12,
                  background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                  color: "#94a3b8", cursor: "pointer", whiteSpace: "nowrap",
                  fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(249,115,22,0.1)"; e.currentTarget.style.borderColor = "rgba(249,115,22,0.3)"; e.currentTarget.style.color = "#f97316"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.color = "#94a3b8"; }}
              >
                {qr}
              </button>
            ))}
          </div>

          {/* Emoji picker */}
          <AnimatePresence>
            {showEmojiPick && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{ padding: "8px 20px", display: "flex", gap: 8 }}>
                {EMOJIS.map((e) => (
                  <button key={e} onClick={() => { setInput(input + e); setShowEmojiPick(false); }}
                    style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", transition: "transform 0.1s" }}
                    onMouseEnter={(el) => el.currentTarget.style.transform = "scale(1.3)"}
                    onMouseLeave={(el) => el.currentTarget.style.transform = "scale(1)"}
                  >{e}</button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Input area */}
          <div style={{ padding: "12px 20px 16px", borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", gap: 10, alignItems: "center" }}>
            <button onClick={() => setShowEmojiPick(!showEmojiPick)}
              style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(255,255,255,0.05)", border: "none", cursor: "pointer", color: showEmojiPick ? "#f97316" : "#64748b", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Smile size={18} />
            </button>
            <button style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(255,255,255,0.05)", border: "none", cursor: "pointer", color: "#64748b", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Paperclip size={18} />
            </button>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              placeholder="Type a message..."
              style={{
                flex: 1, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 12, padding: "11px 16px", color: "#f1f5f9", fontSize: 14,
                fontFamily: "'DM Sans', sans-serif", outline: "none", transition: "border-color 0.2s",
              }}
              onFocus={(e) => e.target.style.borderColor = "rgba(249,115,22,0.4)"}
              onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim()}
              style={{
                width: 42, height: 42, borderRadius: 12, flexShrink: 0,
                background: input.trim() ? "linear-gradient(135deg, #f97316, #ea6c0a)" : "rgba(255,255,255,0.05)",
                border: "none", cursor: input.trim() ? "pointer" : "not-allowed",
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.2s",
                boxShadow: input.trim() ? "0 4px 12px rgba(249,115,22,0.4)" : "none",
              }}
            >
              <Send size={17} color={input.trim() ? "white" : "#475569"} />
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          from { transform: translateY(0); }
          to { transform: translateY(-6px); }
        }
      `}</style>
    </DashboardLayout>
  );
}
