import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const AuthContext = createContext(null);
const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:8000/api";

// Setup axios defaults
axios.defaults.baseURL = API_BASE;
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("tc_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
axios.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("tc_token");
      localStorage.removeItem("tc_user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("tc_token");
    const savedUser = localStorage.getItem("tc_user");
    if (token && savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        setIsAuthenticated(true);
      } catch {
        localStorage.clear();
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const formData = new FormData();
      formData.append("username", email);
      formData.append("password", password);
      const { data } = await axios.post("/auth/login", formData);
      localStorage.setItem("tc_token", data.access_token);
      localStorage.setItem("tc_user", JSON.stringify(data.user));
      setUser(data.user);
      setIsAuthenticated(true);
      toast.success(`Welcome back, ${data.user.full_name}!`);
      return { success: true, role: data.user.role };
    } catch (err) {
      const msg = err.response?.data?.detail || "Login failed. Please try again.";
      toast.error(msg);
      return { success: false, error: msg };
    }
  }, []);

  const register = useCallback(async (userData) => {
    try {
      const { data } = await axios.post("/auth/register", userData);
      localStorage.setItem("tc_token", data.access_token);
      localStorage.setItem("tc_user", JSON.stringify(data.user));
      setUser(data.user);
      setIsAuthenticated(true);
      toast.success("Account created successfully!");
      return { success: true, role: data.user.role };
    } catch (err) {
      const msg = err.response?.data?.detail || "Registration failed.";
      toast.error(msg);
      return { success: false, error: msg };
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("tc_token");
    localStorage.removeItem("tc_user");
    setUser(null);
    setIsAuthenticated(false);
    toast.success("Logged out successfully");
  }, []);

  const updateUser = useCallback((updates) => {
    const updated = { ...user, ...updates };
    setUser(updated);
    localStorage.setItem("tc_user", JSON.stringify(updated));
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, isLoading, login, register, logout, updateUser }}>
      {!isLoading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
