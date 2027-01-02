const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");
const TeacherAssignment = require("../models/TeacherAssignment");
const TimetableEntry = require("../models/TimetableEntry");
const SectionSubject = require("../models/SectionSubject");
const ClassSection = require("../models/ClassSection");
const AuditEvent = require("../models/AuditEvent");
const RecoveryItem = require("../models/RecoveryItem");
const { academicYearForSchool } = require("../services/academicYear");
const { authenticateToken, allowRoles } = require("../middleware/authMiddleware");
const recordAuditEvent = require("../services/auditLog");

const router = express.Router();
router.use(authenticateToken, allowRoles("admin"));
const courses = new Set(["Nursery", "LKG", "UKG", ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`)]);

router.get("/", async (req, res) => {
  try {
    const academicYear = await academicYearForSchool(req.user.schoolId);
    const assignments = await TeacherAssignment.find({ schoolId: req.user.schoolId, academicYear }).sort({ course: 1, section: 1 }).lean();
    const teachers = await User.find({ schoolId: req.user.schoolId, role: "teacher" }).select("name email employeeId accountStatus").lean();
    const byId = new Map(teachers.map(teacher => [String(teacher._id), teacher]));
    const teacherIds = teachers.map(teacher => teacher._id);
    const timetable = teacherIds.length ? await TimetableEntry.find({ schoolId: req.user.schoolId, academicYear, teacherId: { $in: teacherIds } }).sort({ day: 1, period: 1 }).lean() : [];
    const timetableByTeacher = new Map();
    for (const item of timetable) {
      const key = String(item.teacherId);
      if (!timetableByTeacher.has(key)) timetableByTeacher.set(key, []);
      timetableByTeacher.get(key).push(item);
    }
    const history = teachers.length ? await AuditEvent.find({ schoolId: req.user.schoolId, teacherId: { $in: teachers.map(item => item._id) }, action: { $in: ["teacher.assignment", "teacher.assignment-remove"] } }).sort({ createdAt: -1 }).limit(500).lean() : [];
    const historyByTeacher = new Map();
    for (const event of history) {
      const key = String(event.teacherId);
      if (!historyByTeacher.has(key)) historyByTeacher.set(key, []);
      if (historyByTeacher.get(key).length < 30) historyByTeacher.get(key).push({ action: event.action, details: event.details, course: event.course, section: event.section, createdAt: event.createdAt, actorRole: event.actorRole });
    }
    const historyByAssignment = new Map();
    for (const event of history) {
      const key = String(event.targetId);
      if (!historyByAssignment.has(key)) historyByAssignment.set(key, []);
      if (historyByAssignment.get(key).length < 10) historyByAssignment.get(key).push({ action: event.action, details: event.details, createdAt: event.createdAt, actorRole: event.actorRole });
    }
    return res.json({ academicYear, teachers, teacherHistory: Object.fromEntries([...historyByTeacher.entries()]), assignments: assignments.map(item => ({ ...item, teacher: byId.get(String(item.teacherId)) || null, timetable: timetableByTeacher.get(String(item.teacherId)) || [], history: historyByAssignment.get(String(item._id)) || [] })) });
  } catch (error) {
    console.error("Teacher assignments fetch failed:", error.message);
    return res.status(500).json({ message: "Could not load teacher assignments." });
  }
});

router.post("/", async (req, res) => {
  try {
    const teacherId = req.body?.teacherId;
    const academicYear = await academicYearForSchool(req.user.schoolId);
    const course = typeof req.body?.course === "string" ? req.body.course.trim() : "";
    const section = typeof req.body?.section === "string" ? req.body.section.trim().toUpperCase() : "";
    const subjects = Array.isArray(req.body?.subjects) ? [...new Set(req.body.subjects.map(value => String(value).trim()).filter(Boolean))].slice(0, 30) : [];
    if (req.body?.isClassTeacher !== undefined && typeof req.body.isClassTeacher !== "boolean") return res.status(400).json({ message: "Class teacher status must be true or false." });
    const isClassTeacher = req.body?.isClassTeacher ?? false;
    const configuredSections = await ClassSection.find({ schoolId: req.user.schoolId, course }).select("section active").lean();
    const inactiveSections = new Set(configuredSections.filter(item => !item.active).map(item => item.section));
    const validSections = new Set([...["A", "B", "C", "D"].filter(item => !inactiveSections.has(item)), ...configuredSections.filter(item => item.active).map(item => item.section)]);
    if (!mongoose.isValidObjectId(teacherId) || !courses.has(course) || !/^[A-Z0-9][A-Z0-9_-]{0,19}$/.test(section) || !validSections.has(section) || subjects.some(subject => subject.length > 100)) {
      return res.status(400).json({ message: "Choose a valid teacher, class, section, and subject list." });
    }
    const teacher = await User.findOne({ _id: teacherId, schoolId: req.user.schoolId, role: "teacher" }).select("name accountStatus").lean();
    if (!teacher) {
      return res.status(404).json({ message: "Teacher account not found in this school." });
    }
    if (teacher.accountStatus === "inactive") return res.status(409).json({ message: "Activate this teacher account before assigning classes." });

    if (isClassTeacher) {
      const existingSectionLead = await TeacherAssignment.findOne({
        schoolId: req.user.schoolId,
        academicYear,
        course,
        section,
        isClassTeacher: true,
        teacherId: { $ne: teacherId },
      }).lean();
      if (existingSectionLead) {
        const bookedTeacher = await User.findById(existingSectionLead.teacherId).select("name").lean();
        return res.status(409).json({
          message: `${course} Section ${section} already has a class teacher (${bookedTeacher?.name || "Assigned"}). Remove that role first.`,
        });
      }

      const existingTeacherLead = await TeacherAssignment.findOne({
        schoolId: req.user.schoolId,
        academicYear,
        teacherId,
        isClassTeacher: true,
        $or: [{ course: { $ne: course } }, { section: { $ne: section } }],
      }).lean();
      if (existingTeacherLead) {
        return res.status(409).json({
          message: `${teacher.name} is already the class teacher of ${existingTeacherLead.course} Section ${existingTeacherLead.section}. One teacher can only be class teacher of one class.`,
        });
      }
    }

    const assignmentScope = { schoolId: req.user.schoolId, teacherId, course, section, academicYear };
    const previousAssignment = await TeacherAssignment.findOne(assignmentScope).select("subjects").lean();
    const assignment = await TeacherAssignment.findOneAndUpdate(
      assignmentScope,
      { $set: { subjects, isClassTeacher }, $setOnInsert: { schoolId: req.user.schoolId, teacherId, course, section, academicYear } },
      { upsert: true, returnDocument: 'after', runValidators: true }
    ).lean();
    const removedSubjects = (previousAssignment?.subjects || []).filter(item => !subjects.some(next => next.toLowerCase() === item.toLowerCase()));
    if (removedSubjects.length) await SectionSubject.updateMany({ schoolId: req.user.schoolId, academicYear, course, section, teacherId, name: { $in: removedSubjects } }, { $set: { teacherId: null } });
    if (subjects.length) {
      const reassigned = await TeacherAssignment.find({ schoolId: req.user.schoolId, academicYear, course, section, teacherId: { $ne: teacherId }, subjects: { $in: subjects } }).select("_id teacherId").lean();
      if (reassigned.length) {
        await TeacherAssignment.updateMany({ _id: { $in: reassigned.map(item => item._id) }, schoolId: req.user.schoolId, academicYear }, { $pull: { subjects: { $in: subjects } } });
        await Promise.all(reassigned.map(item => recordAuditEvent({ schoolId: req.user.schoolId, course, section, targetId: item._id, teacherId: item.teacherId, actorId: req.user.sub, actorRole: "admin", action: "teacher.assignment", details: `Subject assignment moved to ${teacher.name}: ${subjects.join(", ")}.` })));
      }
      await SectionSubject.updateMany({ schoolId: req.user.schoolId, academicYear, course, section, active: true, name: { $in: subjects } }, { $set: { teacherId } });
    }
    await recordAuditEvent({ schoolId: req.user.schoolId, course, section, targetId: assignment._id, teacherId, actorId: req.user.sub, actorRole: "admin", action: "teacher.assignment", details: `${teacher.name}: ${subjects.join(", ") || "Class teacher / general section access"}${isClassTeacher ? "; class teacher" : ""}${removedSubjects.length ? `; removed ${removedSubjects.join(", ")}` : ""}.` });
    return res.json({ message: "Teaching assignment saved.", assignment });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "This teaching assignment already exists." });
    console.error("Teacher assignment save failed:", error.message);
    return res.status(500).json({ message: "Could not save the teaching assignment." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid assignment ID." });
    const existing = await TeacherAssignment.findOne({ _id: req.params.id, schoolId: req.user.schoolId }).lean();
    if (!existing) return res.status(404).json({ message: "Teaching assignment not found." });
    const academicYear = await academicYearForSchool(req.user.schoolId);
    if (existing.academicYear !== academicYear) return res.status(409).json({ message: "Historical assignments are preserved and cannot be removed from the current-year workspace." });
    if (await TimetableEntry.exists({ schoolId: req.user.schoolId, academicYear, course: existing.course, section: existing.section, teacherId: existing.teacherId })) return res.status(409).json({ message: "Remove this teacher's timetable periods before removing the assignment." });
    const recoveryItem = await RecoveryItem.create({ schoolId: req.user.schoolId, source: "teacher-assignment", key: "teacher-assignments", recordId: String(existing._id), value: existing, deletedBy: req.user.sub });
    const assignment = await TeacherAssignment.findOneAndDelete({ _id: req.params.id, schoolId: req.user.schoolId });
    if (!assignment) {
      await RecoveryItem.deleteOne({ _id: recoveryItem._id });
      return res.status(404).json({ message: "Teaching assignment not found." });
    }
    await SectionSubject.updateMany({ schoolId: req.user.schoolId, academicYear, course: assignment.course, section: assignment.section, teacherId: assignment.teacherId }, { $set: { teacherId: null } });
    await recordAuditEvent({ schoolId: req.user.schoolId, course: assignment.course, section: assignment.section, targetId: assignment._id, teacherId: assignment.teacherId, actorId: req.user.sub, actorRole: "admin", action: "teacher.assignment-remove", details: "A teacher class assignment was removed." });
    return res.json({ message: "Teaching assignment removed." });
  } catch (error) {
    console.error("Teacher assignment removal failed:", error.message);
    return res.status(500).json({ message: "Could not remove the teaching assignment." });
  }
});

module.exports = router;