const mongoose = require("mongoose");

const meetingSchema = new mongoose.Schema(
  {
    meetingId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    date: { type: Date, default: Date.now, index: true },
    participants: [{ type: String }],
    audioFile: { type: String, required: true },
    transcript: { type: mongoose.Schema.Types.ObjectId, ref: "Transcript" },
    summary: { type: String, default: "" },
    keyPoints: [{ type: String }],
    decisions: [{ type: mongoose.Schema.Types.ObjectId, ref: "Decision" }],
    actionItems: [{ type: mongoose.Schema.Types.ObjectId, ref: "ActionItem" }],
    analytics: { type: mongoose.Schema.Types.ObjectId, ref: "Analytics" },
    productivityScore: { type: Number, default: 0 },
    lateJoinerCatchUp: { type: String, default: "" }
  },
  { timestamps: true }
);

meetingSchema.index({ title: "text", summary: "text" });

module.exports = mongoose.model("Meeting", meetingSchema);
