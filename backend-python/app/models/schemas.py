from pydantic import BaseModel, Field
from typing import List, Optional


class ActionItem(BaseModel):
    task: str
    assignedTo: Optional[str] = None
    deadline: Optional[str] = None
    status: str = "OPEN"


class Analytics(BaseModel):
    productiveDiscussion: float = Field(default=60.0)
    offTopicDiscussion: float = Field(default=25.0)
    silentTime: float = Field(default=15.0)
    productivityScore: float = Field(default=80.0)


class ProcessRequest(BaseModel):
    audioFilePath: str
    title: str
    participants: str
    sourceLanguage: str = "en"
    targetLanguage: str = "en"
    aiProvider: str = "openai"


class ProcessResponse(BaseModel):
    generatedTitle: str
    transcript: str
    summary: str
    keyPoints: List[str]
    decisions: List[str]
    actionItems: List[ActionItem]
    analytics: Analytics
    sentiment: str
    conflictDetected: bool
    catchupSummary: str
    mostDiscussedTopics: List[str]
    speakerParticipation: str
    sourceLanguage: str
    targetLanguage: str


class LiveSummaryRequest(BaseModel):
    transcriptChunk: str
    runningSummary: str = ""
    sourceLanguage: str = "en"
    targetLanguage: str = "en"
    aiProvider: str = "openai"


class LiveSummaryResponse(BaseModel):
    summary: str
    language: str


class ChatRequest(BaseModel):
    question: str
    context: str
    aiProvider: str = "openai"


class ChatResponse(BaseModel):
    answer: str


class VoiceRequest(BaseModel):
    text: str
    language: str = "en"
    provider: str = "gemini"
    voiceName: str = "Kore"


class VoiceResponse(BaseModel):
    audioBase64: str
    mimeType: str
    provider: str
