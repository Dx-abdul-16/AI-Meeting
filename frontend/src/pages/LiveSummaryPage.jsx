import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import PageShell from "../components/PageShell";
import { generateLiveSummary } from "../services/api";
import { useMeetingProgress } from "../hooks/useMeetingProgress";

export default function LiveSummaryPage() {
  const [transcriptChunk, setTranscriptChunk] = useState("");
  const [runningSummary, setRunningSummary] = useState("");
  const [sourceLanguage, setSourceLanguage] = useState("en");
  const [targetLanguage, setTargetLanguage] = useState("en");
  const [aiProvider, setAiProvider] = useState("gemini");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const transcriptRef = useRef("");
  const [speechSupported, setSpeechSupported] = useState(
    typeof window !== "undefined" &&
      ("SpeechRecognition" in window || "webkitSpeechRecognition" in window)
  );
  const { liveSummary } = useMeetingProgress();

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
      transcriptRef.current = "";
    };
  }, []);

  const onGenerate = async (e, forcedChunk) => {
    if (e) e.preventDefault();
    const chunk = (forcedChunk ?? transcriptChunk).trim();
    if (!chunk) return;
    setLoading(true);
    try {
      const response = await generateLiveSummary({
        transcriptChunk: chunk,
        runningSummary,
        sourceLanguage,
        targetLanguage,
        aiProvider
      });
      setRunningSummary(response.summary || "");
      if (!forcedChunk) {
        setTranscriptChunk("");
      }
    } finally {
      setLoading(false);
    }
  };

  const getSpeechLang = (code) => {
    const map = {
      en: "en-US",
      hi: "hi-IN",
      ta: "ta-IN",
      te: "te-IN",
      es: "es-ES",
      fr: "fr-FR"
    };
    return map[code] || "en-US";
  };

  const startListening = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      setSpeechSupported(false);
      return;
    }
    const recognition = new Recognition();
    recognition.lang = getSpeechLang(sourceLanguage);
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onstart = () => setIsListening(true);
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognition.onresult = async (event) => {
      let interim = "";
      let finalized = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const text = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalized += `${text} `;
        } else {
          interim += `${text} `;
        }
      }
      const combined = `${transcriptRef.current} ${finalized}`.trim();
      transcriptRef.current = combined;
      setTranscriptChunk(`${combined} ${interim}`.trim());

      if (finalized.trim()) {
        await onGenerate(null, finalized.trim());
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    transcriptRef.current = "";
    setIsListening(false);
  };

  return (
    <PageShell
      title="Real-Time Meeting Summarization"
      subtitle="Capture speech or paste transcript chunks to continuously update multilingual meeting summaries."
    >
      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={onGenerate}
        className="panel p-6"
      >
        <div className="grid gap-3 md:grid-cols-3">
          <select
            className="rounded-xl border p-3"
            value={sourceLanguage}
            onChange={(e) => setSourceLanguage(e.target.value)}
          >
            <option value="en">Source: English</option>
            <option value="hi">Source: Hindi</option>
            <option value="ta">Source: Tamil</option>
            <option value="te">Source: Telugu</option>
            <option value="es">Source: Spanish</option>
            <option value="fr">Source: French</option>
          </select>
          <select
            className="rounded-xl border p-3"
            value={targetLanguage}
            onChange={(e) => setTargetLanguage(e.target.value)}
          >
            <option value="en">Output: English</option>
            <option value="hi">Output: Hindi</option>
            <option value="ta">Output: Tamil</option>
            <option value="te">Output: Telugu</option>
            <option value="es">Output: Spanish</option>
            <option value="fr">Output: French</option>
          </select>
          <select
            className="rounded-xl border p-3"
            value={aiProvider}
            onChange={(e) => setAiProvider(e.target.value)}
          >
            <option value="gemini">Gemini</option>
            <option value="openai">OpenAI</option>
          </select>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={startListening}
            disabled={!speechSupported || isListening}
            className="btn-primary rounded-xl px-4 py-2 disabled:opacity-50"
          >
            {isListening ? "Listening..." : "Start Mic Capture"}
          </button>
          <button
            type="button"
            onClick={stopListening}
            disabled={!isListening}
            className="rounded-xl bg-slate-700 px-4 py-2 text-white disabled:opacity-50"
          >
            Stop Capture
          </button>
          {!speechSupported && (
            <p className="self-center text-xs text-amber-700">
              Browser speech recognition not available. Use manual chunk input.
            </p>
          )}
        </div>
        <textarea
          className="mt-3 min-h-28 w-full rounded-xl border p-3"
          placeholder="Paste latest transcript chunk from the meeting..."
          value={transcriptChunk}
          onChange={(e) => setTranscriptChunk(e.target.value)}
        />
        <button
          className="btn-primary mt-3 rounded-xl px-4 py-2 font-semibold"
          disabled={loading}
          type="submit"
        >
          {loading ? "Updating..." : "Update Live Summary"}
        </button>
      </motion.form>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="panel mt-4 p-5">
        <h3 className="font-semibold text-slate-900">Live Transcript Buffer</h3>
        <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
          {transcriptChunk || "No transcript captured yet."}
        </p>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="panel mt-4 p-5">
        <h3 className="font-semibold text-slate-900">Running Summary</h3>
        <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
          {runningSummary || "No summary generated yet."}
        </p>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="panel-soft mt-4 p-4 text-sm text-brand-900">
        WebSocket latest summary event: <strong>{liveSummary || "No event yet"}</strong>
      </motion.div>
    </PageShell>
  );
}
