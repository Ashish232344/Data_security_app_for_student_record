
const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true, immutable: true, index: true },
    studentId: {
      type: String,
      required: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, trim: true, default: "" },
    address: { type: String, trim: true, maxlength: 500, default: "" },
    parent_contact: { type: String, trim: true, maxlength: 30, default: "" },
    course: {
      type: String,
      required: true,
      trim: true,
    },
    section: {
      type: String,
      uppercase: true,
      trim: true,
      maxlength: 20,
      match: /^[A-Z0-9][A-Z0-9_-]*$/,
      default: undefined,
    },
    photo: { type: String, default: "" },
    gender: { type: String, trim: true, default: "" },
    date_of_birth: { type: String, trim: true, default: "" },
    blood_group: { type: String, trim: true, default: "" },
    father_name: { type: String, trim: true, default: "" },
    mother_name: { type: String, trim: true, default: "" },
    father_phone: { type: String, trim: true, default: "" },
    mother_phone: { type: String, trim: true, default: "" },
    city: { type: String, trim: true, default: "" },
    state: { type: String, trim: true, default: "" },
    postal_code: { type: String, trim: true, default: "" },
    country: { type: String, trim: true, default: "" },
    notes: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: ["active", "leaved"],
      default: "active",
    },
    semester: {
      type: Number,
      min: 1,
      max: 12,
    },
  },
  { timestamps: true, autoIndex: false }
);

studentSchema.index({ schoolId: 1, studentId: 1 }, { unique: true });

module.exports = mongoose.model("Student", studentSchema);
