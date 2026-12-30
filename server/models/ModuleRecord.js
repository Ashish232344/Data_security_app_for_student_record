const mongoose = require("mongoose");

const moduleRecordSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, immutable: true, index: true },
  module: { type: String, required: true, enum: ["attendance", "subjects", "assignments", "marks", "fees", "class-management", "announcements", "reports"] },
  classId: { type: String, required: true, trim: true, maxlength: 20 },
  className: { type: String, required: true, trim: true, maxlength: 80 },
  title: { type: String, required: true, trim: true, maxlength: 140 },
  details: { type: String, trim: true, maxlength: 2000, default: "" },
  status: { type: String, trim: true, maxlength: 40, default: "Active" },
  date: { type: String, trim: true, maxlength: 30, default: "" },
  amount: { type: Number, min: 0, default: null },
  studentId: { type: String, trim: true, maxlength: 40, default: "" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true, autoIndex: false });
moduleRecordSchema.index({ schoolId: 1, module: 1, classId: 1, createdAt: -1 });
module.exports = mongoose.model("ModuleRecord", moduleRecordSchema);
