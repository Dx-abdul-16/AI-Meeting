const mongoose = require("mongoose");

const transcriptSchema = new mongoose.Schema(
  {
    meetingId: { type: mongoose.Schema.Types.ObjectId, ref: "Meeting", required: true, index: true },
    rawText: { type: String, required: true },
    speakerSegments: [
      {
        speaker: String,
        text: String,
        start: Number,
        end: Number
      }
    ]
  },
  { timestamps: true }
);

transcriptSchema.index({ rawText: "text" });

module.exports = mongoose.model("Transcript", transcriptSchema);
