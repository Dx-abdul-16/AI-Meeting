import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Upload, ScrollText, Sparkles, Waves, ListChecks, BarChart3, Bot } from "lucide-react";
import PageShell from "../components/PageShell";

export default function LandingPage() {
  const modules = [
    ["Upload Meeting", "/upload", Upload, "Capture and process new meetings"],
    ["View Transcripts", "/transcripts", ScrollText, "Explore searchable transcript history"],
    ["AI Summaries", "/summary", Sparkles, "Instant concise summaries and highlights"],
    ["Live Summarization", "/live-summary", Waves, "Real-time meeting updates with motion"],
    ["Action Items", "/actions", ListChecks, "Task ownership and deadlines at a glance"],
    ["Analytics Dashboard", "/dashboard", BarChart3, "Trend and productivity intelligence"],
    ["Meeting Chatbot", "/chat", Bot, "Ask context-aware questions about meetings"]
  ];

  return (
    <PageShell
      title="AI Meeting Intelligence Assistant"
      subtitle="Record, transcribe, analyze, and search every team meeting with AI-generated insights."
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="stagger-grid grid gap-5 md:grid-cols-2"
      >
        {modules.map(([label, link, Icon, detail]) => (
          <Link
            key={link}
            to={link}
            className="glass-card group relative overflow-hidden rounded-3xl p-6 transition hover:-translate-y-1 hover:shadow-2xl"
          >
            <div className="absolute -right-8 -top-8 h-20 w-20 rounded-full bg-emerald-100/60 blur-xl transition group-hover:scale-125" />
            <div className="mb-4 inline-flex rounded-2xl bg-emerald-900 p-2 text-emerald-50">
              <Icon size={20} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900">{label}</h3>
            <p className="mt-2 text-base text-slate-600">{detail}</p>
            <div className="mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition group-hover:w-24" />
          </Link>
        ))}
      </motion.div>
    </PageShell>
  );
}
