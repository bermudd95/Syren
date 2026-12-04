import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { loginPathForRole, ROLES } from "./roles";

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
      <p className="text-sm text-slate-300">Checking session…</p>
    </div>
  );
}

/**
 * Requires a signed-in Firebase user.
 * Optional `roles` limits access to those app roles (admin always passes admin routes).
 */
export default function ProtectedRoute({
  children,
  roles,
  redirectTo,
}) {
  const { user, role, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingScreen />;

  if (!user) {
    const fallback =
      redirectTo ||
      loginPathForRole(
        Array.isArray(roles) && roles.length === 1 ? roles[0] : ROLES.CLIENT,
      );
    return (
      <Navigate to={fallback} replace state={{ from: location.pathname }} />
    );
  }

  if (Array.isArray(roles) && roles.length > 0) {
    const allowed =
      roles.includes(role) || (isAdmin && roles.includes(ROLES.ADMIN));
    if (!allowed) {
      // Signed in but wrong role — send to their home, not login
      const home =
        role === ROLES.ADMIN
          ? "/admin/requests"
          : role === ROLES.GUARD
            ? "/guard/dashboard"
            : "/";
      return <Navigate to={home} replace />;
    }
  }

  return children;
}
