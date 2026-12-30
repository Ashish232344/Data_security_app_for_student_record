const mongoose = require("mongoose");

const auditEventSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", default: null, index: true, immutable: true },
  course: { type: String, trim: true, maxlength: 30, default: "", immutable: true },
  section: { type: String, uppercase: true, trim: true, maxlength: 20, match: /^$|^[A-Z0-9][A-Z0-9_-]*$/, default: "", immutable: true },
  targetId: { type: mongoose.Schema.Types.ObjectId, default: null, immutable: true },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, immutable: true },
  actorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true, immutable: true },
  actorRole: { type: String, enum: ["platform_admin", "admin", "teacher", "student", "system"], default: "system", immutable: true },
  action: { type: String, required: true, trim: true, maxlength: 80, index: true, immutable: true },
  outcome: { type: String, enum: ["success", "failure"], default: "success", immutable: true },
  details: { type: String, trim: true, maxlength: 240, default: "", immutable: true },
}, { timestamps: { createdAt: true, updatedAt: false }, versionKey: false, autoIndex: false });

auditEventSchema.index({ schoolId: 1, createdAt: -1 });
auditEventSchema.index({ schoolId: 1, course: 1, section: 1, createdAt: -1 });
auditEventSchema.index({ schoolId: 1, teacherId: 1, createdAt: -1 });

module.exports = mongoose.model("AuditEvent", auditEventSchema);
