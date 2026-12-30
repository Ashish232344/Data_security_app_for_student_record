const mongoose = require("mongoose");

const campusDataSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, immutable: true, index: true },
  key: { type: String, required: true, trim: true, maxlength: 80 },
  value: { type: mongoose.Schema.Types.Mixed, required: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true, autoIndex: false });

campusDataSchema.index({ schoolId: 1, key: 1 }, { unique: true });

module.exports = mongoose.model("CampusData", campusDataSchema);
