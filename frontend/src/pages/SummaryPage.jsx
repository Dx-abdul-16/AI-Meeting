import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import PageShell from "../components/PageShell";
import { fetchMeetings } from "../services/api";

export default function SummaryPage() {
  const [meetings, setMeetings] = useState([]);

  useEffect(() => {
    fetchMeetings().then(setMeetings);
  }, []);

  return (
    <PageShell title="AI Summary Page" subtitle="Summaries, key points, decisions, sentiment, and conflict insights.">
      <div className="stagger-grid space-y-4">
        {meetings.map((meeting) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={meeting.id}
            className="panel p-6"
          >
            <h3 className="text-xl font-bold text-slate-900">{meeting.title}</h3>
            <p className="mt-2 text-sm text-slate-700">{meeting.summary}</p>
            <p className="mt-1 text-xs text-slate-500">
              Language: {meeting.sourceLanguage || "en"} to {meeting.targetLanguage || "en"}
            </p>
            <p className="mt-3 text-sm"><strong>Sentiment:</strong> {meeting.sentiment}</p>
            <p className="text-sm"><strong>Conflict detected:</strong> {meeting.conflictDetected ? "Yes" : "No"}</p>
            <div className="mt-3">
              <h4 className="font-medium">Key Points</h4>
              <ul className="list-disc pl-5 text-sm text-slate-700">
                {(meeting.keyPoints || []).map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </div>
            <div className="mt-3">
              <h4 className="font-medium">Decisions</h4>
              <ul className="list-disc pl-5 text-sm text-slate-700">
                {(meeting.decisions || []).map((decision, idx) => (
                  <li key={idx}>{decision}</li>
                ))}
              </ul>
            </div>
            <p className="mt-3 text-sm text-brand-700"><strong>Late Joiner Catch-up:</strong> {meeting.catchupSummary}</p>
          </motion.div>
        ))}
      </div>
    </PageShell>
  );
}
