const mongoose = require("mongoose");

const decisionSchema = new mongoose.Schema(
  {
    meetingId: { type: mongoose.Schema.Types.ObjectId, ref: "Meeting", required: true, index: true },
    text: { type: String, required: true },
    rationale: { type: String, default: "" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Decision", decisionSchema);
