import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AnimatePresence, motion } from "framer-motion";
import "./styles/globals.css";
import LoadingScreen from "./components/ui/LoadingScreen";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AppProvider } from "./context/AppContext";

// Lazy load pages for performance
const LandingPage = lazy(() => import("./pages/Landing"));
const LoginPage = lazy(() => import("./pages/Login"));
const RegisterPage = lazy(() => import("./pages/Register"));
const CompanyDashboard = lazy(() => import("./pages/CompanyDashboard"));
const DriverDashboard = lazy(() => import("./pages/DriverDashboard"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const TrackingMap = lazy(() => import("./pages/TrackingMap"));
const Analytics = lazy(() => import("./pages/Analytics"));
const ChatPage = lazy(() => import("./pages/Chat"));
const LoadsPage = lazy(() => import("./pages/Loads"));
const PaymentsPage = lazy(() => import("./pages/Payments"));
const ProfilePage = lazy(() => import("./pages/Profile"));
const DriversPage = lazy(() => import("./pages/Drivers"));

const PageWrapper = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.3, ease: "easeOut" }}
    style={{ minHeight: "100vh" }}
  >
    {children}
  </motion.div>
);

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }
  return <PageWrapper>{children}</PageWrapper>;
};

function AppRoutes() {
  const { user } = useAuth();
  const location = useLocation();

  const getDashboardRoute = () => {
    if (!user) return "/login";
    switch (user.role) {
      case "admin": return "/admin";
      case "company": return "/company";
      case "driver": return "/driver";
      default: return "/login";
    }
  };

  return (
    <Suspense fallback={<LoadingScreen />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<PageWrapper><LandingPage /></PageWrapper>} />
          <Route path="/login" element={<PageWrapper><LoginPage /></PageWrapper>} />
          <Route path="/register" element={<PageWrapper><RegisterPage /></PageWrapper>} />
          <Route path="/dashboard" element={<Navigate to={getDashboardRoute()} replace />} />

          {/* Company routes */}
          <Route path="/company/*" element={
            <ProtectedRoute allowedRoles={["company", "admin"]}>
              <CompanyDashboard />
            </ProtectedRoute>
          } />

          {/* Driver routes */}
          <Route path="/driver/*" element={
            <ProtectedRoute allowedRoles={["driver", "admin"]}>
              <DriverDashboard />
            </ProtectedRoute>
          } />

          {/* Admin routes */}
          <Route path="/admin/*" element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          } />

          {/* Shared routes */}
          <Route path="/tracking/:loadId?" element={
            <ProtectedRoute allowedRoles={["company", "driver", "admin"]}>
              <TrackingMap />
            </ProtectedRoute>
          } />
          <Route path="/analytics" element={
            <ProtectedRoute allowedRoles={["company", "admin"]}>
              <Analytics />
            </ProtectedRoute>
          } />
          <Route path="/chat/:userId?" element={
            <ProtectedRoute allowedRoles={["company", "driver", "admin"]}>
              <ChatPage />
            </ProtectedRoute>
          } />
          <Route path="/loads" element={
            <ProtectedRoute allowedRoles={["company", "admin"]}>
              <LoadsPage />
            </ProtectedRoute>
          } />
          <Route path="/payments" element={
            <ProtectedRoute allowedRoles={["company", "driver", "admin"]}>
              <PaymentsPage />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute allowedRoles={["company", "driver", "admin"]}>
              <ProfilePage />
            </ProtectedRoute>
          } />
          <Route path="/drivers" element={
            <ProtectedRoute allowedRoles={["company", "admin"]}>
              <DriversPage />
            </ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <Router>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "#1a2235",
                color: "#f1f5f9",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "14px",
                fontFamily: "'DM Sans', sans-serif",
                backdropFilter: "blur(10px)",
              },
              success: {
                iconTheme: { primary: "#22c55e", secondary: "#0a0e1a" },
              },
              error: {
                iconTheme: { primary: "#ef4444", secondary: "#0a0e1a" },
              },
            }}
          />
        </Router>
      </AppProvider>
    </AuthProvider>
  );
}

export default App;
