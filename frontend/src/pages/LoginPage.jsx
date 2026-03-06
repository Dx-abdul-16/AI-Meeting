import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import PageShell from "../components/PageShell";
import { loginUser, registerUser } from "../services/api";

export default function LoginPage() {
  const navigate = useNavigate();
  const token = localStorage.getItem("auth_token");
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (token) {
    return <Navigate to="/" replace />;
  }

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = isRegister
        ? await registerUser(form)
        : await loginUser({ email: form.email, password: form.password });

      localStorage.setItem("auth_token", response.token);
      localStorage.setItem("auth_role", response.role);
      localStorage.setItem("auth_name", response.name);
      localStorage.setItem("auth_email", response.email);
      navigate("/");
    } catch (err) {
      const status = err?.response?.status;
      const data = err?.response?.data;
      const backendMessage =
        (typeof data === "string" ? data : data?.message || data?.error) ||
        (status === 401 || status === 403 ? "Invalid email or password" : "") ||
        err?.message ||
        "Authentication failed";
      const message = status ? `${backendMessage} (HTTP ${status})` : backendMessage;
      setError(String(message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell title="Sign In" subtitle="Login as user/admin or create a new user account.">
      <motion.form
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="panel mx-auto grid max-w-xl gap-3 p-6"
        onSubmit={onSubmit}
      >
        {isRegister && (
          <input
            className="rounded-xl border p-3"
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        )}
        <input
          className="rounded-xl border p-3"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <input
          className="rounded-xl border p-3"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="btn-primary rounded-xl p-3 font-semibold" disabled={loading} type="submit">
          {loading ? "Please wait..." : isRegister ? "Create Account" : "Login"}
        </button>
        <button
          type="button"
          className="rounded-xl border border-slate-300 p-3 text-sm font-semibold text-slate-700"
          onClick={() => {
            setError("");
            setIsRegister((prev) => !prev);
          }}
        >
          {isRegister ? "Already have an account? Login" : "New user? Register"}
        </button>
      </motion.form>
    </PageShell>
  );
}
