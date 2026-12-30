const mongoose = require("mongoose");

const attendanceEntrySchema = new mongoose.Schema({
  studentId: { type: String, required: true, trim: true, maxlength: 40 },
  studentName: { type: String, required: true, trim: true, maxlength: 100 },
  status: { type: String, required: true, enum: ["Present", "Absent", "Late", "Unmarked"] },
}, { _id: false });
const attendanceChangeSchema = new mongoose.Schema({
  changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  changedAt: { type: Date, default: Date.now },
  changedCount: { type: Number, min: 0, required: true },
}, { _id: false });

const attendanceSessionSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, immutable: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  course: { type: String, required: true, trim: true, maxlength: 30 },
  section: { type: String, required: true, uppercase: true, trim: true, maxlength: 20, match: /^[A-Z0-9][A-Z0-9_-]*$/ },
  date: { type: Date, required: true },
  entries: { type: [attendanceEntrySchema], default: [] },
  changeHistory: { type: [attendanceChangeSchema], default: [] },
}, { timestamps: true, autoIndex: false });

attendanceSessionSchema.index({ schoolId: 1, course: 1, section: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("AttendanceSession", attendanceSessionSchema);
