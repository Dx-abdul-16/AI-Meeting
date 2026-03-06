import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

const items = [
  { path: "/", label: "Home" },
  { path: "/upload", label: "Upload" },
  { path: "/transcripts", label: "Transcripts" },
  { path: "/summary", label: "Summary" },
  { path: "/live-summary", label: "Live Summary" },
  { path: "/actions", label: "Actions" },
  { path: "/dashboard", label: "Dashboard" },
  { path: "/chat", label: "AI Chat" }
];

export default function Navbar() {
  const location = useLocation();
  const token = localStorage.getItem("auth_token");
  const role = localStorage.getItem("auth_role") || "ROLE_USER";
  const name = localStorage.getItem("auth_name") || "Guest";
  const visibleItems = items.filter((item) => item.path !== "/dashboard" || role === "ROLE_ADMIN");

  const logout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_role");
    localStorage.removeItem("auth_name");
    localStorage.removeItem("auth_email");
    window.location.href = "/login";
  };

  return (
    <nav className="sticky top-0 z-30 px-4 pt-3 md:px-8">
      <div className="pill-nav mx-auto flex max-w-6xl flex-wrap items-center gap-2 rounded-2xl px-4 py-3">
        <div className="mr-3 rounded-xl bg-emerald-900 px-3 py-1.5 text-sm font-extrabold tracking-wide text-emerald-50">
          AI Meeting Intelligence
        </div>
        {visibleItems.map((item) => (
          <div key={item.path} className="relative">
            {location.pathname === item.path && (
              <motion.div
                layoutId="active-tab"
                className="absolute inset-0 rounded-full bg-emerald-700 shadow"
                transition={{ type: "spring", stiffness: 400, damping: 34 }}
              />
            )}
            <Link
              to={item.path}
              className={`relative rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                location.pathname === item.path
                  ? "text-white"
                  : "bg-slate-200/70 text-slate-700 hover:bg-slate-300/70"
              }`}
            >
              {item.label}
            </Link>
          </div>
        ))}
        <div className="ml-auto flex items-center gap-2">
          {token ? (
            <>
              <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">
                {name} ({role.replace("ROLE_", "")})
              </span>
              <button
                type="button"
                onClick={logout}
                className="rounded-full bg-slate-800 px-4 py-1.5 text-sm font-semibold text-white"
              >
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="rounded-full bg-emerald-700 px-4 py-1.5 text-sm font-semibold text-white">
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
