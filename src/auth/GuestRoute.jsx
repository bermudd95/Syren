import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

/** Redirect authenticated users away from login/register toward their home. */
export default function GuestRoute({ children }) {
  const { user, homePath, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <p className="text-sm text-slate-300">Loading…</p>
      </div>
    );
  }

  if (user) {
    return <Navigate to={homePath} replace />;
  }

  return children;
}
