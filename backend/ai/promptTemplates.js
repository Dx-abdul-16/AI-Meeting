const analysisPrompt = (transcript) => `
You are an expert meeting analyst.
Analyze the transcript and return STRICT JSON with this exact schema:
{
  "title": "string",
  "summary": "string",
  "keyPoints": ["string"],
  "decisions": [
    {
      "text": "string",
      "rationale": "string"
    }
  ],
  "actionItems": [
    {
      "task": "string",
      "assignedTo": "string",
      "deadline": "string",
      "priority": "low|medium|high"
    }
  ],
  "productivity": {
    "score": 0,
    "timeDistribution": {
      "productive": 0,
      "offTopic": 0,
      "silent": 0
    },
    "mostDiscussedTopics": ["string"],
    "speakerParticipation": [
      {
        "speaker": "string",
        "percent": 0
      }
    ]
  },
  "conflicts": [
    {
      "topic": "string",
      "description": "string",
      "severity": "low|medium|high"
    }
  ],
  "sentiment": {
    "overallTone": "positive|neutral|negative|mixed",
    "confidence": 0
  },
  "lateJoinerCatchUp": "string"
}

Rules:
- Keep summary concise and factual.
- If data is missing, use best-effort inference with clear short values.
- Productivity percentages must add up to 100.
- Return valid JSON only, no markdown.

Transcript:
${transcript}
`;

const chatPrompt = (context, question) => `
You answer questions about past meetings.
Use only the provided context. If unknown, say it is not in the meetings.

Context:
${context}

Question:
${question}
`;

module.exports = {
  analysisPrompt,
  chatPrompt
};
