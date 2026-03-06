import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import PageShell from "../components/PageShell";
import { generateVoiceOver, uploadMeeting } from "../services/api";
import { useMeetingProgress } from "../hooks/useMeetingProgress";

const SUPPORTED_MEDIA_TYPES = "audio/*,video/*,.mp3,.wav,.m4a,.mp4,.mov,.webm,.mkv";

export default function UploadPage() {
  const [form, setForm] = useState({
    title: "",
    participants: "",
    sourceLanguage: "en",
    targetLanguage: "en",
    aiProvider: "gemini"
  });
  const [mediaFile, setMediaFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [voiceUrl, setVoiceUrl] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const { progress } = useMeetingProgress();

  const acceptedLabel = useMemo(
    () => "Supported: mp3, wav, m4a, mp4, mov, webm, mkv",
    []
  );

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!mediaFile) {
      return;
    }
    setLoading(true);
    setVoiceUrl("");
    setErrorMessage("");
    try {
      const payload = new FormData();
      payload.append("title", form.title);
      payload.append("participants", form.participants);
      payload.append("sourceLanguage", form.sourceLanguage);
      payload.append("targetLanguage", form.targetLanguage);
      payload.append("aiProvider", form.aiProvider);
      payload.append("mediaFile", mediaFile);
      const data = await uploadMeeting(payload);
      setResult(data);
    } catch (error) {
      const backendMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Failed to process meeting. Please check backend services.";
      setErrorMessage(String(backendMessage));
    } finally {
      setLoading(false);
    }
  };

  const onGenerateVoice = async () => {
    if (!result?.summary) {
      return;
    }
    setVoiceLoading(true);
    try {
      const voice = await generateVoiceOver({
        text: result.summary,
        language: form.targetLanguage,
        provider: "gemini",
        voiceName: "Kore"
      });
      if (voice?.audioBase64) {
        const mimeType = voice.mimeType || "audio/wav";
        setVoiceUrl(`data:${mimeType};base64,${voice.audioBase64}`);
      }
    } finally {
      setVoiceLoading(false);
    }
  };

  return (
    <PageShell title="Meeting Upload" subtitle="Upload audio/video and trigger AI processing.">
      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="panel float-in grid gap-3 p-6"
        onSubmit={onSubmit}
      >
        <input
          className="rounded-xl border p-3"
          placeholder="Meeting title"
          value={form.title}
          onChange={(e) => {
            setErrorMessage("");
            setForm({ ...form, title: e.target.value });
          }}
          required
        />
        <input
          className="rounded-xl border p-3"
          placeholder="Participants (comma separated)"
          value={form.participants}
          onChange={(e) => {
            setErrorMessage("");
            setForm({ ...form, participants: e.target.value });
          }}
          required
        />
        <label className="grid gap-1 rounded-xl border p-3 text-slate-700">
          <span className="text-sm font-medium">Meeting media file</span>
          <input
            type="file"
            accept={SUPPORTED_MEDIA_TYPES}
            onChange={(e) => {
              setErrorMessage("");
              setMediaFile(e.target.files?.[0] || null);
            }}
            required
          />
          <span className="text-xs text-slate-500">{acceptedLabel}</span>
        </label>
        <div className="grid gap-3 md:grid-cols-3">
          <select
            className="rounded-xl border p-3"
            value={form.sourceLanguage}
            onChange={(e) => {
              setErrorMessage("");
              setForm({ ...form, sourceLanguage: e.target.value });
            }}
          >
            <option value="en">English</option>
            <option value="hi">Hindi</option>
            <option value="ta">Tamil</option>
            <option value="te">Telugu</option>
            <option value="es">Spanish</option>
            <option value="fr">French</option>
          </select>
          <select
            className="rounded-xl border p-3"
            value={form.targetLanguage}
            onChange={(e) => {
              setErrorMessage("");
              setForm({ ...form, targetLanguage: e.target.value });
            }}
          >
            <option value="en">English Output</option>
            <option value="hi">Hindi Output</option>
            <option value="ta">Tamil Output</option>
            <option value="te">Telugu Output</option>
            <option value="es">Spanish Output</option>
            <option value="fr">French Output</option>
          </select>
          <select
            className="rounded-xl border p-3"
            value={form.aiProvider}
            onChange={(e) => {
              setErrorMessage("");
              setForm({ ...form, aiProvider: e.target.value });
            }}
          >
            <option value="gemini">Gemini</option>
            <option value="openai">OpenAI</option>
          </select>
        </div>
        <button
          className="btn-primary rounded-xl p-3 font-semibold"
          disabled={loading}
          type="submit"
        >
          {loading ? "Processing..." : "Process Meeting"}
        </button>
      </motion.form>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="panel-soft mt-4 p-4 text-sm text-teal-900"
      >
        Real-time status: <strong>{progress}</strong>
      </motion.div>

      {errorMessage && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold">Process Meeting failed</p>
          <p className="mt-1">{errorMessage}</p>
        </div>
      )}

      {result && (
        <div className="mt-4 grid gap-4">
          <div className="panel-soft rounded-2xl p-4">
            <h3 className="text-lg font-semibold text-slate-900">AI Summary Voice</h3>
            <p className="mt-2 text-sm text-slate-700">Generate Gemini AI voice for the produced summary.</p>
            <button
              className="btn-primary mt-3 rounded-xl px-4 py-2"
              type="button"
              onClick={onGenerateVoice}
              disabled={voiceLoading}
            >
              {voiceLoading ? "Generating voice..." : "Generate Voice Over"}
            </button>
            {voiceUrl && (
              <audio controls className="mt-3 w-full">
                <source src={voiceUrl} />
              </audio>
            )}
          </div>
          <pre className="overflow-x-auto rounded-2xl bg-slate-900 p-4 text-xs text-green-200 shadow-xl">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </PageShell>
  );
}
