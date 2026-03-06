import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import PageShell from "../components/PageShell";
import { fetchDashboard, fetchMeetings } from "../services/api";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from "recharts";

const COLORS = ["#198f6d", "#f59e0b", "#ef4444"];

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [meetings, setMeetings] = useState([]);

  useEffect(() => {
    fetchDashboard().then(setDashboard);
    fetchMeetings().then(setMeetings);
  }, []);

  const productivityData = useMemo(
    () =>
      meetings.map((meeting) => ({
        name: meeting.title.slice(0, 15),
        score: meeting.productivityScore || 0
      })),
    [meetings]
  );

  const distribution = meetings[0]
    ? [
        { name: "Productive", value: 65 },
        { name: "Off Topic", value: 20 },
        { name: "Silent", value: 15 }
      ]
    : [];

  return (
    <PageShell title="Meeting Analytics Dashboard" subtitle="Track outcomes, productivity, topic focus, and participation.">
      {dashboard && (
        <div className="stagger-grid mb-4 grid gap-3 md:grid-cols-3">
          <Stat label="Number of Meetings" value={dashboard.totalMeetings} />
          <Stat label="Total Tasks Assigned" value={dashboard.totalTasksAssigned} />
          <Stat label="Avg Productivity" value={`${Number(dashboard.averageProductivityScore).toFixed(1)}%`} />
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="panel p-4">
          <h3 className="mb-3 font-semibold">Productivity Scores</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productivityData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="score" fill="#198f6d" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="panel p-4">
          <h3 className="mb-3 font-semibold">Time Distribution</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={distribution} dataKey="value" nameKey="name" outerRadius={110} label>
                  {distribution.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </PageShell>
  );
}

function Stat({ label, value }) {
  return (
    <div className="panel-soft p-4">
      <p className="text-xs uppercase text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-brand-700">{value}</p>
    </div>
  );
}
