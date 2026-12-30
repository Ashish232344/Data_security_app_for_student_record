const mongoose = require("mongoose");
const AuditEvent = require("../models/AuditEvent");

async function recordAuditEvent({ schoolId = null, actorId = null, course = "", section = "", targetId = null, teacherId = null, actorRole = "system", action, outcome = "success", details = "" }) {
  try {
    await AuditEvent.create({
      schoolId: mongoose.isValidObjectId(schoolId) ? schoolId : null,
      course: typeof course === "string" ? course.slice(0, 30) : "",
      section: /^[A-Z0-9][A-Z0-9_-]{0,19}$/.test(String(section).toUpperCase()) ? String(section).toUpperCase() : "",
      targetId: mongoose.isValidObjectId(targetId) ? targetId : null,
      teacherId: mongoose.isValidObjectId(teacherId) ? teacherId : null,
      actorId: mongoose.isValidObjectId(actorId) ? actorId : null,
      actorRole: ["platform_admin", "admin", "teacher", "student", "system"].includes(actorRole) ? actorRole : "system",
      action,
      outcome,
      details,
    });
  } catch (error) {
    console.error("Audit event could not be recorded:", error.message);
  }
}

module.exports = recordAuditEvent;
