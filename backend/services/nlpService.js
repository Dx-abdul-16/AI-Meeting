const OpenAI = require("openai");
const { analysisPrompt, chatPrompt } = require("../ai/promptTemplates");

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

function sanitizeJson(str) {
  const match = str.match(/\{[\s\S]*\}/);
  return match ? match[0] : str;
}

async function analyzeTranscript(transcript) {
  const completion = await client.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [{ role: "user", content: analysisPrompt(transcript) }],
    temperature: 0.2
  });

  const content = completion.choices?.[0]?.message?.content || "{}";
  const parsed = JSON.parse(sanitizeJson(content));
  return parsed;
}

async function askMeetingQuestion(context, question) {
  const completion = await client.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [{ role: "user", content: chatPrompt(context, question) }],
    temperature: 0.1
  });

  return completion.choices?.[0]?.message?.content?.trim() || "No answer generated.";
}

module.exports = {
  analyzeTranscript,
  askMeetingQuestion
};
