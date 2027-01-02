const express = require("express");
const User = require("../models/User");
const Student = require("../models/Student");
const CampusData = require("../models/CampusData");
const RecoveryItem = require("../models/RecoveryItem");
const ModuleRecord = require("../models/ModuleRecord");
const SectionSeat = require("../models/SectionSeat");
const ClassSection = require("../models/ClassSection");
const TeacherAssignment = require("../models/TeacherAssignment");
const SectionSubject = require("../models/SectionSubject");
const TimetableEntry = require("../models/TimetableEntry");
const { authenticateToken, allowRoles } = require("../middleware/authMiddleware");
const { encryptText, decryptText } = require("../services/cryptoBox");
const { academicYearForSchool } = require("../services/academicYear");

const router = express.Router();
const DATA_KEYS = new Set([
  "attendanceRecords", "school_subjects", "school_marks", "school_assignments",
  "school_class_notices", "school_timetable", "school_class_calendar",
  "school_class_fees", "school_assessment_scores", "school_class_behaviour",
  "school_class_resources", "school_parent_contacts", "school_assessments",
  "school_left_students"
]);

router.use(authenticateToken);

function forStudent(key, value, classId, studentId, email, section) {
  if (key === "school_parent_contacts" || key === "school_left_students") return [];
  if (key === "school_subjects") {
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const sectionKey = `${classId}::${section || "A"}`;
    return {
      [classId]: value[classId] ?? [],
      [sectionKey]: value[sectionKey] ?? value[classId] ?? [],
    };
  }
  if (key === "school_marks") {
    if (!value || typeof value !== "object") return {};
    return Object.fromEntries(Object.entries(value)
      .filter(([name]) => name.startsWith(`${classId}_`) || name.startsWith(`${classId}::${section || "A"}::`))
      .map(([name, record]) => [name, { ...record, studentScores: { ...(record?.studentScores?.[studentId] ? { [studentId]: record.studentScores[studentId] } : {}) } }]));
  }
  if (!Array.isArray(value)) return [];
  return value.filter(item => {
    if (String(item.classId ?? item.className ?? "") !== classId) return false;
    if (item.section && String(item.section).toUpperCase() !== String(section).toUpperCase()) return false;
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
      if (!own) return { ...item, submissions: {} };
      const studentSubmission = { ...own };
      delete studentSubmission.attachmentData;
      return { ...item, submissions: { [email]: studentSubmission } };
    }
    return item;
  });
}

router.get("/", allowRoles("admin", "student"), async (req, res) => {
  try {
    const docs = await CampusData.find({ schoolId: req.user.schoolId }).lean();
    if (req.user.role !== "student") return res.json({ records: docs.map(({ key, value, updatedAt }) => ({ key, value, updatedAt })) });

    const account = await User.findOne({ _id: req.user.sub, schoolId: req.user.schoolId }).select("studentId email").lean();
    if (!account?.studentId) return res.status(403).json({ message: "Student profile is not linked to this account." });
    const student = await Student.findOne({ schoolId: req.user.schoolId, studentId: account.studentId, status: { $ne: "leaved" } }).select("course section").lean();
    if (!student) return res.status(404).json({ message: "Active student profile not found." });
    const classId = /^Class (\d+)$/.exec(student.course || "")?.[1] || student.course;
    const records = docs.map(({ key, value, updatedAt }) => ({ key, value: forStudent(key, value, classId, account.studentId, String(account.email || "").toLowerCase(), student.section), updatedAt }));
    return res.json({ records, classId });
  } catch (error) {
    console.error("Campus data fetch failed:", error.message);
    return res.status(500).json({ message: "Could not load campus records." });
  }
});

router.put("/:key", allowRoles("admin"), async (req, res) => {
  try {
    const { key } = req.params;
    if (!DATA_KEYS.has(key)) return res.status(400).json({ message: "Unsupported campus record type." });
    const value = req.body?.value;
    if (!Array.isArray(value) && (!value || typeof value !== "object" || Array.isArray(value))) {
      return res.status(400).json({ message: "Campus records must be an array or object." });
    }
    const json = JSON.stringify(value);
    if (json.length > 1_500_000) return res.status(413).json({ message: "Campus records exceed the 1.5 MB limit." });
    const existing = await CampusData.findOne({ schoolId: req.user.schoolId, key }).lean();
    if (existing && Array.isArray(existing.value) && Array.isArray(value)) {
      const currentIds = new Set(value.map(item => String(item?.id ?? item?._id ?? "")).filter(Boolean));
      const removed = existing.value.filter(item => {
        const id = String(item?.id ?? item?._id ?? "");
        return id && !currentIds.has(id);
      });
      if (removed.length) {
        await RecoveryItem.insertMany(removed.map(item => ({
          schoolId: req.user.schoolId, source: "campus-data", key, recordId: String(item.id ?? item._id), value: item, deletedBy: req.user.sub,
        })));
      }
    } else if (existing && !Array.isArray(existing.value) && !Array.isArray(value)) {
      const removed = Object.keys(existing.value || {}).filter(objectKey => !Object.prototype.hasOwnProperty.call(value, objectKey));
      if (removed.length) {
        await RecoveryItem.insertMany(removed.map(objectKey => ({
          schoolId: req.user.schoolId, source: "campus-data", key, objectKey, value: existing.value[objectKey], deletedBy: req.user.sub,
        })));
      }
    }
    const record = await CampusData.findOneAndUpdate(
      { schoolId: req.user.schoolId, key }, { $set: { value, updatedBy: req.user.sub }, $setOnInsert: { schoolId: req.user.schoolId, key } }, { returnDocument: 'after', upsert: true, runValidators: true }
    ).lean();
    return res.json({ key: record.key, updatedAt: record.updatedAt });
  } catch (error) {
    console.error("Campus data save failed:", error.message);
    return res.status(500).json({ message: "Could not save campus records." });
  }
});

router.get("/recovery", allowRoles("admin"), async (req, res) => {
  try {
    const items = await RecoveryItem.find({ schoolId: req.user.schoolId, restoredAt: null }).sort({ deletedAt: -1 }).limit(200).lean();
    return res.json({ items });
  } catch (error) {
    console.error("Recovery list failed:", error.message);
    return res.status(500).json({ message: "Could not load deleted records." });
  }
});

router.patch("/recovery/:id/restore", allowRoles("admin"), async (req, res) => {
  try {
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) return res.status(400).json({ message: "Invalid recovery item ID." });
    const item = await RecoveryItem.findOne({ _id: req.params.id, schoolId: req.user.schoolId, restoredAt: null });
    if (!item) return res.status(404).json({ message: "Deleted record not found or already restored." });
    if (item.source === "class-section") {
      const snapshot = item.value || {};
      const course = String(snapshot.course || "").trim();
      const section = String(snapshot.section || "").trim().toUpperCase();
      if (!course || !section) return res.status(409).json({ message: "The deleted section data is incomplete." });
      await ClassSection.findOneAndUpdate(
        { schoolId: req.user.schoolId, course, section },
        { $set: { active: true }, $setOnInsert: { schoolId: req.user.schoolId, course, section } },
        { upsert: true, returnDocument: 'after', runValidators: true },
      );
      for (const snapshot of snapshot.students || []) {
        const exists = await Student.exists({ _id: snapshot._id, schoolId: req.user.schoolId }) ||
          await Student.exists({ schoolId: req.user.schoolId, studentId: snapshot.studentId });
        if (exists) continue;
        await Student.create({ ...snapshot, schoolId: req.user.schoolId });
        for (let seatNumber = 1; seatNumber <= 40; seatNumber += 1) {
          try {
            await SectionSeat.create({ schoolId: req.user.schoolId, course, section, seatNumber, student: snapshot._id });
            break;
          } catch (error) {
            if (error.code !== 11000) throw error;
          }
        }
      }
      item.restoredAt = new Date();
      item.restoredBy = req.user.sub;
      await item.save();
      return res.json({ message: `Section ${section} restored with its original class and student recovery data.`, item });
    }
    if (item.source === "student") {
      const snapshot = item.value;
      if (await Student.exists({ _id: snapshot._id, schoolId: req.user.schoolId }) || await Student.exists({ schoolId: req.user.schoolId, studentId: snapshot.studentId })) {
        return res.status(409).json({ message: "A student with this ID already exists." });
      }
      let seat;
      if (snapshot.status !== "leaved" && snapshot.course && snapshot.section) {
        const enrolled = await Student.countDocuments({ schoolId: req.user.schoolId, course: snapshot.course, section: snapshot.section, status: { $ne: "leaved" } });
        if (enrolled >= 40) return res.status(409).json({ message: "This section is full. Free a seat before restoring this student." });
        for (let seatNumber = 1; seatNumber <= 40 && !seat; seatNumber += 1) {
          try {
            seat = await SectionSeat.create({ schoolId: req.user.schoolId, course: snapshot.course, section: snapshot.section, seatNumber, student: snapshot._id });
          } catch (error) {
            if (error.code !== 11000) throw error;
          }
        }
        if (!seat) return res.status(409).json({ message: "No seat is available in this section." });
      }
      try {
        await Student.create({ ...snapshot, schoolId: req.user.schoolId });
      } catch (error) {
        if (seat) await SectionSeat.deleteOne({ _id: seat._id });
        if (error.code === 11000) return res.status(409).json({ message: "The student record conflicts with an existing record." });
        throw error;
      }
      item.restoredAt = new Date();
      item.restoredBy = req.user.sub;
      await item.save();
      return res.json({ message: "Student record restored.", item });
    }
    if (item.source === "teacher-assignment") {
      const snapshot = item.value;
      if (await TeacherAssignment.exists({ _id: snapshot._id, schoolId: req.user.schoolId }) ||
          await TeacherAssignment.exists({ schoolId: req.user.schoolId, teacherId: snapshot.teacherId, course: snapshot.course, section: snapshot.section, academicYear: snapshot.academicYear }) ||
          !await User.exists({ _id: snapshot.teacherId, schoolId: req.user.schoolId, role: "teacher" })) {
        return res.status(409).json({ message: "The teacher assignment conflicts with the current school records." });
      }
      try {
        await TeacherAssignment.create({ ...snapshot, schoolId: req.user.schoolId });
      } catch (error) {
        if (error.code === 11000) return res.status(409).json({ message: "The teacher assignment conflicts with an existing class assignment." });
        throw error;
      }
      await SectionSubject.updateMany(
        { schoolId: req.user.schoolId, academicYear: snapshot.academicYear, course: snapshot.course, section: snapshot.section, code: { $in: snapshot.subjects || [] } },
        { $set: { teacherId: snapshot.teacherId } },
      );
      item.restoredAt = new Date();
      item.restoredBy = req.user.sub;
      await item.save();
      return res.json({ message: "Teacher assignment restored.", item });
    }
    if (item.source === "timetable-entry") {
      const snapshot = item.value;
      if (await TimetableEntry.exists({ _id: snapshot._id, schoolId: req.user.schoolId }) ||
          await TimetableEntry.exists({ schoolId: req.user.schoolId, course: snapshot.course, section: snapshot.section, academicYear: snapshot.academicYear, day: snapshot.day, period: snapshot.period }) ||
          !await TeacherAssignment.exists({ schoolId: req.user.schoolId, teacherId: snapshot.teacherId, course: snapshot.course, section: snapshot.section, academicYear: snapshot.academicYear })) {
        return res.status(409).json({ message: "The timetable entry conflicts with the current school schedule." });
      }
      try {
        await TimetableEntry.create({ ...snapshot, schoolId: req.user.schoolId });
      } catch (error) {
        if (error.code === 11000) return res.status(409).json({ message: "That timetable period is already in use." });
        throw error;
      }
      item.restoredAt = new Date();
      item.restoredBy = req.user.sub;
      await item.save();
      return res.json({ message: "Timetable entry restored.", item });
    }
    if (item.source === "module-record") {
      if (await ModuleRecord.exists({ _id: item.value._id, schoolId: req.user.schoolId })) return res.status(409).json({ message: "This record already exists in the active list." });
      await ModuleRecord.create(item.value);
      item.restoredAt = new Date();
      item.restoredBy = req.user.sub;
      await item.save();
      return res.json({ message: "Record restored.", item });
    }
    const record = await CampusData.findOne({ schoolId: req.user.schoolId, key: item.key });
    if (!record) return res.status(404).json({ message: "The original data collection is no longer available." });
    if (Array.isArray(record.value)) {
      if (record.value.some(value => String(value?.id ?? value?._id ?? "") === item.recordId)) return res.status(409).json({ message: "This record already exists in the active list." });
      record.value.push(item.value);
    } else if (record.value && typeof record.value === "object") {
      if (Object.prototype.hasOwnProperty.call(record.value, item.objectKey)) return res.status(409).json({ message: "This value already exists in the active list." });
      record.value[item.objectKey] = item.value;
    } else {
      return res.status(409).json({ message: "The original collection has an incompatible format." });
    }
    record.updatedBy = req.user.sub;
    record.markModified("value");
    await record.save();
    item.restoredAt = new Date();
    item.restoredBy = req.user.sub;
    await item.save();
    return res.json({ message: "Record restored.", item });
  } catch (error) {
    console.error("Recovery restore failed:", error.message);
    return res.status(500).json({ message: "Could not restore this record." });
  }
});

router.post("/assignments/:assignmentId/complete", allowRoles("student"), async (req, res) => {
  try {
    const account = await User.findOne({ _id: req.user.sub, schoolId: req.user.schoolId }).select("studentId email").lean();
    if (!account?.studentId) return res.status(403).json({ message: "Student profile is not linked to this account." });
    const doc = await CampusData.findOne({ schoolId: req.user.schoolId, key: "school_assignments" });
    if (!doc || !Array.isArray(doc.value)) return res.status(404).json({ message: "Assignment not found." });
    const assignment = doc.value.find(item => String(item.id) === req.params.assignmentId);
    if (!assignment) return res.status(404).json({ message: "Assignment not found." });
    const student = await Student.findOne({ schoolId: req.user.schoolId, studentId: account.studentId, status: { $ne: "leaved" } }).select("course section").lean();
    const classId = /^Class (\d+)$/.exec(student?.course || "")?.[1] || student?.course;
    if (!student || String(assignment.classId) !== String(classId) || (assignment.section && String(assignment.section).toUpperCase() !== String(student.section || "A").toUpperCase())) return res.status(403).json({ message: "This assignment is not in your class section." });
    const attachmentName = typeof req.body?.attachmentName === "string" ? req.body.attachmentName.trim().replace(/[\\/]/g, "_") : "";
    const attachmentType = typeof req.body?.attachmentType === "string" ? req.body.attachmentType : "";
    const attachmentData = typeof req.body?.attachmentData === "string" ? req.body.attachmentData : "";
    const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(attachmentData);
    const hasAttachment = Boolean(attachmentName || attachmentType || attachmentData);
    if (hasAttachment && (!attachmentData || !match || match[1] !== attachmentType || Buffer.from(match[2], "base64").length > 1_048_576 || !attachmentName || attachmentName.length > 160)) {
      return res.status(400).json({ message: "Attach a valid PNG, JPG, or WebP image up to 1 MB." });
    }
    assignment.submissions = assignment.submissions || {};
    const completion = {
      status: "complete",
      studentId: account.studentId,
      completedAt: new Date().toISOString(),
      attachmentName,
      attachmentType,
      attachmentData: attachmentData ? encryptText(attachmentData) : "",
    };
    assignment.submissions[String(account.studentId).toLowerCase()] = completion;
    doc.markModified("value");
    await doc.save();
    return res.json({ message: hasAttachment ? "Assignment photo submitted." : "Assignment marked complete." });
  } catch (error) {
    console.error("Assignment completion failed:", error.message);
    return res.status(500).json({ message: "Could not save assignment completion." });
  }
});

router.get("/assignments/:assignmentId/submissions", allowRoles("admin", "teacher"), async (req, res) => {
  try {
    const doc = await CampusData.findOne({ schoolId: req.user.schoolId, key: "school_assignments" }).lean();
    const assignment = (Array.isArray(doc?.value) ? doc.value : []).find(item => String(item.id) === req.params.assignmentId);
    if (!assignment) return res.status(404).json({ message: "Assignment not found." });
    const submissions = [...new Map(Object.values(assignment.submissions || {})
      .filter(item => item?.attachmentName && item.studentId)
      .map(item => [String(item.studentId), item])).values()];
    if (!submissions.length) return res.json({ submissions: [] });
    const studentIds = submissions.map(item => item.studentId);
    const students = await Student.find({ schoolId: req.user.schoolId, studentId: { $in: studentIds }, status: { $ne: "leaved" } }).select("studentId course section").lean();
    const studentsById = new Map(students.map(item => [String(item.studentId), item]));
    let teacherScopes = null;
    if (req.user.role === "teacher") {
      const academicYear = await academicYearForSchool(req.user.schoolId);
      teacherScopes = await TeacherAssignment.find({ schoolId: req.user.schoolId, teacherId: req.user.sub, academicYear }).select("course section").lean();
    }
    const result = submissions.flatMap(submission => {
      const student = studentsById.get(String(submission.studentId));
      const classId = /^Class (\d+)$/.exec(student?.course || "")?.[1] || student?.course;
      if (!student || String(assignment.classId) !== String(classId) ||
          (assignment.section && String(assignment.section).toUpperCase() !== String(student.section || "A").toUpperCase()) ||
          (teacherScopes && !teacherScopes.some(scope => scope.course === student.course && String(scope.section).toUpperCase() === String(student.section || "A").toUpperCase()))) return [];
      return [{ studentId: student.studentId, attachmentName: submission.attachmentName }];
    });
    return res.json({ submissions: result });
  } catch (error) {
    console.error("Legacy assignment submissions fetch failed:", error.message);
    return res.status(500).json({ message: "Could not load assignment submissions." });
  }
});

router.get("/assignments/:assignmentId/submissions/:studentId/attachment", allowRoles("admin", "teacher"), async (req, res) => {
  try {
    const doc = await CampusData.findOne({ schoolId: req.user.schoolId, key: "school_assignments" }).lean();
    const assignment = (Array.isArray(doc?.value) ? doc.value : []).find(item => String(item.id) === req.params.assignmentId);
    if (!assignment) return res.status(404).json({ message: "Assignment not found." });
    const key = String(req.params.studentId || "").toLowerCase();
    const submission = assignment.submissions?.[key];
    if (!submission?.attachmentData || !submission.studentId) return res.status(404).json({ message: "No photo is available for this assignment submission." });
    const student = await Student.findOne({ schoolId: req.user.schoolId, studentId: submission.studentId, status: { $ne: "leaved" } }).select("course section").lean();
    const classId = /^Class (\d+)$/.exec(student?.course || "")?.[1] || student?.course;
    if (!student || String(assignment.classId) !== String(classId) || (assignment.section && String(assignment.section).toUpperCase() !== String(student.section || "A").toUpperCase())) {
      return res.status(403).json({ message: "This submission is not from the assignment section." });
    }
    if (req.user.role === "teacher") {
      const course = /^(\d+)$/.exec(String(assignment.classId || ""))?.[1] ? `Class ${assignment.classId}` : String(assignment.classId || "");
      const academicYear = await academicYearForSchool(req.user.schoolId);
      const assigned = await TeacherAssignment.exists({ schoolId: req.user.schoolId, teacherId: req.user.sub, course, section: String(student.section || "A").toUpperCase(), academicYear });
      if (!assigned) return res.status(403).json({ message: "This assignment is not in your assigned section." });
    }
    const dataUrl = decryptText(submission.attachmentData);
    const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
    if (!match || match[1] !== submission.attachmentType) return res.status(500).json({ message: "The stored assignment photo is invalid." });
    const safeName = String(submission.attachmentName || "assignment-photo").replace(/[^a-zA-Z0-9._-]/g, "_");
    res.set({ "Content-Type": match[1], "Content-Disposition": `inline; filename="${safeName}"`, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" });
    return res.send(Buffer.from(match[2], "base64"));
  } catch (error) {
    console.error("Legacy assignment photo fetch failed:", error.message);
    return res.status(500).json({ message: "Could not load the assignment photo." });
  }
});

module.exports = router;
