const mongoose = require("mongoose");

const campusSettingsSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, immutable: true, index: true },
  key: { type: String, default: "default", immutable: true },
  name: { type: String, default: "Students Record", trim: true, maxlength: 80 },
  academicYear: { type: String, default: "", trim: true, maxlength: 20 },
  lunchStart: { type: String, default: "" },
  lunchEnd: { type: String, default: "" },
  establishmentYear: { type: String, default: "", trim: true, maxlength: 4 },
  establishmentDate: { type: String, default: "", trim: true, maxlength: 10 },
  email: { type: String, default: "", trim: true, lowercase: true, maxlength: 120 },
  phone: { type: String, default: "", trim: true, maxlength: 30 },
  website: { type: String, default: "", trim: true, maxlength: 180 },
  principal: { type: String, default: "", trim: true, maxlength: 100 },
  hours: { type: String, default: "", trim: true, maxlength: 100 },
  tagline: { type: String, default: "", trim: true, maxlength: 160 },
  address: { type: String, default: "", trim: true, maxlength: 300 },
  supportEmail: { type: String, default: "", trim: true, lowercase: true, maxlength: 120 },
  supportPhone: { type: String, default: "", trim: true, maxlength: 30 },
  portalWelcome: { type: String, default: "", trim: true, maxlength: 500 },
  logoData: { type: String, default: "", maxlength: 1400000 }
}, { timestamps: true, versionKey: false, autoIndex: false });

campusSettingsSchema.index({ schoolId: 1, key: 1 }, { unique: true });

module.exports = mongoose.model("CampusSettings", campusSettingsSchema);
