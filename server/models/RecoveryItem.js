const mongoose = require("mongoose");

const recoveryItemSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, immutable: true, index: true },
  source: { type: String, required: true, enum: ["campus-data", "module-record", "student", "teacher-assignment", "timetable-entry", "class-section"], immutable: true },
  key: { type: String, required: true, trim: true, maxlength: 80, immutable: true },
  recordId: { type: String, trim: true, maxlength: 120, default: "" },
  objectKey: { type: String, trim: true, maxlength: 200, default: "" },
  value: { type: mongoose.Schema.Types.Mixed, required: true },
  deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
  deletedAt: { type: Date, default: Date.now, immutable: true },
  restoredAt: { type: Date, default: null },
  restoredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
}, { timestamps: false, autoIndex: false });

recoveryItemSchema.index({ schoolId: 1, restoredAt: 1, deletedAt: -1 });

module.exports = mongoose.model("RecoveryItem", recoveryItemSchema);
