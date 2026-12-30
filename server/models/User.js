
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "School",
      required: function tenantRequiredForSchoolRoles() { return this.role !== "platform_admin"; },
      default: null,
      immutable: true,
      index: true,
    },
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
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["platform_admin", "admin", "teacher", "student"],
      required: true,
    },
    studentId: {
      type: String,
      trim: true,
    },
    phone: { type: String, trim: true, maxlength: 30, default: "" },
    title: { type: String, trim: true, maxlength: 100, default: "" },
    department: { type: String, trim: true, maxlength: 100, default: "" },
    office: { type: String, trim: true, maxlength: 150, default: "" },
    employeeId: { type: String, trim: true, uppercase: true, maxlength: 40, default: "" },
    qualification: { type: String, trim: true, maxlength: 160, default: "" },
    specialization: { type: String, trim: true, maxlength: 200, default: "" },
    joiningDate: { type: Date, default: null },
    accountStatus: { type: String, enum: ["active", "inactive"], default: "active" },
    profilePhoto: { type: String, default: "" },
    passwordChangedAt: { type: Date, default: Date.now },
    tokenVersion: { type: Number, default: 0, min: 0 },
    mfaEnabled: { type: Boolean, default: false },
    mfaSecretEncrypted: { type: String, default: "", select: false },
    mfaRecoveryCodes: { type: [String], default: [], select: false },
  },
  { timestamps: true, autoIndex: false }
);

userSchema.index({ schoolId: 1, email: 1 }, { unique: true });
userSchema.index({ schoolId: 1, studentId: 1 }, { unique: true, partialFilterExpression: { studentId: { $type: "string" } } });
userSchema.index({ email: 1 }, { unique: true, partialFilterExpression: { role: "platform_admin" } });
userSchema.index({ schoolId: 1, role: 1, employeeId: 1 }, { unique: true, partialFilterExpression: { employeeId: { $type: "string", $gt: "" } } });

module.exports = mongoose.model("User", userSchema);
