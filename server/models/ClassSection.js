const mongoose = require("mongoose");

const classSectionSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, immutable: true, index: true },
  course: { type: String, required: true, trim: true, maxlength: 30 },
  section: { type: String, required: true, uppercase: true, trim: true, maxlength: 20, match: /^[A-Z0-9][A-Z0-9_-]*$/ },
  active: { type: Boolean, default: true },
}, { timestamps: true, autoIndex: false });

classSectionSchema.index({ schoolId: 1, course: 1, section: 1 }, { unique: true });

module.exports = mongoose.model("ClassSection", classSectionSchema);
