const express = require("express");
const User = require("../models/User");
const Student = require("../models/Student");
const LeaveApplication = require("../models/LeaveApplication");
const TeacherAssignment = require("../models/TeacherAssignment");
const TeacherLeaveApplication = require("../models/TeacherLeaveApplication");
const recordAuditEvent = require("../services/auditLog");
const { encryptText, decryptText } = require("../services/cryptoBox");
const { academicYearForSchool } = require("../services/academicYear");
const { authenticateToken, allowRoles } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(authenticateToken);

function validProof(type, data) {
  if (typeof type !== "string" || !["application/pdf", "image/png", "image/jpeg", "image/webp"].includes(type)) return false;
  if (typeof data !== "string" || data.length > 1_500_000) return false;
  const match = /^data:(application\/pdf|image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(data);
  return Boolean(match && match[1] === type && Buffer.from(match[2], "base64").length <= 1_048_576);
}

router.get("/teacher", allowRoles("admin", "teacher"), async (req, res) => {
  try {
    const filter = { schoolId: req.user.schoolId };
    if (req.user.role === "teacher") filter.teacherId = req.user.sub;
    const applications = await TeacherLeaveApplication.find(filter).sort({ createdAt: -1 }).lean();
    return res.json({ applications });
  } catch (error) {
    console.error("Teacher leave applications fetch failed:", error.message);
    return res.status(500).json({ message: "Could not load teacher leave applications." });
  }
});

router.post("/teacher", allowRoles("teacher"), async (req, res) => {
  try {
    const { reason, fromDate, toDate } = req.body || {};
    const validDate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00.000Z`)) && new Date(`${value}T00:00:00.000Z`).toISOString().slice(0, 10) === value;
    if (typeof reason !== "string" || !reason.trim() || reason.trim().length > 1000 || !validDate(fromDate) || !validDate(toDate) || toDate < fromDate) return res.status(400).json({ message: "Enter a reason and valid leave dates." });
    const teacher = await User.findOne({ _id: req.user.sub, schoolId: req.user.schoolId, role: "teacher", accountStatus: { $ne: "inactive" } }).select("name employeeId").lean();
    if (!teacher) return res.status(403).json({ message: "This teacher account is inactive." });
    const application = await TeacherLeaveApplication.create({ schoolId: req.user.schoolId, teacherId: teacher._id, teacherName: teacher.name, employeeId: teacher.employeeId || "", reason: reason.trim(), fromDate: new Date(`${fromDate}T00:00:00.000Z`), toDate: new Date(`${toDate}T00:00:00.000Z`) });
    await recordAuditEvent({ schoolId: req.user.schoolId, actorId: req.user.sub, actorRole: "teacher", action: "teacher.leave-submit", details: "A teacher leave request was submitted." });
    return res.status(201).json({ message: "Teacher leave request submitted.", application });
  } catch (error) {
    console.error("Teacher leave application submit failed:", error.message);
    return res.status(500).json({ message: "Could not submit teacher leave request." });
  }
});

router.patch("/teacher/:id/status", allowRoles("admin"), async (req, res) => {
  try {
    const { status } = req.body || {};
    const remarks = typeof req.body?.remarks === "string" ? req.body.remarks.trim() : "";
    if (!/^[a-f\d]{24}$/i.test(req.params.id) || !["Approved", "Rejected"].includes(status) || remarks.length > 500) return res.status(400).json({ message: "Choose a valid decision and optional remark." });
    const application = await TeacherLeaveApplication.findOneAndUpdate({ _id: req.params.id, schoolId: req.user.schoolId, status: "Pending" }, { $set: { status, reviewerId: req.user.sub, reviewRemarks: remarks } }, { returnDocument: 'after', runValidators: true }).lean();
    if (!application) return res.status(404).json({ message: "Pending teacher leave request not found." });
    await recordAuditEvent({ schoolId: req.user.schoolId, actorId: req.user.sub, actorRole: "admin", action: `teacher.leave-${status.toLowerCase()}`, details: `Teacher leave request for ${application.employeeId || application.teacherName} was ${status.toLowerCase()}.` });
    return res.json({ message: `Teacher leave request ${status.toLowerCase()}.`, application });
  } catch (error) {
    console.error("Teacher leave decision failed:", error.message);
    return res.status(500).json({ message: "Could not update teacher leave request." });
  }
});

router.get("/accepted", allowRoles("admin"), async (req, res) => {
  try {
    const applications = await LeaveApplication.find({ schoolId: req.user.schoolId, status: "Approved" })
      .select("-proofData")
      .sort({ updatedAt: -1 })
      .lean();
    return res.json({ applications });
  } catch (error) {
    console.error("Accepted leave applications fetch failed:", error.message);
    return res.status(500).json({ message: "Could not load accepted leave applications." });
  }
});

router.get("/", async (req, res) => {
  try {
    const account = req.user.role === "student" ? await User.findOne({ _id: req.user.sub, schoolId: req.user.schoolId }).select("studentId").lean() : null;
    if (req.user.role === "student" && !account?.studentId) return res.status(403).json({ message: "Student profile is not linked to this account." });
    let applications;
    if (req.user.role === "student") {
      applications = await LeaveApplication.find({ schoolId: req.user.schoolId, usn: account.studentId }).select("-proofData").sort({ createdAt: -1 }).lean();
    } else if (req.user.role === "teacher") {
      const academicYear = await academicYearForSchool(req.user.schoolId);
      const assignments = await TeacherAssignment.find({ schoolId: req.user.schoolId, teacherId: req.user.sub, academicYear }).select("course section").lean();
      const students = assignments.length ? await Student.find({ schoolId: req.user.schoolId, $or: assignments.map(item => ({ course: item.course, section: item.section })) }).select("studentId").lean() : [];
      applications = students.length ? await LeaveApplication.find({ schoolId: req.user.schoolId, usn: { $in: students.map(item => item.studentId) } }).select("-proofData").sort({ createdAt: -1 }).lean() : [];
    } else {
      applications = await LeaveApplication.find({ schoolId: req.user.schoolId }).select("-proofData").sort({ createdAt: -1 }).lean();
    }
    return res.json({ applications });
  } catch (error) {
    console.error("Leave applications fetch failed:", error.message);
    return res.status(500).json({ message: "Could not load leave applications." });
  }
});

router.post("/", allowRoles("student"), async (req, res) => {
  try {
    const { reason, fromDate, toDate, proofName, proofType, proofData } = req.body || {};
    if (typeof reason !== "string" || !reason.trim() || reason.trim().length > 1000 ||
        !/^\d{4}-\d{2}-\d{2}$/.test(fromDate || "") || !/^\d{4}-\d{2}-\d{2}$/.test(toDate || "") ||
        Number.isNaN(Date.parse(fromDate)) || Number.isNaN(Date.parse(toDate)) || toDate < fromDate ||
        typeof proofName !== "string" || !proofName.trim() || proofName.length > 160 || !validProof(proofType, proofData)) {
      return res.status(400).json({ message: "Enter a reason and valid dates, then attach a PDF or image proof up to 1 MB." });
    }
    const account = await User.findOne({ _id: req.user.sub, schoolId: req.user.schoolId }).select("studentId").lean();
    const student = account?.studentId ? await Student.findOne({ schoolId: req.user.schoolId, studentId: account.studentId, status: { $ne: "leaved" } }) : null;
    if (!student) return res.status(404).json({ message: "Your active student profile could not be found." });
    const application = await LeaveApplication.create({
      schoolId: req.user.schoolId,
      student: student._id,
      studentName: student.name,
      usn: student.studentId,
      section: student.section || "",
      reason: reason.trim(),
      fromDate: new Date(`${fromDate}T00:00:00.000Z`),
      toDate: new Date(`${toDate}T00:00:00.000Z`),
      proofName: proofName.trim().replace(/[\\/]/g, "_"),
      proofType,
      proofData: encryptText(proofData),
    });
    const savedApplication = application.toObject();
    delete savedApplication.proofData;
    await recordAuditEvent({ schoolId: req.user.schoolId, course: student.course, section: student.section, targetId: application._id, actorId: req.user.sub, actorRole: "student", action: "leave.submit", details: "A leave application with proof was submitted." });
    return res.status(201).json({ message: "Leave application submitted.", application: savedApplication });
  } catch (error) {
    console.error("Leave application submission failed:", error.message);
    return res.status(500).json({ message: "Could not submit your leave application." });
  }
});

router.patch("/:id/status", allowRoles("teacher"), async (req, res) => {
  try {
    const { status } = req.body || {};
    const remarks = typeof req.body?.remarks === "string" ? req.body.remarks.trim() : "";
    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({ message: "Choose Accept or Decline for this application." });
    }
    if (remarks.length > 500) return res.status(400).json({ message: "Remarks must be 500 characters or fewer." });
    const current = await LeaveApplication.findOne({ _id: req.params.id, schoolId: req.user.schoolId }).select("student").lean();
    if (!current) return res.status(404).json({ message: "Leave application not found." });
    const student = await Student.findOne({ _id: current.student, schoolId: req.user.schoolId }).select("course section").lean();
    const academicYear = await academicYearForSchool(req.user.schoolId);
    const assigned = student && await TeacherAssignment.exists({ schoolId: req.user.schoolId, teacherId: req.user.sub, course: student.course, section: student.section, academicYear });
    if (!assigned) return res.status(403).json({ message: "You can only review leave applications for your assigned sections." });
    const application = await LeaveApplication.findOneAndUpdate(
      { _id: req.params.id, schoolId: req.user.schoolId },
      { $set: { status, reviewRemarks: remarks, reviewerId: req.user.sub } },
      { returnDocument: 'after', runValidators: true }
    ).select("-proofData").lean();
    if (!application) return res.status(404).json({ message: "Leave application not found." });
    await recordAuditEvent({ schoolId: req.user.schoolId, course: student.course, section: student.section, targetId: application._id, actorId: req.user.sub, actorRole: "teacher", action: `leave.${status.toLowerCase()}`, details: `A teacher ${status.toLowerCase()} a leave application.` });
    return res.json({ message: `Leave application ${status.toLowerCase()}.`, application });
  } catch (error) {
    console.error("Leave application decision failed:", error.message);
    return res.status(500).json({ message: "Could not update the leave application." });
  }
});

router.get("/:id/proof", async (req, res) => {
  try {
    const application = await LeaveApplication.findOne({ _id: req.params.id, schoolId: req.user.schoolId }).lean();
    if (!application) return res.status(404).json({ message: "Leave application not found." });
    const account = req.user.role === "student" ? await User.findOne({ _id: req.user.sub, schoolId: req.user.schoolId }).select("studentId").lean() : null;
    if (req.user.role === "student" && (!account?.studentId || application.usn !== account.studentId)) {
      return res.status(403).json({ message: "You can only view your own leave proof." });
    }
    if (req.user.role === "teacher") {
      const student = await Student.findOne({ _id: application.student, schoolId: req.user.schoolId }).select("course section").lean();
      const academicYear = await academicYearForSchool(req.user.schoolId);
      const assigned = student && await TeacherAssignment.exists({ schoolId: req.user.schoolId, teacherId: req.user.sub, course: student.course, section: student.section, academicYear });
      if (!assigned) return res.status(403).json({ message: "You can only view proof for your assigned sections." });
    }
    const base64 = decryptText(application.proofData).split(",", 2)[1];
    const bytes = Buffer.from(base64, "base64");
    res.set({
      "Content-Type": application.proofType,
      "Content-Disposition": `inline; filename="${application.proofName.replace(/["\r\n]/g, "_")}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    });
    return res.send(bytes);
  } catch (error) {
    console.error("Leave proof fetch failed:", error.message);
    return res.status(500).json({ message: "Could not load leave proof." });
  }
});

module.exports = router;
