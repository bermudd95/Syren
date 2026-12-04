import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { onAuthStateChanged, signOut as firebaseSignOut } from "firebase/auth";
import { auth } from "../../firebase";
import { homePathForRole, roleFromClaims } from "./roles";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [claims, setClaims] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (next) => {
      setUser(next);
      if (next) {
        try {
          const token = await next.getIdTokenResult(true);
          setClaims(token.claims || {});
        } catch (err) {
          console.warn("Failed to read ID token claims:", err.message);
          setClaims({});
        }
      } else {
        setClaims({});
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const role = useMemo(() => roleFromClaims(claims), [claims]);
  const isAdmin = role === "admin" || claims.admin === true;

  const refreshClaims = useCallback(async () => {
    if (!auth.currentUser) return {};
    const token = await auth.currentUser.getIdTokenResult(true);
    setClaims(token.claims || {});
    return token.claims || {};
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    setUser(null);
    setClaims({});
  }, []);

  const value = useMemo(
    () => ({
      user,
      claims,
      role,
      isAdmin,
      loading,
      homePath: homePathForRole(role),
      refreshClaims,
      signOut,
    }),
    [user, claims, role, isAdmin, loading, refreshClaims, signOut],
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
