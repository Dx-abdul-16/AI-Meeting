const fs = require("fs");
const OpenAI = require("openai");

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function transcribeAudio(filePath) {
  const fileStream = fs.createReadStream(filePath);

  const transcription = await client.audio.transcriptions.create({
    file: fileStream,
    model: "gpt-4o-mini-transcribe",
    response_format: "verbose_json"
  });

  const rawText = transcription.text || "";
  const segments = (transcription.segments || []).map((segment, idx) => ({
    speaker: `Speaker ${segment.speaker || idx + 1}`,
    text: segment.text || "",
    start: segment.start || 0,
    end: segment.end || 0
  }));

  return {
    rawText,
    speakerSegments: segments
  };
}

module.exports = {
  transcribeAudio
};
