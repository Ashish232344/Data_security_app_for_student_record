const mongoose = require("mongoose");

const leaveApplicationSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, immutable: true, index: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true, index: true },
  studentName: { type: String, required: true, trim: true, maxlength: 100 },
  usn: { type: String, required: true, trim: true, maxlength: 40, index: true },
  section: { type: String, required: true, trim: true, maxlength: 80, index: true },
  reason: { type: String, required: true, trim: true, maxlength: 1000 },
  fromDate: { type: Date, required: true },
  toDate: { type: Date, required: true },
  proofName: { type: String, required: true, maxlength: 160 },
  proofType: { type: String, required: true, enum: ["application/pdf", "image/png", "image/jpeg", "image/webp"] },
  proofData: { type: String, required: true, maxlength: 2_000_000 },
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
  reviewerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  reviewRemarks: { type: String, trim: true, maxlength: 500, default: "" },
}, { timestamps: true, autoIndex: false });

leaveApplicationSchema.index({ schoolId: 1, status: 1, updatedAt: -1 });
leaveApplicationSchema.index({ schoolId: 1, usn: 1, createdAt: -1 });

module.exports = mongoose.model("LeaveApplication", leaveApplicationSchema);
