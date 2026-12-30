const mongoose = require("mongoose");

const teacherAssignmentSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, immutable: true },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
  course: { type: String, required: true, trim: true, maxlength: 30 },
  section: { type: String, required: true, uppercase: true, trim: true, maxlength: 20, match: /^[A-Z0-9][A-Z0-9_-]*$/ },
  academicYear: { type: String, required: true, trim: true, maxlength: 20 },
  subjects: { type: [String], default: [] },
  isClassTeacher: { type: Boolean, default: false },
}, { timestamps: true, autoIndex: false });

teacherAssignmentSchema.index({ schoolId: 1, teacherId: 1, course: 1, section: 1, academicYear: 1 }, { unique: true });
teacherAssignmentSchema.index({ schoolId: 1, course: 1, section: 1, academicYear: 1 });
teacherAssignmentSchema.index({ schoolId: 1, course: 1, section: 1, academicYear: 1, isClassTeacher: 1 }, { unique: true, partialFilterExpression: { isClassTeacher: true } });

module.exports = mongoose.model("TeacherAssignment", teacherAssignmentSchema);
