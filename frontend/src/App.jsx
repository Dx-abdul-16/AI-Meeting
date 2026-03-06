import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "./components/Navbar";
import LandingPage from "./pages/LandingPage";
import UploadPage from "./pages/UploadPage";
import TranscriptPage from "./pages/TranscriptPage";
import SummaryPage from "./pages/SummaryPage";
import ActionItemsPage from "./pages/ActionItemsPage";
import DashboardPage from "./pages/DashboardPage";
import ChatPage from "./pages/ChatPage";
import LiveSummaryPage from "./pages/LiveSummaryPage";
import LoginPage from "./pages/LoginPage";

function RequireAuth({ children, adminOnly = false }) {
  const token = localStorage.getItem("auth_token");
  const role = localStorage.getItem("auth_role");

  if (!token) return <Navigate to="/login" replace />;
  if (adminOnly && role !== "ROLE_ADMIN") return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const location = useLocation();

  return (
    <div className="min-h-screen">
      <Navbar />
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.24, ease: "easeOut" }}
        >
          <Routes location={location}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<RequireAuth><LandingPage /></RequireAuth>} />
            <Route path="/upload" element={<RequireAuth><UploadPage /></RequireAuth>} />
            <Route path="/transcripts" element={<RequireAuth><TranscriptPage /></RequireAuth>} />
            <Route path="/summary" element={<RequireAuth><SummaryPage /></RequireAuth>} />
            <Route path="/actions" element={<RequireAuth><ActionItemsPage /></RequireAuth>} />
            <Route path="/dashboard" element={<RequireAuth adminOnly><DashboardPage /></RequireAuth>} />
            <Route path="/live-summary" element={<RequireAuth><LiveSummaryPage /></RequireAuth>} />
            <Route path="/chat" element={<RequireAuth><ChatPage /></RequireAuth>} />
          </Routes>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
