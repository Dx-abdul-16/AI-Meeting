import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import PageShell from "../components/PageShell";
import { askMeeting, fetchMeetings } from "../services/api";

export default function ChatPage() {
  const [meetings, setMeetings] = useState([]);
  const [meetingId, setMeetingId] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [aiProvider, setAiProvider] = useState("gemini");

  useEffect(() => {
    fetchMeetings().then((data) => {
      setMeetings(data);
      if (data.length) setMeetingId(String(data[0].id));
    });
  }, []);

  const onAsk = async (e) => {
    e.preventDefault();
    if (!meetingId || !question.trim()) return;
    const response = await askMeeting(meetingId, question, aiProvider);
    setAnswer(response.answer);
  };

  return (
    <PageShell title="AI Meeting Chat Assistant" subtitle="Ask contextual questions about any past meeting.">
      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={onAsk}
        className="panel p-6"
      >
        <select
          className="mb-3 w-full rounded-xl border p-3"
          value={meetingId}
          onChange={(e) => setMeetingId(e.target.value)}
        >
          {meetings.map((meeting) => (
            <option key={meeting.id} value={meeting.id}>
              {meeting.title}
            </option>
          ))}
        </select>

        <input
          className="w-full rounded-xl border p-3"
          value={question}
          placeholder="What tasks were assigned to me?"
          onChange={(e) => setQuestion(e.target.value)}
        />
        <select
          className="mt-3 w-full rounded-xl border p-3"
          value={aiProvider}
          onChange={(e) => setAiProvider(e.target.value)}
        >
          <option value="gemini">Gemini</option>
          <option value="openai">OpenAI</option>
        </select>

        <button className="btn-primary mt-3 rounded-xl px-4 py-2" type="submit">
          Ask
        </button>
      </motion.form>

      {answer && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="panel-soft mt-4 p-4 text-brand-900"
        >
          <p className="font-semibold">AI Answer</p>
          <p className="mt-1 text-sm">{answer}</p>
        </motion.div>
      )}
    </PageShell>
  );
}
