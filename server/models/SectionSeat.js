const mongoose = require("mongoose");

const sectionSeatSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, immutable: true, index: true },
  course: { type: String, required: true, trim: true },
  section: { type: String, required: true, uppercase: true, trim: true, maxlength: 20, match: /^[A-Z0-9][A-Z0-9_-]*$/ },
  seatNumber: { type: Number, required: true, min: 1, max: 40 },
  student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true, index: true },
}, { versionKey: false, autoIndex: false });

sectionSeatSchema.index({ schoolId: 1, course: 1, section: 1, seatNumber: 1 }, { unique: true });
sectionSeatSchema.index({ schoolId: 1, course: 1, section: 1, student: 1 }, { unique: true });

module.exports = mongoose.model("SectionSeat", sectionSeatSchema);
