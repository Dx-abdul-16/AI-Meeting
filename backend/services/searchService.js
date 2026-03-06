const Meeting = require("../models/Meeting");
const Transcript = require("../models/Transcript");

async function searchMeetings(keyword) {
  const meetingMatches = await Meeting.find(
    { $text: { $search: keyword } },
    { score: { $meta: "textScore" } }
  )
    .sort({ score: { $meta: "textScore" } })
    .limit(20)
    .lean();

  const transcriptMatches = await Transcript.find(
    { $text: { $search: keyword } },
    { score: { $meta: "textScore" } }
  )
    .sort({ score: { $meta: "textScore" } })
    .limit(20)
    .lean();

  const meetingIdsFromTranscript = transcriptMatches.map((t) => t.meetingId?.toString()).filter(Boolean);
  const extraMeetings = meetingIdsFromTranscript.length
    ? await Meeting.find({ _id: { $in: meetingIdsFromTranscript } }).lean()
    : [];

  const dedup = new Map();
  [...meetingMatches, ...extraMeetings].forEach((m) => {
    dedup.set(m._id.toString(), m);
  });

  return Array.from(dedup.values());
}

module.exports = {
  searchMeetings
};
