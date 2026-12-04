import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../firebase";
import logo from "../assets/Logo 1.png";
import { homePathForRole, roleFromClaims, ROLES } from "../auth/roles";

export default function LoginPage({
  intendedRole = ROLES.CLIENT,
  title = "Login",
}) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (e) =>
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(
        auth,
        form.email,
        form.password,
      );
      const token = await cred.user.getIdTokenResult(true);
      const role = roleFromClaims(token.claims || {});

      // Admins may use any login form; others should match the form they used
      if (
        intendedRole === ROLES.ADMIN &&
        role !== ROLES.ADMIN &&
        token.claims?.admin !== true
      ) {
        alert(
          "This account does not have admin access. Use the client or guard login, or request an admin claim.",
        );
        await auth.signOut();
        return;
      }

      const from = location.state?.from;
      if (from) {
        navigate(from, { replace: true });
        return;
      }
      navigate(homePathForRole(role), { replace: true });
    } catch (err) {
      console.error("Login error:", err);
      alert(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col justify-center items-center h-screen bg-slate-900">
      <div className="justify-center items-center pb-3">
        <img
          src={logo}
          alt="Logo"
          className="h-40 w-auto rounded-lg"
        />
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white text-black p-6 rounded-xl shadow-xl w-96"
      >
        <h2 className="text-2xl font-semibold mb-4 text-center">{title}</h2>

        <input
          type="email"
          value={form.email}
          name="email"
          placeholder="Email"
          className="w-full p-2 mb-3 border rounded"
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          value={form.password}
          placeholder="Password"
          className="w-full p-2 mb-3 border rounded"
          onChange={handleChange}
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white p-2 rounded disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Login"}
        </button>

        <div className="text-sm mt-3 text-center">
          <Link
            to="/forgot-password"
            className="text-blue-600 hover:underline"
          >
            Forgot Password?
          </Link>{" "}
          |
          <Link
            to="/register"
            className="text-blue-600 hover:underline ml-1"
          >
            Create Account
          </Link>
        </div>
        <p className="text-xs text-center text-slate-500 mt-3">
          <Link to="/roleSelect" className="hover:underline">
            Choose a different role
          </Link>
        </p>
      </form>
    </div>
  );
}
