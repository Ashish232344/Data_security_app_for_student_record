const mongoose = require("mongoose");

const correctionRequestSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, immutable: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true, immutable: true },
  studentId: { type: String, required: true, trim: true, maxlength: 40 },
  field: { type: String, required: true, enum: ["name", "email", "phone", "date_of_birth", "address", "parent_contact", "attendance"] },
  requestedValue: { type: String, required: true, trim: true, maxlength: 500 },
  attendanceDate: { type: Date, default: null },
  attendanceSource: { type: String, enum: ["portal", "legacy"], default: "portal" },
  explanation: { type: String, trim: true, maxlength: 1200, default: "" },
  status: { type: String, enum: ["pending", "approved", "declined"], default: "pending" },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  reviewedAt: { type: Date, default: null },
}, { timestamps: true, autoIndex: false });

correctionRequestSchema.index({ schoolId: 1, student: 1, createdAt: -1 });
correctionRequestSchema.index({ schoolId: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model("CorrectionRequest", correctionRequestSchema);
