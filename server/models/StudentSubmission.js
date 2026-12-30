const mongoose = require("mongoose");

const studentSubmissionSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, immutable: true },
  workId: { type: mongoose.Schema.Types.ObjectId, ref: "TeacherWork", required: true, immutable: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true, immutable: true },
  studentId: { type: String, required: true, trim: true, maxlength: 40 },
  answer: { type: String, trim: true, maxlength: 5000, default: "" },
  attachmentName: { type: String, trim: true, maxlength: 160, default: "" },
  attachmentType: { type: String, enum: ["", "image/png", "image/jpeg", "image/webp"], default: "" },
  attachmentData: { type: String, default: "", select: false },
  status: { type: String, enum: ["submitted", "reviewed"], default: "submitted" },
  feedback: { type: String, trim: true, maxlength: 2000, default: "" },
  score: { type: Number, min: 0, default: null },
  maxScore: { type: Number, min: 0, default: null },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
}, { timestamps: true, autoIndex: false });

studentSubmissionSchema.index({ schoolId: 1, workId: 1, student: 1 }, { unique: true });

module.exports = mongoose.model("StudentSubmission", studentSubmissionSchema);
