import ReactDOM from "react-dom/client";
import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import "tailwindcss";

import { AuthProvider } from "./auth/AuthContext";
import ProtectedRoute from "./auth/ProtectedRoute";
import GuestRoute from "./auth/GuestRoute";
import { ROLES } from "./auth/roles";

import App from "./App";
import SettingsPage from "./pages/SettingsPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import RequestAssistance from "./pages/RequestAssistance";
import AdminRequests from "./pages/AdminRequests";
import AdminRequestView from "./pages/AdminRequestView";
import RoleSelect from "./pages/RoleSelect";
import SecurityLogin from "./pages/SecurityLogin";
import GuardDashboard from "./pages/GuardDashboard";
import CheckIn from "./pages/GuardCheckIn";
import CheckOut from "./pages/GuardCheckOut";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public entry */}
          <Route path="/roleSelect" element={<RoleSelect />} />
          <Route
            path="/login"
            element={
              <GuestRoute>
                <LoginPage intendedRole={ROLES.CLIENT} />
              </GuestRoute>
            }
          />
          <Route
            path="/login/client"
            element={
              <GuestRoute>
                <LoginPage intendedRole={ROLES.CLIENT} />
              </GuestRoute>
            }
          />
          <Route
            path="/login/admin"
            element={
              <GuestRoute>
                <LoginPage intendedRole={ROLES.ADMIN} title="Admin Login" />
              </GuestRoute>
            }
          />
          <Route
            path="/login/guard"
            element={
              <GuestRoute>
                <SecurityLogin />
              </GuestRoute>
            }
          />
          <Route
            path="/register"
            element={
              <GuestRoute>
                <RegisterPage />
              </GuestRoute>
            }
          />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* Client */}
          <Route
            path="/"
            element={
              <ProtectedRoute roles={[ROLES.CLIENT, ROLES.ADMIN]}>
                <App />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/request-assistance"
            element={
              <ProtectedRoute roles={[ROLES.CLIENT, ROLES.ADMIN]}>
                <RequestAssistance />
              </ProtectedRoute>
            }
          />

          {/* Guard */}
          <Route
            path="/guard/dashboard"
            element={
              <ProtectedRoute roles={[ROLES.GUARD, ROLES.ADMIN]}>
                <GuardDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/guard/check-in"
            element={
              <ProtectedRoute roles={[ROLES.GUARD, ROLES.ADMIN]}>
                <CheckIn />
              </ProtectedRoute>
            }
          />
          <Route
            path="/guard/check-out"
            element={
              <ProtectedRoute roles={[ROLES.GUARD, ROLES.ADMIN]}>
                <CheckOut />
              </ProtectedRoute>
            }
          />

          {/* Admin */}
          <Route
            path="/admin/requests"
            element={
              <ProtectedRoute roles={[ROLES.ADMIN]}>
                <AdminRequests />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/requests/:id"
            element={
              <ProtectedRoute roles={[ROLES.ADMIN]}>
                <AdminRequestView />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/roleSelect" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  </React.StrictMode>,
);
