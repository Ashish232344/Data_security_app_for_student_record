const express = require("express");
const mongoose = require("mongoose");
const Student = require("../models/Student");
const SectionSeat = require("../models/SectionSeat");
const ClassSection = require("../models/ClassSection");
const RecoveryItem = require("../models/RecoveryItem");
const recordAuditEvent = require("../services/auditLog");
const { allowRoles } = require("../middleware/authMiddleware");
const TeacherAssignment = require("../models/TeacherAssignment");
const User = require("../models/User");
const { academicYearForSchool } = require("../services/academicYear");

const router = express.Router();

// GET /api/students — list students
router.get("/", async (req, res) => {
  try {
    const filter = { schoolId: req.user.schoolId };
    if (req.query.course) filter.course = String(req.query.course);
    if (req.query.section) {
      filter.section = String(req.query.section).toUpperCase();
      filter.status = { $ne: "leaved" };
    }
    if (req.user.role === "teacher") {
      const academicYear = await academicYearForSchool(req.user.schoolId);
      const assignments = await TeacherAssignment.find({ schoolId: req.user.schoolId, teacherId: req.user.sub, academicYear }).select("course section").lean();
      if (!assignments.length) return res.json({ count: 0, students: [] });
      filter.$or = assignments.map(item => ({ course: item.course, section: item.section }));
      filter.status = { $ne: "leaved" };
    }
    const students = await Student.find(filter).sort({ createdAt: -1 }).lean();

    res.json({
      count: students.length,
      students
    });
  } catch (error) {
    console.error("Fetch students failed:", error);
    res.status(500).json({ message: "Failed to load students." });
  }
});

router.get("/sections", async (req, res) => {
  try {
    const course = String(req.query.course || "").trim();
    if (!allowedCourses().includes(course)) return res.status(400).json({ message: "Choose a valid class." });
    const academicYear = await academicYearForSchool(req.user.schoolId);
    const availableSections = await getAvailableSections(req.user.schoolId, course);
    const teacherSections = req.user.role === "teacher"
      ? await TeacherAssignment.find({ schoolId: req.user.schoolId, teacherId: req.user.sub, course, academicYear }).select("section").lean()
      : null;
    if (teacherSections && !teacherSections.length) return res.status(403).json({ message: "This class is not assigned to your account." });
    if (req.user.role === "admin") await migrateLegacySections(course, req.user.schoolId, availableSections);
    const sections = teacherSections ? teacherSections.map(item => item.section) : availableSections;
    const archivedSections = req.user.role === "admin"
      ? await ClassSection.find({ schoolId: req.user.schoolId, course, active: false }).select("section").lean()
      : [];
    const countableSections = [...new Set([...sections, ...archivedSections.map(item => item.section)])];
    const counts = await Student.aggregate([
      { $match: { schoolId: req.user.schoolId, course, status: { $ne: "leaved" }, section: { $in: countableSections } } },
      { $group: { _id: "$section", count: { $sum: 1 } } }
    ]);
    const countBySection = Object.fromEntries(counts.map(item => [item._id, item.count]));
    const unassignedCount = await Student.countDocuments({ schoolId: req.user.schoolId, course, status: { $ne: "leaved" }, section: { $nin: availableSections } });
    const assignments = await TeacherAssignment.find({ schoolId: req.user.schoolId, course, section: { $in: sections }, academicYear }).lean();
    const teacherIds = [...new Set(assignments.map(item => item.teacherId))];
    const teachers = await User.find({ schoolId: req.user.schoolId, role: "teacher", _id: { $in: teacherIds } }).select("name").lean();
    const teacherNames = new Map(teachers.map(item => [String(item._id), item.name]));
    const classTeachers = new Map(assignments.filter(item => item.isClassTeacher).map(item => [item.section, teacherNames.get(String(item.teacherId)) || "Unassigned teacher"]));
    return res.json({ course, capacity: 40, unassignedCount: req.user.role === "admin" ? unassignedCount : undefined, archivedSections: archivedSections.map(item => ({ section: item.section, count: countBySection[item.section] || 0 })), sections: sections.map(section => ({ section, count: countBySection[section] || 0, capacity: 40, available: Math.max(0, 40 - (countBySection[section] || 0)), full: (countBySection[section] || 0) >= 40, classTeacher: classTeachers.get(section) || "Not assigned" })) });
  } catch (error) {
    console.error("Fetch class sections failed:", error);
    return res.status(500).json({ message: "Failed to load class sections." });
  }
});

router.get("/unassigned", allowRoles("admin"), async (req, res) => {
  try {
    const course = String(req.query.course || "").trim();
    if (!allowedCourses().includes(course)) return res.status(400).json({ message: "Choose a valid class." });
    const sections = await getAvailableSections(req.user.schoolId, course);
    await migrateLegacySections(course, req.user.schoolId, sections);
    const students = await Student.find({ schoolId: req.user.schoolId, course, status: { $ne: "leaved" }, section: { $nin: sections } }).sort({ createdAt: 1 }).lean();
    return res.json({ students });
  } catch (error) {
    console.error("Fetch unassigned students failed:", error);
    return res.status(500).json({ message: "Failed to load unassigned students." });
  }
});

// POST /api/students — add a student
router.post("/", allowRoles("admin"), async (req, res) => {
  try {
    const updates = validateStudent(req.body);
    if (!(await getAvailableSections(req.user.schoolId, updates.course)).includes(updates.section)) {
      return res.status(400).json({ message: "Choose an active section for this class." });
    }
    await migrateLegacySections(updates.course, req.user.schoolId);
    const studentId = new mongoose.Types.ObjectId();
    const seat = await reserveSeat(req.user.schoolId, updates.course, updates.section, studentId);
    if (!seat) return res.status(409).json({ message: "This section is full. Please select another section." });
    let student;
    try { student = await Student.create({ ...updates, schoolId: req.user.schoolId, _id: studentId }); }
    catch (error) { await SectionSeat.deleteOne({ _id: seat._id }); throw error; }
    await recordAuditEvent({ schoolId: req.user.schoolId, course: student.course, section: student.section, targetId: student._id, actorId: req.user.sub, actorRole: req.user.role, action: "student.create", details: `Student admitted to ${student.course} Section ${student.section}.` });
    res.status(201).json({
      message: "Student added successfully.",
      student
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "That student ID already exists."
      });
    }

    if (error.name === "ValidationError" || error.status === 400) {
      return res.status(400).json({
        message: error.message || "Invalid student details."
      });
    }

    console.error("Create student failed:", error);
    res.status(500).json({ message: "Failed to add student." });
  }
});

// PUT /api/students/:id — edit a student
router.put("/:id", allowRoles("admin"), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid student ID." });
    }

    const updates = validateStudent(req.body);
    if (!(await getAvailableSections(req.user.schoolId, updates.course)).includes(updates.section)) {
      return res.status(400).json({ message: "Choose an active section for this class." });
    }

    const existing = await Student.findOne({ _id: req.params.id, schoolId: req.user.schoolId });
    if (!existing) return res.status(404).json({ message: "Student not found." });
    const wasActive = existing.status !== "leaved";
    const willBeActive = (updates.status ?? existing.status) !== "leaved";
    const moving = existing.course !== updates.course || existing.section !== updates.section;
    if (moving && willBeActive) await migrateLegacySections(updates.course, req.user.schoolId);
    const mustReserve = willBeActive && (!wasActive || moving);
    const seat = mustReserve ? await reserveSeat(req.user.schoolId, updates.course, updates.section, existing._id) : null;
    if (mustReserve && !seat) return res.status(409).json({ message: "This section is full. Please select another section." });
    let student;
    try { student = await Student.findOneAndUpdate({ _id: req.params.id, schoolId: req.user.schoolId }, updates, { returnDocument: 'after', runValidators: true }); }
    catch (error) { if (seat) await SectionSeat.deleteOne({ _id: seat._id }); throw error; }
    if (wasActive && (!willBeActive || moving)) await releaseSeat(req.user.schoolId, existing.course, existing.section, existing._id);

    if (!student) {
      return res.status(404).json({ message: "Student not found." });
    }

    const auditDetails = moving
      ? `Student transferred from ${existing.course} Section ${existing.section} to ${student.course} Section ${student.section}.`
      : wasActive && !willBeActive
        ? `Student archived from ${student.course} Section ${student.section}.`
        : !wasActive && willBeActive
          ? `Student restored to ${student.course} Section ${student.section}.`
          : `Student profile updated in ${student.course} Section ${student.section}.`;
    await recordAuditEvent({ schoolId: req.user.schoolId, course: student.course, section: student.section, targetId: student._id, actorId: req.user.sub, actorRole: req.user.role, action: "student.update", details: auditDetails });

    res.json({
      message: "Student updated successfully.",
      student
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "That student ID already exists."
      });
    }

    if (error.name === "ValidationError" || error.status === 400) {
      return res.status(400).json({
        message: error.message || "Invalid student details."
      });
    }

    console.error("Update student failed:", error);
    res.status(500).json({ message: "Failed to update student." });
  }
});

// DELETE /api/students/:id — delete a student
router.delete("/:id", allowRoles("admin"), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid student ID." });
    }

    const student = await Student.findOne({ _id: req.params.id, schoolId: req.user.schoolId });

    if (!student) {
      return res.status(404).json({ message: "Student not found." });
    }
    await RecoveryItem.create({
      schoolId: req.user.schoolId,
      source: "student",
      key: "students",
      recordId: String(student._id),
      value: student.toObject(),
      deletedBy: req.user.sub,
    });
    const deleted = await Student.deleteOne({ _id: student._id, schoolId: req.user.schoolId });
    if (!deleted.deletedCount) {
      await RecoveryItem.deleteOne({ schoolId: req.user.schoolId, source: "student", recordId: String(student._id), restoredAt: null });
      return res.status(409).json({ message: "Student record changed before it could be deleted. Please refresh and try again." });
    }
    if (student.section) await releaseSeat(req.user.schoolId, student.course, student.section, student._id);

    await recordAuditEvent({ schoolId: req.user.schoolId, course: student.course, section: student.section, targetId: student._id, actorId: req.user.sub, actorRole: req.user.role, action: "student.delete", details: "A student profile was deleted." });

    res.json({ message: "Student deleted successfully." });
  } catch (error) {
    console.error("Delete student failed:", error);
    res.status(500).json({ message: "Failed to delete student." });
  }
});

function validateStudent(body = {}) {
  const studentId = String(body.studentId ?? body.id ?? "").trim();
  const name = String(body.name ?? body.full_name ?? "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const course = String(body.course ?? body.class ?? "").trim();
  const section = String(body.section || "").trim().toUpperCase();

  if (!studentId || !name || !course || !/^[A-Z0-9][A-Z0-9_-]{0,19}$/.test(section)) {
    const error = new Error(
      "Student ID, name, course, and a valid section are required."
    );
    error.status = 400;
    throw error;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const error = new Error("Enter a valid email address.");
    error.status = 400;
    throw error;
  }

  const allowedClasses = allowedCourses();

  if (!allowedClasses.includes(course)) {
    const error = new Error("Please select a valid class from Nursery to Class 12.");
    error.status = 400;
    throw error;
  }

  const updates = { studentId, name, email, course, section };
  const profileFields = [
    "phone",
    "address",
    "parent_contact",
    "photo",
    "gender",
    "date_of_birth",
    "blood_group",
    "father_name",
    "mother_name",
    "father_phone",
    "mother_phone",
    "city",
    "state",
    "postal_code",
    "country",
    "notes"
  ];

  for (const field of profileFields) {
    if (body[field] !== undefined) {
      updates[field] = String(body[field] ?? "").trim();
    }
  }

  if (body.status !== undefined) {
    if (!["active", "leaved"].includes(body.status)) {
      const error = new Error("Student status must be active or leaved.");
      error.status = 400;
      throw error;
    }
    updates.status = body.status;
  }

  return updates;
}

function allowedCourses() {
  return ["Nursery", "LKG", "UKG", ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`)];
}

async function getAvailableSections(schoolId, course) {
  const configured = await ClassSection.find({ schoolId, course }).select("section active").lean();
  const inactive = new Set(configured.filter(item => !item.active).map(item => item.section));
  return [...new Set([...["A", "B", "C", "D"].filter(section => !inactive.has(section)), ...configured.filter(item => item.active).map(item => item.section)])]
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));
}

async function reserveSeat(schoolId, course, section, studentId) {
  const occupied = await SectionSeat.findOne({ schoolId, course, section, student: studentId });
  if (occupied) return occupied;
  for (let seatNumber = 1; seatNumber <= 40; seatNumber += 1) {
    try { return await SectionSeat.create({ schoolId, course, section, seatNumber, student: studentId }); }
    catch (error) {
      if (error.code !== 11000) throw error;
      const existing = await SectionSeat.findOne({ schoolId, course, section, student: studentId });
      if (existing) return existing;
    }
  }
  return null;
}

async function releaseSeat(schoolId, course, section, studentId) {
  return SectionSeat.deleteOne({ schoolId, course, section, student: studentId });
}

async function migrateLegacySections(course, schoolId, sections = ["A", "B", "C", "D"]) {
  const students = await Student.find({ schoolId, course, status: { $ne: "leaved" } }).sort({ createdAt: 1 }).select("_id section");
  const usage = Object.fromEntries(sections.map(section => [section, 0]));
  for (const student of students) {
    let section = sections.includes(student.section) ? student.section : "";
    if (!section || usage[section] >= 40) section = sections.find(value => usage[value] < 40) || "";
    if (!section) continue;
    await reserveSeat(schoolId, course, section, student._id);
    if (student.section !== section) await Student.updateOne({ _id: student._id, schoolId }, { $set: { section } });
    usage[section] += 1;
  }
}

module.exports = router;
