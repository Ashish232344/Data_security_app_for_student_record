const express = require("express");
const mongoose = require("mongoose");
const ModuleRecord = require("../models/ModuleRecord");
const RecoveryItem = require("../models/RecoveryItem");
const { authenticateToken, allowRoles } = require("../middleware/authMiddleware");
const router = express.Router();
const modules = new Set(["attendance", "subjects", "assignments", "marks", "fees", "class-management", "announcements", "reports"]);
router.use(authenticateToken, allowRoles("admin"));
router.get("/", async (req, res) => {
  try {
    const { module, classId } = req.query;
    if (!modules.has(module) || typeof classId !== "string" || !classId.trim()) return res.status(400).json({ message: "Choose a valid module and class." });
    const records = await ModuleRecord.find({ schoolId: req.user.schoolId, module, classId }).sort({ createdAt: -1 }).lean();
    res.json({ records });
  } catch (error) { console.error("Module records fetch failed:", error.message); res.status(500).json({ message: "Could not load module records." }); }
});
router.post("/", async (req, res) => {
  try {
    const { module, classId, className, title, details = "", status = "Active", date = "", amount = null, studentId = "" } = req.body || {};
    if (!modules.has(module)) return res.status(400).json({ message: "Choose a valid module." });
    if (typeof classId !== "string" || !classId.trim() || typeof className !== "string" || !className.trim()) return res.status(400).json({ message: "Class is required." });
    if (typeof title !== "string" || !title.trim() || title.trim().length > 140) return res.status(400).json({ message: "Title is required (maximum 140 characters)." });
    if (typeof details !== "string" || details.length > 2000 || typeof status !== "string" || status.length > 40 || typeof date !== "string" || date.length > 30 || typeof studentId !== "string" || studentId.length > 40) return res.status(400).json({ message: "One or more fields are invalid or too long." });
    const numericAmount = amount === "" || amount === null || amount === undefined ? null : Number(amount);
    if (numericAmount !== null && (!Number.isFinite(numericAmount) || numericAmount < 0)) return res.status(400).json({ message: "Amount must be a non-negative number." });
    const record = await ModuleRecord.create({ schoolId: req.user.schoolId, module, classId: classId.trim(), className: className.trim(), title: title.trim(), details: details.trim(), status: status.trim(), date: date.trim(), amount: numericAmount, studentId: studentId.trim(), createdBy: new mongoose.Types.ObjectId(req.user.sub) });
    res.status(201).json({ message: "Record saved to MongoDB.", record });
  } catch (error) { console.error("Module record save failed:", error.message); res.status(500).json({ message: "Could not save this record." }); }
});
router.delete("/:id", async (req, res) => {
  try { if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid record ID." }); const deleted = await ModuleRecord.findOne({ _id: req.params.id, schoolId: req.user.schoolId }).lean(); if (!deleted) return res.status(404).json({ message: "Record not found." }); await RecoveryItem.create({ schoolId: req.user.schoolId, source: "module-record", key: deleted.module, recordId: String(deleted._id), value: deleted, deletedBy: req.user.sub }); await ModuleRecord.deleteOne({ _id: deleted._id, schoolId: req.user.schoolId }); res.json({ message: "Record deleted and added to recovery." }); }
  catch (error) { console.error("Module record delete failed:", error.message); res.status(500).json({ message: "Could not delete this record." }); }
});
module.exports = router;
