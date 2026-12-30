const mongoose = require("mongoose");

const teacherWorkSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, immutable: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
  course: { type: String, required: true, trim: true, maxlength: 30 },
  section: { type: String, required: true, uppercase: true, trim: true, maxlength: 20, match: /^[A-Z0-9][A-Z0-9_-]*$/ },
  type: { type: String, required: true, enum: ["assignment", "announcement", "timetable", "result", "document"] },
  subject: { type: String, trim: true, maxlength: 100, default: "" },
  title: { type: String, required: true, trim: true, maxlength: 140 },
  details: { type: String, trim: true, maxlength: 3000, default: "" },
  dueDate: { type: Date, default: null },
  studentId: { type: String, trim: true, maxlength: 40, default: "" },
  score: { type: Number, min: 0, default: null },
  maxScore: { type: Number, min: 0, default: null },
  day: { type: String, trim: true, maxlength: 15, default: "" },
  startTime: { type: String, trim: true, maxlength: 10, default: "" },
  endTime: { type: String, trim: true, maxlength: 10, default: "" },
  room: { type: String, trim: true, maxlength: 80, default: "" },
  documentName: { type: String, trim: true, maxlength: 160, default: "" },
  documentType: { type: String, enum: ["", "application/pdf", "image/png", "image/jpeg", "image/webp"], default: "" },
  documentData: { type: String, maxlength: 2_000_000, select: false, default: "" },
}, { timestamps: true, autoIndex: false });

teacherWorkSchema.index({ schoolId: 1, course: 1, section: 1, type: 1, createdAt: -1 });
teacherWorkSchema.index({ schoolId: 1, studentId: 1, type: 1 });

module.exports = mongoose.model("TeacherWork", teacherWorkSchema);
