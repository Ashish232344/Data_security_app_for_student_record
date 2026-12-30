const bcrypt = require("bcryptjs");
const User = require("../models/User");

async function bootstrapPlatformAdmin() {
  const email = String(process.env.PLATFORM_ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.PLATFORM_ADMIN_PASSWORD;
  const name = String(process.env.PLATFORM_ADMIN_NAME || "Platform Administrator").trim();
  if (!email && !password) return false;
  if (!email || typeof password !== "string" || password.length < 12) {
    throw new Error("Set both PLATFORM_ADMIN_EMAIL and a PLATFORM_ADMIN_PASSWORD of at least 12 characters.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("PLATFORM_ADMIN_EMAIL must be a valid email address.");
  const existing = await User.findOne({ role: "platform_admin", email }).select("_id").lean();
  if (existing) return false;
  await User.create({
    schoolId: null,
    name: name.slice(0, 100) || "Platform Administrator",
    email,
    passwordHash: await bcrypt.hash(password, 12),
    role: "platform_admin",
  });
  return true;
}

module.exports = bootstrapPlatformAdmin;
