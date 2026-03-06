from fastapi import APIRouter
from app.models.schemas import (
    ProcessRequest,
    ProcessResponse,
    ChatRequest,
    ChatResponse,
    LiveSummaryRequest,
    LiveSummaryResponse,
    VoiceRequest,
    VoiceResponse,
)
from app.services.ai_pipeline import run_full_pipeline, ask_context_chat, summarize_live_chunk, gemini_voice

router = APIRouter(prefix="/api/ai", tags=["ai"])


@router.post('/process', response_model=ProcessResponse)
def process_meeting(req: ProcessRequest):
    return run_full_pipeline(req)


@router.post('/chat', response_model=ChatResponse)
def meeting_chat(req: ChatRequest):
    return ChatResponse(answer=ask_context_chat(req.question, req.context, req.aiProvider))


@router.post('/live-summary', response_model=LiveSummaryResponse)
def live_summary(req: LiveSummaryRequest):
    summary = summarize_live_chunk(req, req.aiProvider)
    return LiveSummaryResponse(summary=summary, language=req.targetLanguage)


@router.post('/voice-over', response_model=VoiceResponse)
def voice_over(req: VoiceRequest):
    return gemini_voice(req.text, req.language, req.voiceName, req.provider)
