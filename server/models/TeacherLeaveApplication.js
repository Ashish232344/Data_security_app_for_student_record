const mongoose = require("mongoose");

const teacherLeaveApplicationSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, immutable: true, index: true },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, immutable: true, index: true },
  teacherName: { type: String, required: true, trim: true, maxlength: 100 },
  employeeId: { type: String, trim: true, uppercase: true, maxlength: 40, default: "" },
  reason: { type: String, required: true, trim: true, maxlength: 1000 },
  fromDate: { type: Date, required: true },
  toDate: { type: Date, required: true },
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
  reviewerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  reviewRemarks: { type: String, trim: true, maxlength: 500, default: "" },
}, { timestamps: true, autoIndex: false });

teacherLeaveApplicationSchema.index({ schoolId: 1, status: 1, createdAt: -1 });
teacherLeaveApplicationSchema.index({ schoolId: 1, teacherId: 1, createdAt: -1 });

module.exports = mongoose.model("TeacherLeaveApplication", teacherLeaveApplicationSchema);
