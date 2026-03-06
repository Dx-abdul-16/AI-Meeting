import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import PageShell from "../components/PageShell";
import { fetchMeetings, searchMeetings } from "../services/api";

export default function TranscriptPage() {
  const [meetings, setMeetings] = useState([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetchMeetings().then(setMeetings);
  }, []);

  const onSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) {
      setMeetings(await fetchMeetings());
      return;
    }
    setMeetings(await searchMeetings(query));
  };

  return (
    <PageShell title="Meeting Transcript Viewer" subtitle="Search and inspect transcripts from past meetings.">
      <form className="panel mb-5 flex gap-2 p-3" onSubmit={onSearch}>
        <input
          className="w-full rounded-xl border p-3"
          value={query}
          placeholder="Search meetings, e.g. database discussion"
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="btn-primary rounded-xl px-5" type="submit">Search</button>
      </form>

      <div className="stagger-grid space-y-4">
        {meetings.map((meeting) => (
          <motion.article
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            key={meeting.id}
            className="panel p-5"
          >
            <h3 className="text-lg font-bold text-slate-900">{meeting.title}</h3>
            <p className="text-xs text-slate-500">{meeting.date}</p>
            <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{meeting.transcript}</p>
          </motion.article>
        ))}
      </div>
    </PageShell>
  );
}
