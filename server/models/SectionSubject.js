const mongoose = require("mongoose");

const sectionSubjectSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, immutable: true },
  course: { type: String, required: true, trim: true, maxlength: 30 },
  section: { type: String, required: true, uppercase: true, trim: true, maxlength: 20, match: /^[A-Z0-9][A-Z0-9_-]*$/ },
  academicYear: { type: String, required: true, trim: true, maxlength: 20 },
  code: { type: String, required: true, trim: true, uppercase: true, maxlength: 20 },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  active: { type: Boolean, default: true },
}, { timestamps: true, autoIndex: false });

sectionSubjectSchema.index({ schoolId: 1, course: 1, section: 1, academicYear: 1, code: 1 }, { unique: true });
module.exports = mongoose.model("SectionSubject", sectionSubjectSchema);
