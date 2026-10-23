
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    schoolName: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "",
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["admin", "teacher", "student"],
      required: true,
    },
    studentId: {
      type: String,
      trim: true,
      sparse: true,
      unique: true,
    },
    phone: { type: String, trim: true, maxlength: 30, default: "" },
    title: { type: String, trim: true, maxlength: 100, default: "" },
    department: { type: String, trim: true, maxlength: 100, default: "" },
    office: { type: String, trim: true, maxlength: 150, default: "" },
    profilePhoto: { type: String, default: "" },
    passwordChangedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
