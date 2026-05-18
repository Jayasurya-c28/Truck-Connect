import axios from "axios";

// Mock data moved from pages for centralized management
export const MOCK_DATA = {
  stats: [
    { label: "Total Loads", value: "247", change: "+12%", up: true, color: "#f97316", bg: "rgba(249,115,22,0.1)" },
    { label: "Active Drivers", value: "38", change: "+5%", up: true, color: "#2d5bff", bg: "rgba(45,91,255,0.1)" },
    { label: "In Transit", value: "24", change: "+8%", up: true, color: "#a855f7", bg: "rgba(168,85,247,0.1)" },
    { label: "Delivered Today", value: "18", change: "-3%", up: false, color: "#22c55e", bg: "rgba(34,197,94,0.1)" },
  ],
  recentLoads: [
    { id: "L-1042", from: "Mumbai", to: "Pune", weight: "8.5T", driver: "Ramesh K.", status: "transit", eta: "2h 15m", score: 97, payment: 28000, posted: "2h ago" },
    { id: "L-1041", from: "Delhi", to: "Jaipur", weight: "12T", driver: "Suresh M.", status: "delivered", eta: "—", score: 94, payment: 8500, posted: "1d ago" },
    { id: "L-1040", from: "Chennai", to: "Bangalore", weight: "6T", driver: "Pending", status: "pending", eta: "—", score: null, payment: 18000, posted: "3h ago" },
    { id: "L-1039", from: "Hyderabad", to: "Nagpur", weight: "15T", driver: "Vikram P.", status: "assigned", eta: "Tomorrow", score: 89, payment: 14000, posted: "5h ago" },
  ],
  drivers: [
    { id: "D-1021", name: "Ramesh Kumar", city: "Mumbai", vehicle: "Heavy Truck", rating: 4.9, status: "active", online: true, color: "#f97316", avatar: "R" },
    { id: "D-1020", name: "Suresh Mehta", city: "Delhi", vehicle: "Container", rating: 4.8, status: "active", online: true, color: "#2d5bff", avatar: "S" },
    { id: "D-1019", name: "Vikram Patel", city: "Ahmedabad", vehicle: "Mini Truck", rating: 4.7, status: "active", online: false, color: "#22c55e", avatar: "V" },
  ],
  revenueTrend: [
    { month: "Jan", revenue: 185000, loads: 42 },
    { month: "Feb", revenue: 210000, loads: 48 },
    { month: "Mar", revenue: 195000, loads: 45 },
    { month: "Apr", revenue: 245000, loads: 58 },
    { month: "May", revenue: 280000, loads: 65 },
    { month: "Jun", revenue: 310000, loads: 72 },
  ],
};

const api = {
  // Stats
  getDashboardStats: async () => {
    // Simulate API delay
    await new Promise(r => setTimeout(r, 800));
    return MOCK_DATA.stats;
  },

  // Loads
  getLoads: async (params = {}) => {
    await new Promise(r => setTimeout(r, 600));
    let filtered = [...MOCK_DATA.recentLoads];
    if (params.status && params.status !== "all") {
      filtered = filtered.filter(l => l.status === params.status);
    }
    return filtered;
  },

  // Drivers
  getDrivers: async () => {
    await new Promise(r => setTimeout(r, 700));
    return MOCK_DATA.drivers;
  },

  // Analytics
  getRevenueTrend: async () => {
    await new Promise(r => setTimeout(r, 1000));
    return MOCK_DATA.revenueTrend;
  },

  // Post a new load
  createLoad: async (loadData) => {
    await new Promise(r => setTimeout(r, 1500));
    const newLoad = {
      id: `L-${Math.floor(1000 + Math.random() * 9000)}`,
      ...loadData,
      status: "pending",
      posted: "Just now",
      score: Math.floor(80 + Math.random() * 20),
    };
    // In a real app, we'd add to DB. Here we just return.
    return newLoad;
  }
};

export default api;
