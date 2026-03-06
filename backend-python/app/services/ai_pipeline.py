import base64
import json
import mimetypes
import os
import subprocess
import tempfile
from pathlib import Path
from typing import Any
from urllib import request as urlrequest
from urllib.error import HTTPError, URLError

from dotenv import load_dotenv
from openai import OpenAI

from app.models.schemas import (
    ProcessRequest,
    ProcessResponse,
    ActionItem,
    Analytics,
    LiveSummaryRequest,
    VoiceResponse,
)

load_dotenv()


def _safe_openai_client() -> OpenAI | None:
    key = os.getenv("OPENAI_API_KEY")
    if not key:
        return None
    return OpenAI(api_key=key)


def _gemini_key() -> str | None:
    return os.getenv("GEMINI_API_KEY")


def _extract_json(raw: str) -> dict:
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        start = raw.find("{")
        end = raw.rfind("}")
        if start != -1 and end != -1 and end > start:
            try:
                return json.loads(raw[start:end + 1])
            except json.JSONDecodeError:
                return {}
    return {}


def _is_video(file_path: str) -> bool:
    return Path(file_path).suffix.lower() in {".mp4", ".mov", ".webm", ".mkv"}


def _read_transcript_fallback(audio_file_path: str) -> str:
    path = Path(audio_file_path)
    txt_alternative = path.with_suffix(".txt")
    if txt_alternative.exists():
        return txt_alternative.read_text(encoding="utf-8")
    return (
        "Speaker 1: We need to finish the backend API this week. "
        "Speaker 2: I will work on the database schema. "
        "Speaker 3: The UI design should be completed by Friday."
    )


def _convert_video_to_wav(video_path: str) -> str | None:
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp_file:
        out_path = tmp_file.name
    command = [
        "ffmpeg",
        "-y",
        "-i",
        video_path,
        "-vn",
        "-acodec",
        "pcm_s16le",
        "-ar",
        "16000",
        "-ac",
        "1",
        out_path,
    ]
    try:
        subprocess.run(command, check=True, capture_output=True)
        return out_path
    except Exception:
        try:
            Path(out_path).unlink(missing_ok=True)
        except Exception:
            pass
        return None


def _gemini_api_call(payload: dict, model: str) -> dict:
    key = _gemini_key()
    if not key:
        raise RuntimeError("GEMINI_API_KEY is not set.")

    endpoint = (
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        f"?key={key}"
    )
    req = urlrequest.Request(
        endpoint,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urlrequest.urlopen(req, timeout=120) as response:
            return json.loads(response.read().decode("utf-8"))
    except (HTTPError, URLError) as exc:
        raise RuntimeError(f"Gemini API request failed: {exc}") from exc


def _gemini_text(prompt: str) -> str:
    model = os.getenv("GEMINI_TEXT_MODEL", "gemini-2.0-flash")
    payload = {"contents": [{"parts": [{"text": prompt}]}]}
    data = _gemini_api_call(payload, model)

    candidates = data.get("candidates", [])
    if not candidates:
        return ""
    parts = candidates[0].get("content", {}).get("parts", [])
    return "".join(part.get("text", "") for part in parts).strip()


def _gemini_transcribe_media(file_path: str, source_language: str) -> str:
    path = Path(file_path)
    if not path.exists():
        return _read_transcript_fallback(file_path)

    mime_type, _ = mimetypes.guess_type(str(path))
    if not mime_type:
        mime_type = "audio/mpeg"

    encoded = base64.b64encode(path.read_bytes()).decode("utf-8")
    prompt = (
        "Transcribe this meeting media to plain text and include speaker labels when possible. "
        f"Source language code is {source_language}. Return transcript only."
    )
    model = os.getenv("GEMINI_TRANSCRIBE_MODEL", "gemini-2.0-flash")
    payload = {
        "contents": [{
            "parts": [
                {"text": prompt},
                {"inline_data": {"mime_type": mime_type, "data": encoded}},
            ]
        }]
    }
    data = _gemini_api_call(payload, model)
    candidates = data.get("candidates", [])
    if not candidates:
        return _read_transcript_fallback(file_path)
    parts = candidates[0].get("content", {}).get("parts", [])
    transcript = "".join(part.get("text", "") for part in parts).strip()
    return transcript or _read_transcript_fallback(file_path)


def transcribe_media(file_path: str, source_language: str = "en", ai_provider: str = "openai") -> str:
    provider = (ai_provider or "openai").lower()
    path = Path(file_path)

    if provider == "gemini":
        try:
            return _gemini_transcribe_media(file_path, source_language)
        except Exception:
            return _read_transcript_fallback(file_path)

    client = _safe_openai_client()
    if client is None:
        return _read_transcript_fallback(file_path)

    if not path.exists():
        return _read_transcript_fallback(file_path)

    transcription_target = str(path)
    cleanup_path = None
    if _is_video(str(path)):
        converted = _convert_video_to_wav(str(path))
        if converted:
            transcription_target = converted
            cleanup_path = converted
        else:
            return _read_transcript_fallback(file_path)

    try:
        with Path(transcription_target).open("rb") as media_file:
            transcript = client.audio.transcriptions.create(
                model=os.getenv("OPENAI_TRANSCRIBE_MODEL", "whisper-1"),
                file=media_file,
                response_format="text",
                language=source_language,
            )
        return str(transcript)
    except Exception:
        return _read_transcript_fallback(file_path)
    finally:
        if cleanup_path:
            Path(cleanup_path).unlink(missing_ok=True)


def _fallback_analysis(
    transcript: str, title: str, source_language: str, target_language: str
) -> dict:
    return {
        "generatedTitle": f"{title} - Progress Review",
        "summary": "The team reviewed engineering priorities, assigned ownership, and aligned deadlines.",
        "keyPoints": [
            "Backend API work was prioritized",
            "Database schema ownership was assigned",
            "UI delivery deadline was aligned",
        ],
        "decisions": [
            "Finish backend API this week",
            "Complete UI design by Friday",
        ],
        "actionItems": [
            {
                "task": "Backend API development",
                "assignedTo": "Rahul",
                "deadline": "Monday",
                "status": "OPEN",
            },
            {
                "task": "UI design",
                "assignedTo": "Arun",
                "deadline": "Friday",
                "status": "OPEN",
            },
        ],
        "analytics": {
            "productiveDiscussion": 65,
            "offTopicDiscussion": 20,
            "silentTime": 15,
            "productivityScore": 82,
        },
        "sentiment": "Neutral-Positive",
        "conflictDetected": False,
        "catchupSummary": "The meeting focused on API, DB schema, and UI deadlines.",
        "mostDiscussedTopics": ["Backend API", "Database schema", "UI design"],
        "speakerParticipation": json.dumps({"Speaker 1": 40, "Speaker 2": 30, "Speaker 3": 30}),
        "sourceLanguage": source_language,
        "targetLanguage": target_language,
    }


def _analysis_prompt(
    transcript: str,
    title: str,
    participants: str,
    source_language: str,
    target_language: str,
) -> str:
    return f"""
You are an expert meeting intelligence assistant.
Analyze this meeting transcript and return JSON with keys:
- generatedTitle (string)
- summary (string)
- keyPoints (array of strings)
- decisions (array of strings)
- actionItems (array of objects with task, assignedTo, deadline, status)
- analytics (object with productiveDiscussion, offTopicDiscussion, silentTime, productivityScore)
- sentiment (string)
- conflictDetected (boolean)
- catchupSummary (string)
- mostDiscussedTopics (array of strings)
- speakerParticipation (stringified JSON object)

Meeting title hint: {title}
Participants: {participants}
Source language code: {source_language}
Target language code for final outputs: {target_language}
Transcript:
{transcript}
"""


def _openai_analyze(prompt: str) -> dict:
    client = _safe_openai_client()
    if client is None:
        return {}

    completion = client.responses.create(
        model=os.getenv("OPENAI_MODEL", "gpt-4.1-mini"),
        input=prompt,
        temperature=0.2,
    )
    return _extract_json(completion.output_text)


def _gemini_analyze(prompt: str) -> dict:
    try:
        text = _gemini_text(prompt)
        return _extract_json(text)
    except Exception:
        return {}


def analyze_transcript_with_llm(
    transcript: str,
    title: str,
    participants: str,
    source_language: str,
    target_language: str,
    ai_provider: str,
) -> dict:
    prompt = _analysis_prompt(transcript, title, participants, source_language, target_language)
    provider = (ai_provider or "openai").lower()

    if provider == "gemini":
        parsed = _gemini_analyze(prompt)
    else:
        parsed = _openai_analyze(prompt)

    if not parsed:
        return _fallback_analysis(transcript, title, source_language, target_language)
    return parsed


def summarize_live_chunk(req: LiveSummaryRequest, ai_provider: str = "openai") -> str:
    provider = (ai_provider or "openai").lower()
    prompt = f"""
You generate a concise running meeting summary.
Update the running summary using only the new chunk.
Return plain text in target language code: {req.targetLanguage}

Current running summary:
{req.runningSummary}

New transcript chunk (source language {req.sourceLanguage}):
{req.transcriptChunk}
"""
    if provider == "gemini":
        try:
            text = _gemini_text(prompt).strip()
            return text or f"{req.runningSummary} {req.transcriptChunk}".strip()[:1200]
        except Exception:
            pass

    client = _safe_openai_client()
    if client is None:
        base = req.runningSummary.strip()
        incoming = req.transcriptChunk.strip()
        if not base:
            return f"[{req.targetLanguage}] {incoming}"
        return f"{base} {incoming}"[:1200]

    completion = client.responses.create(
        model=os.getenv("OPENAI_MODEL", "gpt-4.1-mini"),
        input=prompt,
        temperature=0.2,
    )
    return completion.output_text.strip()


def ask_context_chat(question: str, context: str, ai_provider: str = "openai") -> str:
    provider = (ai_provider or "openai").lower()
    prompt = f"""
You answer user questions strictly using the provided context.
Context:
{context}

Question:
{question}

Return a concise answer.
"""

    if provider == "gemini":
        try:
            text = _gemini_text(prompt).strip()
            if text:
                return text
        except Exception:
            pass

    client = _safe_openai_client()
    if client is None:
        return "Based on meeting context, your assigned tasks include UI design and testing."

    completion = client.responses.create(
        model=os.getenv("OPENAI_MODEL", "gpt-4.1-mini"),
        input=prompt,
        temperature=0.1,
    )
    return completion.output_text.strip()


def gemini_voice(text: str, language: str = "en", voice_name: str = "Kore", provider: str = "gemini") -> VoiceResponse:
    selected_provider = (provider or "gemini").lower()
    if selected_provider != "gemini":
        return VoiceResponse(audioBase64="", mimeType="audio/wav", provider=selected_provider)

    key = _gemini_key()
    if not key:
        return VoiceResponse(audioBase64="", mimeType="audio/wav", provider="gemini")

    model = os.getenv("GEMINI_TTS_MODEL", "gemini-2.5-flash-preview-tts")
    prompt = f"Speak this in {language}: {text}"
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {
                        "voiceName": voice_name
                    }
                }
            }
        },
    }
    try:
        data = _gemini_api_call(payload, model)
        candidates = data.get("candidates", [])
        if not candidates:
            return VoiceResponse(audioBase64="", mimeType="audio/wav", provider="gemini")
        parts: list[dict[str, Any]] = candidates[0].get("content", {}).get("parts", [])
        for part in parts:
            inline = part.get("inlineData") or part.get("inline_data")
            if inline and inline.get("data"):
                return VoiceResponse(
                    audioBase64=inline.get("data"),
                    mimeType=inline.get("mimeType", "audio/wav"),
                    provider="gemini",
                )
    except Exception:
        pass
    return VoiceResponse(audioBase64="", mimeType="audio/wav", provider="gemini")


def run_full_pipeline(req: ProcessRequest) -> ProcessResponse:
    transcript = transcribe_media(req.audioFilePath, req.sourceLanguage, req.aiProvider)
    analysis = analyze_transcript_with_llm(
        transcript,
        req.title,
        req.participants,
        req.sourceLanguage,
        req.targetLanguage,
        req.aiProvider,
    )

    analytics_obj = analysis.get("analytics", {})
    action_items = analysis.get("actionItems", [])

    return ProcessResponse(
        generatedTitle=analysis.get("generatedTitle", req.title),
        transcript=transcript,
        summary=analysis.get("summary", ""),
        keyPoints=analysis.get("keyPoints", []),
        decisions=analysis.get("decisions", []),
        actionItems=[ActionItem(**item) for item in action_items],
        analytics=Analytics(
            productiveDiscussion=float(analytics_obj.get("productiveDiscussion", 60.0)),
            offTopicDiscussion=float(analytics_obj.get("offTopicDiscussion", 25.0)),
            silentTime=float(analytics_obj.get("silentTime", 15.0)),
            productivityScore=float(analytics_obj.get("productivityScore", 80.0)),
        ),
        sentiment=analysis.get("sentiment", "Neutral"),
        conflictDetected=bool(analysis.get("conflictDetected", False)),
        catchupSummary=analysis.get("catchupSummary", ""),
        mostDiscussedTopics=analysis.get("mostDiscussedTopics", []),
        speakerParticipation=analysis.get("speakerParticipation", "{}"),
        sourceLanguage=analysis.get("sourceLanguage", req.sourceLanguage),
        targetLanguage=analysis.get("targetLanguage", req.targetLanguage),
    )
