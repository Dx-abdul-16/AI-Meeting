const mongoose = require("mongoose");

const actionItemSchema = new mongoose.Schema(
  {
    meetingId: { type: mongoose.Schema.Types.ObjectId, ref: "Meeting", required: true, index: true },
    task: { type: String, required: true },
    assignedTo: { type: String, default: "Unassigned" },
    deadline: { type: String, default: "TBD" },
    priority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
    status: { type: String, enum: ["open", "in_progress", "done"], default: "open" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("ActionItem", actionItemSchema);
