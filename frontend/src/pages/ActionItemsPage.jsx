import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import PageShell from "../components/PageShell";
import { fetchMeetings } from "../services/api";

export default function ActionItemsPage() {
  const [meetings, setMeetings] = useState([]);

  useEffect(() => {
    fetchMeetings().then(setMeetings);
  }, []);

  const items = meetings.flatMap((meeting) =>
    (meeting.actionItems || []).map((item, idx) => ({
      ...item,
      meetingTitle: meeting.title,
      key: `${meeting.id}-${idx}`
    }))
  );

  return (
    <PageShell title="Action Items Page" subtitle="Tasks, owners, deadlines, and delivery tracking from meetings.">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="panel overflow-hidden"
      >
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100/80 text-slate-700">
            <tr>
              <th className="p-3">Meeting</th>
              <th className="p-3">Task</th>
              <th className="p-3">Assigned To</th>
              <th className="p-3">Deadline</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.key} className="border-t border-slate-200/70 transition hover:bg-emerald-50/40">
                <td className="p-3">{item.meetingTitle}</td>
                <td className="p-3">{item.task}</td>
                <td className="p-3">{item.assignedTo || "Unassigned"}</td>
                <td className="p-3">{item.deadline || "No deadline"}</td>
                <td className="p-3">{item.status || "OPEN"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </PageShell>
  );
}
