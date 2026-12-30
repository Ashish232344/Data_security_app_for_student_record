const mongoose = require("mongoose");
const subscriptionSchema = new mongoose.Schema({
  plan: { type: String, enum: ["trial", "starter", "standard", "enterprise"], default: "trial" },
  status: { type: String, enum: ["trial", "active", "past_due", "cancelled"], default: "trial" },
  renewalDate: { type: Date, default: null },
}, { _id: false });

const schoolSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 80 },
  status: { type: String, enum: ["active", "pending", "suspended"], default: "active", index: true },
  isBootstrap: { type: Boolean, default: false },
  requestedAdminName: { type: String, trim: true, maxlength: 100, default: "" },
  requestedAdminEmail: { type: String, trim: true, lowercase: true, maxlength: 160, default: "" },
  subscription: { type: subscriptionSchema, default: () => ({}) },
  reviewedAt: { type: Date, default: null },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
}, { timestamps: true, versionKey: false, autoIndex: false });

schoolSchema.index({ slug: 1 }, { unique: true });
schoolSchema.index({ isBootstrap: 1 }, { unique: true, partialFilterExpression: { isBootstrap: true } });
schoolSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("School", schoolSchema);
