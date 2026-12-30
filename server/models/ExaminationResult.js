const mongoose = require("mongoose");

const scoreSchema = new mongoose.Schema({
  code: { type: String, required: true, uppercase: true, trim: true, maxlength: 20 },
  marks: { type: Number, required: true, min: 0, max: 1000 },
}, { _id: false });
const scoreVersionSchema = new mongoose.Schema({
  changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  changedAt: { type: Date, default: Date.now },
  scores: { type: [scoreSchema], default: [] },
}, { _id: false });
const examinationResultSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, immutable: true },
  course: { type: String, required: true, trim: true, maxlength: 30 },
  section: { type: String, required: true, uppercase: true, trim: true, maxlength: 20, match: /^[A-Z0-9][A-Z0-9_-]*$/ },
  academicYear: { type: String, required: true, trim: true, maxlength: 20 },
  examId: { type: mongoose.Schema.Types.ObjectId, ref: "Examination", required: true, immutable: true },
  studentId: { type: String, required: true, trim: true, maxlength: 40 },
  scores: { type: [scoreSchema], default: [] },
  history: { type: [scoreVersionSchema], default: [] },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true, autoIndex: false });

examinationResultSchema.index({ schoolId: 1, examId: 1, studentId: 1 }, { unique: true });
examinationResultSchema.index({ schoolId: 1, course: 1, section: 1, academicYear: 1, studentId: 1 });
module.exports = mongoose.model("ExaminationResult", examinationResultSchema);
