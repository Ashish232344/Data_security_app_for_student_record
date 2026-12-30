const mongoose = require("mongoose");

const timetableEntrySchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, immutable: true },
  course: { type: String, required: true, trim: true, maxlength: 30 },
  section: { type: String, required: true, uppercase: true, trim: true, maxlength: 20, match: /^[A-Z0-9][A-Z0-9_-]*$/ },
  academicYear: { type: String, required: true, trim: true, maxlength: 20 },
  day: { type: String, required: true, enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] },
  period: { type: Number, required: true, min: 1, max: 6 },
  subjectCode: { type: String, required: true, trim: true, uppercase: true, maxlength: 20 },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  startTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
  endTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
  room: { type: String, trim: true, maxlength: 40, default: "" },
}, { timestamps: true, autoIndex: false });

timetableEntrySchema.index({ schoolId: 1, course: 1, section: 1, academicYear: 1, day: 1, period: 1 }, { unique: true });
module.exports = mongoose.model("TimetableEntry", timetableEntrySchema);
