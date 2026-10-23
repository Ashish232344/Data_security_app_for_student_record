
const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: true,
      unique: true,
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
    course: {
      type: String,
      required: true,
      trim: true,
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
  { timestamps: true }
);

module.exports = mongoose.model("Student", studentSchema);
