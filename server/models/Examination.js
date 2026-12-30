const mongoose = require("mongoose");

const examSubjectSchema = new mongoose.Schema({
  code: { type: String, required: true, uppercase: true, trim: true, maxlength: 20 },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  maxMarks: { type: Number, required: true, min: 1, max: 1000 },
  passingMarks: { type: Number, required: true, min: 0, max: 1000 },
}, { _id: false });

const examinationSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, immutable: true },
  course: { type: String, required: true, trim: true, maxlength: 30 },
  section: { type: String, required: true, uppercase: true, trim: true, maxlength: 20, match: /^[A-Z0-9][A-Z0-9_-]*$/ },
  academicYear: { type: String, required: true, trim: true, maxlength: 20 },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  examDate: { type: Date, required: true },
  subjects: { type: [examSubjectSchema], required: true, validate: value => value.length > 0 },
  published: { type: Boolean, default: false },
}, { timestamps: true, autoIndex: false });

examinationSchema.index({ schoolId: 1, course: 1, section: 1, academicYear: 1, examDate: -1 });
module.exports = mongoose.model("Examination", examinationSchema);
