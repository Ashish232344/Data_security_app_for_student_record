const express = require("express");
const User = require("../models/User");
const Student = require("../models/Student");
const CampusData = require("../models/CampusData");
const { authenticateToken, allowRoles } = require("../middleware/authMiddleware");

const router = express.Router();
const DATA_KEYS = new Set([
  "attendanceRecords", "school_subjects", "school_marks", "school_assignments",
  "school_class_notices", "school_timetable", "school_class_calendar",
  "school_class_fees", "school_assessment_scores", "school_class_behaviour",
  "school_class_resources", "school_parent_contacts", "school_assessments",
  "school_left_students"
]);

router.use(authenticateToken);

function forStudent(key, value, classId, studentId, email) {
  if (key === "school_parent_contacts" || key === "school_left_students") return [];
  if (key === "school_subjects") {
    return value && typeof value === "object" ? { [classId]: value[classId] ?? [] } : {};
  }
  if (key === "school_marks") {
    if (!value || typeof value !== "object") return {};
    return Object.fromEntries(Object.entries(value)
      .filter(([name]) => name.startsWith(`${classId}_`))
      .map(([name, record]) => [name, { ...record, studentScores: { ...(record?.studentScores?.[studentId] ? { [studentId]: record.studentScores[studentId] } : {}) } }]));
  }
  if (!Array.isArray(value)) return [];
  return value.filter(item => {
    if (String(item.classId ?? item.className ?? "") !== classId) return false;
    if (["school_class_fees", "school_assessment_scores", "school_class_behaviour"].includes(key)) {
      return String(item.studentId ?? "") === studentId && (key !== "school_class_behaviour" || item.type === "Achievement");
    }
    if (key === "school_assessments") return true;
    if (key === "attendanceRecords") {
      const ownEntries = (item.students || []).filter(entry => String(entry.studentId) === studentId);
      return ownEntries.length > 0;
    }
    return true;
  }).map(item => {
    if (key === "attendanceRecords") return { ...item, students: (item.students || []).filter(entry => String(entry.studentId) === studentId) };
    if (key === "school_assignments") {
      const submissions = item.submissions || {};
      const own = submissions[email] || submissions[studentId.toLowerCase()];
      return { ...item, submissions: own ? { [email]: own } : {} };
    }
    return item;
  });
}

router.get("/", async (req, res) => {
  try {
    const docs = await CampusData.find().lean();
    if (req.user.role !== "student") return res.json({ records: docs.map(({ key, value, updatedAt }) => ({ key, value, updatedAt })) });

    const account = await User.findById(req.user.sub).select("studentId email").lean();
    if (!account?.studentId) return res.status(403).json({ message: "Student profile is not linked to this account." });
    const student = await Student.findOne({ studentId: account.studentId, status: { $ne: "leaved" } }).select("course").lean();
    if (!student) return res.status(404).json({ message: "Active student profile not found." });
    const classId = /^Class (\d+)$/.exec(student.course || "")?.[1] || student.course;
    const records = docs.map(({ key, value, updatedAt }) => ({ key, value: forStudent(key, value, classId, account.studentId, String(account.email || "").toLowerCase()), updatedAt }));
    return res.json({ records, classId });
  } catch (error) {
    console.error("Campus data fetch failed:", error.message);
    return res.status(500).json({ message: "Could not load campus records." });
  }
});

router.put("/:key", allowRoles("admin", "teacher"), async (req, res) => {
  try {
    const { key } = req.params;
    if (!DATA_KEYS.has(key)) return res.status(400).json({ message: "Unsupported campus record type." });
    const value = req.body?.value;
    if (!Array.isArray(value) && (!value || typeof value !== "object" || Array.isArray(value))) {
      return res.status(400).json({ message: "Campus records must be an array or object." });
    }
    const json = JSON.stringify(value);
    if (json.length > 1_500_000) return res.status(413).json({ message: "Campus records exceed the 1.5 MB limit." });
    const record = await CampusData.findOneAndUpdate(
      { key }, { $set: { value, updatedBy: req.user.sub } }, { new: true, upsert: true, runValidators: true }
    ).lean();
    return res.json({ key: record.key, updatedAt: record.updatedAt });
  } catch (error) {
    console.error("Campus data save failed:", error.message);
    return res.status(500).json({ message: "Could not save campus records." });
  }
});

router.post("/assignments/:assignmentId/complete", allowRoles("student"), async (req, res) => {
  try {
    const account = await User.findById(req.user.sub).select("studentId email").lean();
    if (!account?.studentId) return res.status(403).json({ message: "Student profile is not linked to this account." });
    const doc = await CampusData.findOne({ key: "school_assignments" });
    if (!doc || !Array.isArray(doc.value)) return res.status(404).json({ message: "Assignment not found." });
    const assignment = doc.value.find(item => String(item.id) === req.params.assignmentId);
    if (!assignment) return res.status(404).json({ message: "Assignment not found." });
    const student = await Student.findOne({ studentId: account.studentId, status: { $ne: "leaved" } }).select("course").lean();
    const classId = /^Class (\d+)$/.exec(student?.course || "")?.[1] || student?.course;
    if (!student || String(assignment.classId) !== String(classId)) return res.status(403).json({ message: "This assignment is not in your class." });
    assignment.submissions = assignment.submissions || {};
    const completion = { status: "complete", completedAt: new Date().toISOString() };
    assignment.submissions[String(account.studentId).toLowerCase()] = completion;
    if (account.email) assignment.submissions[String(account.email).toLowerCase()] = completion;
    doc.markModified("value");
    await doc.save();
    return res.json({ message: "Assignment marked complete." });
  } catch (error) {
    console.error("Assignment completion failed:", error.message);
    return res.status(500).json({ message: "Could not save assignment completion." });
  }
});

module.exports = router;
