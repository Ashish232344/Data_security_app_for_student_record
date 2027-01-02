const express = require("express");
const mongoose = require("mongoose");
const School = require("../models/School");
const User = require("../models/User");
const Student = require("../models/Student");
const AuditEvent = require("../models/AuditEvent");
const SupportTicket = require("../models/SupportTicket");
const bcrypt = require("bcryptjs");
const { toSlug } = require("../services/tenantMigration");
const recordAuditEvent = require("../services/auditLog");
const { authenticateToken, allowRoles } = require("../middleware/authMiddleware");
const createRateLimit = require("../middleware/rateLimit");

const router = express.Router();
const platformAdmin = [authenticateToken, allowRoles("platform_admin")];
const schoolAdmin = [authenticateToken, allowRoles("admin")];
const validEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const registrationLimiter = createRateLimit({ windowMs: 60 * 60 * 1000, max: 5, message: "Too many registration attempts. Try again in an hour." });

router.post("/register", registrationLimiter, async (req, res) => {
  let school;
  try {
    const schoolName = typeof req.body?.schoolName === "string" ? req.body.schoolName.trim() : "";
    const adminName = typeof req.body?.adminName === "string" ? req.body.adminName.trim() : "";
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = req.body?.password;
    if (!schoolName || schoolName.length > 120 || !adminName || adminName.length > 100 || !validEmail(email) || typeof password !== "string" || password.length < 12) {
      return res.status(400).json({ message: "Enter a school name, administrator name, valid email, and password of at least 12 characters." });
    }
    const baseSlug = toSlug(schoolName).slice(0, 72);
    let slug = baseSlug;
    let suffix = 2;
    while (await School.exists({ slug })) slug = `${baseSlug.slice(0, 68)}-${suffix++}`;
    school = await School.create({
      name: schoolName,
      slug,
      status: "pending",
      requestedAdminName: adminName,
      requestedAdminEmail: email,
    });
    try {
      await User.create({
        schoolId: school._id,
        schoolName,
        name: adminName,
        email,
        passwordHash: await bcrypt.hash(password, 12),
        role: "admin",
      });
    } catch (error) {
      await School.deleteOne({ _id: school._id });
      throw error;
    }
    await recordAuditEvent({ schoolId: school._id, actorRole: "system", action: "school.registration", details: "A school registration request was submitted." });
    return res.status(202).json({ message: "School registration submitted. Sign-in will be available after approval.", school: { name: school.name, slug: school.slug, status: school.status } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "A school or account with those details already exists. Try again with a different school name or email." });
    console.error("School registration failed:", error.message);
    return res.status(500).json({ message: "Could not submit the school registration." });
  }
});

router.get("/mine", ...schoolAdmin, async (req, res) => {
  try {
    const school = await School.findById(req.user.schoolId).select("name slug status subscription createdAt").lean();
    if (!school) return res.status(404).json({ message: "School not found." });
    return res.json({ school });
  } catch (error) {
    console.error("School profile fetch failed:", error.message);
    return res.status(500).json({ message: "Could not load school information." });
  }
});

router.get("/platform/overview", ...platformAdmin, async (req, res) => {
  try {
    const [schoolTotals, activeStudents, userTotals, db] = await Promise.all([
      School.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Student.aggregate([{ $match: { status: { $ne: "leaved" } } }, { $group: { _id: null, count: { $sum: 1 } } }]),
      User.countDocuments(),
      Promise.resolve(mongoose.connection.readyState),
    ]);
    return res.json({
      metrics: {
        totalSchools: schoolTotals.reduce((sum, item) => sum + item.count, 0),
        activeSchools: schoolTotals.find(item => item._id === "active")?.count || 0,
        pendingSchools: schoolTotals.find(item => item._id === "pending")?.count || 0,
        suspendedSchools: schoolTotals.find(item => item._id === "suspended")?.count || 0,
        activeStudents: activeStudents[0]?.count || 0,
        totalAccounts: userTotals,
      },
      system: { database: db === 1 ? "connected" : "unavailable", uptimeSeconds: Math.floor(process.uptime()), nodeVersion: process.version },
    });
  } catch (error) {
    console.error("Platform overview failed:", error.message);
    return res.status(500).json({ message: "Could not load platform overview." });
  }
});

router.get("/platform/list", ...platformAdmin, async (req, res) => {
  try {
    const filter = ["active", "pending", "suspended"].includes(req.query.status) ? { status: req.query.status } : {};
    const schools = await School.find(filter).select("name slug status isBootstrap requestedAdminName requestedAdminEmail subscription createdAt reviewedAt").sort({ createdAt: -1 }).lean();
    const ids = schools.map(school => school._id);
    const [students, accounts] = await Promise.all([
      Student.aggregate([{ $match: { schoolId: { $in: ids }, status: { $ne: "leaved" } } }, { $group: { _id: "$schoolId", count: { $sum: 1 } } }]),
      User.aggregate([{ $match: { schoolId: { $in: ids } } }, { $group: { _id: "$schoolId", count: { $sum: 1 } } }]),
    ]);
    const studentCount = new Map(students.map(row => [String(row._id), row.count]));
    const accountCount = new Map(accounts.map(row => [String(row._id), row.count]));
    return res.json({ schools: schools.map(school => ({
      ...school,
      studentCount: studentCount.get(String(school._id)) || 0,
      accountCount: accountCount.get(String(school._id)) || 0,
    })) });
  } catch (error) {
    console.error("Platform school list failed:", error.message);
    return res.status(500).json({ message: "Could not load registered schools." });
  }
});

router.post("/platform/:id/approve", ...platformAdmin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid school ID." });
    const school = await School.findOneAndUpdate(
      { _id: req.params.id, status: "pending" },
      { $set: { status: "active", reviewedAt: new Date(), reviewedBy: req.user.sub } },
      { returnDocument: 'after', runValidators: true }
    ).lean();
    if (!school) return res.status(404).json({ message: "Pending school registration not found." });
    await recordAuditEvent({ schoolId: school._id, actorId: req.user.sub, actorRole: "platform_admin", action: "school.approved", details: "A platform administrator approved this school." });
    return res.json({ message: `${school.name} is approved and active.`, school: { name: school.name, slug: school.slug, status: school.status } });
  } catch (error) {
    console.error("School approval failed:", error.message);
    return res.status(500).json({ message: "Could not approve this school." });
  }
});

router.patch("/platform/:id/status", ...platformAdmin, async (req, res) => {
  try {
    const status = req.body?.status;
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid school ID." });
    if (!["active", "suspended"].includes(status)) return res.status(400).json({ message: "Choose active or suspended status." });
    const school = await School.findOneAndUpdate(
      { _id: req.params.id, status: { $ne: "pending" } },
      { $set: { status, reviewedAt: new Date(), reviewedBy: req.user.sub } },
      { returnDocument: 'after', runValidators: true }
    ).lean();
    if (!school) return res.status(404).json({ message: "Registered school not found or not eligible for a status change." });
    await recordAuditEvent({ schoolId: school._id, actorId: req.user.sub, actorRole: "platform_admin", action: status === "active" ? "school.activated" : "school.suspended", details: `A platform administrator set school status to ${status}.` });
    return res.json({ message: `${school.name} is now ${status}.`, school: { name: school.name, slug: school.slug, status: school.status } });
  } catch (error) {
    console.error("School status update failed:", error.message);
    return res.status(500).json({ message: "Could not update school status." });
  }
});

router.patch("/platform/:id/subscription", ...platformAdmin, async (req, res) => {
  try {
    const { plan, status, renewalDate } = req.body || {};
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid school ID." });
    if (!["trial", "starter", "standard", "enterprise"].includes(plan) || !["trial", "active", "past_due", "cancelled"].includes(status)) {
      return res.status(400).json({ message: "Choose a valid subscription plan and status." });
    }
    const date = renewalDate ? new Date(renewalDate) : null;
    if (renewalDate && Number.isNaN(date.getTime())) return res.status(400).json({ message: "Enter a valid renewal date." });
    const school = await School.findOneAndUpdate(
      { _id: req.params.id, status: { $ne: "pending" } },
      { $set: { "subscription.plan": plan, "subscription.status": status, "subscription.renewalDate": date } },
      { returnDocument: 'after', runValidators: true }
    ).lean();
    if (!school) return res.status(404).json({ message: "Approved school not found." });
    await recordAuditEvent({ schoolId: school._id, actorId: req.user.sub, actorRole: "platform_admin", action: "school.subscription-update", details: `Subscription changed to ${plan} (${status}).` });
    return res.json({ message: "Subscription settings saved.", school: { name: school.name, subscription: school.subscription } });
  } catch (error) {
    console.error("Subscription update failed:", error.message);
    return res.status(500).json({ message: "Could not update subscription settings." });
  }
});

router.get("/platform/incidents", ...platformAdmin, async (req, res) => {
  try {
    const events = await AuditEvent.find({ action: "auth.login", outcome: "failure" })
      .sort({ createdAt: -1 }).limit(50).select("schoolId actorRole createdAt").lean();
    const schools = await School.find({ _id: { $in: events.map(event => event.schoolId).filter(Boolean) } }).select("name slug").lean();
    const names = new Map(schools.map(school => [String(school._id), school.name]));
    return res.json({ incidents: events.map(event => ({ time: event.createdAt, schoolName: names.get(String(event.schoolId)) || "Unmatched sign-in", actorRole: event.actorRole })) });
  } catch (error) {
    console.error("Platform incident fetch failed:", error.message);
    return res.status(500).json({ message: "Could not load sign-in incidents." });
  }
});

router.post("/support", ...schoolAdmin, async (req, res) => {
  try {
    const subject = typeof req.body?.subject === "string" ? req.body.subject.trim() : "";
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    if (!subject || subject.length > 120 || !message || message.length > 3000) return res.status(400).json({ message: "Enter a subject and message (up to 3,000 characters)." });
    const ticket = await SupportTicket.create({ schoolId: req.user.schoolId, createdBy: req.user.sub, subject, message });
    return res.status(201).json({ message: "Support request sent.", ticket });
  } catch (error) {
    console.error("Support request failed:", error.message);
    return res.status(500).json({ message: "Could not send your support request." });
  }
});

router.get("/support/mine", ...schoolAdmin, async (req, res) => {
  try {
    const tickets = await SupportTicket.find({ schoolId: req.user.schoolId }).sort({ createdAt: -1 }).limit(50).lean();
    return res.json({ tickets });
  } catch (error) {
    console.error("School support tickets fetch failed:", error.message);
    return res.status(500).json({ message: "Could not load support requests." });
  }
});

router.get("/platform/support", ...platformAdmin, async (req, res) => {
  try {
    const tickets = await SupportTicket.find().sort({ createdAt: -1 }).limit(100).lean();
    const schools = await School.find({ _id: { $in: tickets.map(ticket => ticket.schoolId) } }).select("name slug").lean();
    const names = new Map(schools.map(school => [String(school._id), school.name]));
    return res.json({ tickets: tickets.map(ticket => ({ ...ticket, schoolName: names.get(String(ticket.schoolId)) || "School" })) });
  } catch (error) {
    console.error("Platform support queue failed:", error.message);
    return res.status(500).json({ message: "Could not load the support queue." });
  }
});

router.patch("/platform/support/:id", ...platformAdmin, async (req, res) => {
  try {
    const status = req.body?.status;
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid support request ID." });
    if (!["open", "in_progress", "resolved"].includes(status)) return res.status(400).json({ message: "Choose a valid support status." });
    const ticket = await SupportTicket.findByIdAndUpdate(req.params.id, { $set: { status } }, { returnDocument: 'after', runValidators: true }).lean();
    if (!ticket) return res.status(404).json({ message: "Support request not found." });
    return res.json({ message: "Support request status updated.", ticket });
  } catch (error) {
    console.error("Support status update failed:", error.message);
    return res.status(500).json({ message: "Could not update support request." });
  }
});

module.exports = router;
