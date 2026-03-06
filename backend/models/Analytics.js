const mongoose = require("mongoose");

const analyticsSchema = new mongoose.Schema(
  {
    meetingId: { type: mongoose.Schema.Types.ObjectId, ref: "Meeting", required: true, unique: true },
    productivityScore: { type: Number, min: 0, max: 100, default: 0 },
    timeDistribution: {
      productive: { type: Number, default: 0 },
      offTopic: { type: Number, default: 0 },
      silent: { type: Number, default: 0 }
    },
    mostDiscussedTopics: [{ type: String }],
    speakerParticipation: [
      {
        speaker: String,
        percent: Number
      }
    ],
    conflicts: [
      {
        topic: String,
        description: String,
        severity: { type: String, enum: ["low", "medium", "high"], default: "low" }
      }
    ],
    sentiment: {
      overallTone: { type: String, default: "neutral" },
      confidence: { type: Number, default: 0 }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Analytics", analyticsSchema);
