const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");
const AuditEvent = require("../models/AuditEvent");
const { authenticateToken, allowRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/overview", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [totalEvents, failedSignIns, successfulSignIns, users, recentEvents] = await Promise.all([
      AuditEvent.countDocuments({ schoolId: req.user.schoolId, createdAt: { $gte: since } }),
      AuditEvent.countDocuments({ schoolId: req.user.schoolId, action: "auth.login", outcome: "failure", createdAt: { $gte: since } }),
      AuditEvent.countDocuments({ schoolId: req.user.schoolId, action: "auth.login", outcome: "success", createdAt: { $gte: since } }),
      User.countDocuments({ schoolId: req.user.schoolId }),
      AuditEvent.find({ schoolId: req.user.schoolId }).sort({ createdAt: -1 }).limit(8)
        .select("actorRole action outcome details createdAt").lean(),
    ]);
    return res.json({
      generatedAt: new Date().toISOString(),
      metrics: { totalEvents, failedSignIns, successfulSignIns, users },
      controls: [
        { name: "Database connection", status: mongoose.connection.readyState === 1 ? "Active" : "Unavailable" },
        { name: "Password storage", status: "bcrypt hashing enabled" },
        { name: "Role-based API access", status: "Enabled" },
        { name: "Signed session tokens", status: process.env.JWT_SECRET?.length >= 32 ? "Configured · 4 hour expiry" : "Needs configuration" },
        { name: "Multifactor authentication", status: "Deferred for this project phase" },
        { name: "Proof/document encryption", status: process.env.DATA_ENCRYPTION_KEY?.length >= 32 ? "AES-256-GCM · separate key configured" : "AES-256-GCM · derived from JWT secret" },
        { name: "Login throttling", status: "Enabled · 10 attempts per 15 minutes" },
      ],
      recentEvents,
    });
  } catch (error) {
    console.error("Security overview failed:", error.message);
    return res.status(500).json({ message: "Could not load the security overview." });
  }
});

router.get("/audit-logs", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const page = Math.max(1, Math.min(10_000, Number.parseInt(req.query.page, 10) || 1));
    const limit = Math.max(1, Math.min(100, Number.parseInt(req.query.limit, 10) || 25));
    const filter = { schoolId: req.user.schoolId };
    if (typeof req.query.action === "string" && /^[a-z0-9._-]{1,80}$/i.test(req.query.action)) filter.action = req.query.action;
    if (["success", "failure"].includes(req.query.outcome)) filter.outcome = req.query.outcome;
    const [logs, total] = await Promise.all([
      AuditEvent.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).select("actorRole action outcome details createdAt").lean(),
      AuditEvent.countDocuments(filter),
    ]);
    return res.json({ logs, page, limit, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    console.error("Audit log list failed:", error.message);
    return res.status(500).json({ message: "Could not load audit logs." });
  }
});

module.exports = router;
