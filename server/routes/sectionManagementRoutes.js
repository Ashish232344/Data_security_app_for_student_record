const express = require("express");
const mongoose = require("mongoose");
const Student = require("../models/Student");
const SectionSeat = require("../models/SectionSeat");
const ClassSection = require("../models/ClassSection");
const CampusData = require("../models/CampusData");
const User = require("../models/User");
const TeacherAssignment = require("../models/TeacherAssignment");
const AttendanceSession = require("../models/AttendanceSession");
const SectionSubject = require("../models/SectionSubject");
const TimetableEntry = require("../models/TimetableEntry");
const Examination = require("../models/Examination");
const ExaminationResult = require("../models/ExaminationResult");
const CampusSettings = require("../models/CampusSettings");
const TeacherWork = require("../models/TeacherWork");
const StudentSubmission = require("../models/StudentSubmission");
const AuditEvent = require("../models/AuditEvent");
const RecoveryItem = require("../models/RecoveryItem");
const LeaveApplication = require("../models/LeaveApplication");
const recordAuditEvent = require("../services/auditLog");
const { encryptText, decryptText } = require("../services/cryptoBox");
const { mergeAttendanceEntries, normalizeSectionAttendanceSubmission, parseAttendanceDate, summarizeAttendance } = require("../services/attendanceSessions");
const { allowRoles } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(allowRoles("admin"));
const courses = new Set(["Nursery", "LKG", "UKG", ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`)]);
const days = new Set(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]);

function context(req) {
  const course = String(req.query.course ?? req.body?.course ?? "").trim();
  const section = String(req.query.section ?? req.body?.section ?? "").trim().toUpperCase();
  if (!courses.has(course) || !/^[A-Z0-9][A-Z0-9_-]{0,19}$/.test(section)) return null;
  return { schoolId: req.user.schoolId, course, section };
}
function validSectionName(section) { return /^[A-Z0-9][A-Z0-9_-]{0,19}$/.test(section); }
async function availableSections(schoolId, course) {
  const configured = await ClassSection.find({ schoolId, course }).select("section active").lean();
  const inactive = new Set(configured.filter(item => !item.active).map(item => item.section));
  return [...new Set([...["A", "B", "C", "D"].filter(section => !inactive.has(section)), ...configured.filter(item => item.active).map(item => item.section)])];
}
async function withAcademicYear(scope) {
  const settings = await CampusSettings.findOne({ schoolId: scope.schoolId, key: "default" }).select("academicYear").lean();
  const academicYear = String(settings?.academicYear || `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`).trim();
  return { ...scope, academicYear: academicYear.slice(0, 20) };
}
function validTime(value) { return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value); }
async function overlapsLunch(schoolId, startTime, endTime) {
  const settings = await CampusSettings.findOne({ schoolId, key: "default" }).select("lunchStart lunchEnd").lean();
  return Boolean(settings?.lunchStart && settings?.lunchEnd && startTime < settings.lunchEnd && endTime > settings.lunchStart);
}
async function syncTeacherSubjects(scope, academicScope = scope) {
  const [assignments, subjects] = await Promise.all([TeacherAssignment.find({ ...scope, academicYear: academicScope.academicYear }).select("teacherId subjects").lean(), SectionSubject.find(academicScope).select("teacherId name active").lean()]);
  const catalogNames = new Set(subjects.map(subject => String(subject.name).toLowerCase()));
  await Promise.all(assignments.map(item => {
    const manuallyAssigned = (item.subjects || []).filter(name => !catalogNames.has(String(name).toLowerCase()));
    const sectionAssigned = subjects.filter(subject => subject.active && String(subject.teacherId) === String(item.teacherId)).map(subject => subject.name);
    return TeacherAssignment.updateOne({ ...scope, academicYear: academicScope.academicYear, teacherId: item.teacherId }, { $set: { subjects: [...new Set([...manuallyAssigned, ...sectionAssigned])] } });
  }));
}

router.post("/sections", async (req, res) => {
  try {
    const course = String(req.body?.course || "").trim();
    const section = String(req.body?.section || "").trim().toUpperCase();
    if (!courses.has(course) || !validSectionName(section)) return res.status(400).json({ message: "Enter a valid class and section name (letters, numbers, hyphens, or underscores)." });
    const existing = await ClassSection.findOne({ schoolId: req.user.schoolId, course, section }).lean();
    if (existing) return res.status(409).json({ message: "That section name is already in use or reserved." });
    if (["A", "B", "C", "D"].includes(section)) return res.status(409).json({ message: "That section already exists for this class." });
    const created = await ClassSection.create({ schoolId: req.user.schoolId, course, section, active: true });
    await recordAuditEvent({ schoolId: req.user.schoolId, course, section, actorId: req.user.sub, actorRole: "admin", action: "section.create", details: `Section ${section} created for ${course}.` });
    return res.status(201).json({ message: `Section ${section} added.`, section: created });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "That section name is already in use." });
    console.error("Section create failed:", error.message);
    return res.status(500).json({ message: "Could not add this section." });
  }
});

router.patch("/sections/status", async (req, res) => {
  try {
    const course = String(req.body?.course || "").trim();
    const section = String(req.body?.section || "").trim().toUpperCase();
    const active = req.body?.active;
    if (!courses.has(course) || !validSectionName(section) || typeof active !== "boolean") {
      return res.status(400).json({ message: "Choose a valid class, section, and active status." });
    }
    const saved = await ClassSection.findOneAndUpdate(
      { schoolId: req.user.schoolId, course, section },
      { $set: { active }, $setOnInsert: { schoolId: req.user.schoolId, course, section } },
      { upsert: true, returnDocument: 'after', runValidators: true },
    ).lean();
    const sectionRecordId = `${course}::${section}`;
    if (!active) {
      const students = await Student.find({ schoolId: req.user.schoolId, course, section, status: { $ne: "leaved" } }).lean();
      await RecoveryItem.deleteMany({ schoolId: req.user.schoolId, source: "class-section", recordId: sectionRecordId, restoredAt: null });
      if (students.length) {
        await RecoveryItem.create({
          schoolId: req.user.schoolId,
          source: "class-section",
          key: "sections",
          recordId: sectionRecordId,
          value: { course, section, students: students.map(item => ({ ...item, schoolId: undefined })) },
          deletedBy: req.user.sub,
        });
      }
    } else {
      const recovery = await RecoveryItem.findOne({ schoolId: req.user.schoolId, source: "class-section", recordId: sectionRecordId, restoredAt: null }).lean();
      if (recovery?.value?.students?.length) {
        for (const snapshot of recovery.value.students) {
          const exists = await Student.exists({ _id: snapshot._id, schoolId: req.user.schoolId }) ||
            await Student.exists({ schoolId: req.user.schoolId, studentId: snapshot.studentId });
          if (exists) continue;
          await Student.create({ ...snapshot, schoolId: req.user.schoolId });
          for (let seatNumber = 1; seatNumber <= 40; seatNumber += 1) {
            try {
              await SectionSeat.create({
                schoolId: req.user.schoolId,
                course,
                section,
                seatNumber,
                student: snapshot._id,
              });
              break;
            } catch (error) {
              if (error.code !== 11000) throw error;
            }
          }
        }
      }
      if (recovery) {
        await RecoveryItem.updateOne({ _id: recovery._id }, { $set: { restoredAt: new Date(), restoredBy: req.user.sub } });
      }
    }
    const preservedStudentCount = await Student.countDocuments({
      schoolId: req.user.schoolId,
      course,
      section,
      status: { $ne: "leaved" },
    });
    await recordAuditEvent({ schoolId: req.user.schoolId, course, section, targetId: saved._id, actorId: req.user.sub, actorRole: "admin", action: active ? "section.restore" : "section.archive", details: `Section ${section} ${active ? "restored" : "archived"} for ${course}.` });
    return res.json({
      message: active
        ? `Section ${section} restored with ${preservedStudentCount} student${preservedStudentCount === 1 ? "" : "s"} in the same class and section.`
        : `Section ${section} archived. ${preservedStudentCount} student${preservedStudentCount === 1 ? "" : "s"} remain preserved in recovery.`,
      section: saved,
      preservedStudentCount,
    });
  } catch (error) {
    console.error("Section status update failed:", error.message);
    return res.status(500).json({ message: "Could not update this section." });
  }
});

router.patch("/sections", async (req, res) => {
  const course = String(req.body?.course || "").trim();
  const oldSection = String(req.body?.section || "").trim().toUpperCase();
  const newSection = String(req.body?.newSection || "").trim().toUpperCase();
  if (!courses.has(course) || !validSectionName(oldSection) || !validSectionName(newSection) || oldSection === newSection) {
    return res.status(400).json({ message: "Choose a valid class and different section names." });
  }
  const active = await availableSections(req.user.schoolId, course);
  if (!active.includes(oldSection)) return res.status(404).json({ message: "The section to rename was not found." });
  const reservedTarget = await ClassSection.findOne({ schoolId: req.user.schoolId, course, section: newSection }).lean();
  if (active.includes(newSection) || reservedTarget?.active) {
    return res.status(409).json({ message: "That section name is already in use or reserved." });
  }
  const scope = { schoolId: req.user.schoolId, course };
  const classId = /^Class (\d+)$/.exec(course)?.[1] || course;
  const targets = [
    Student, SectionSeat, TeacherAssignment, AttendanceSession, SectionSubject,
    TimetableEntry, Examination, ExaminationResult, TeacherWork,
  ];
  try {
    const targetInUse = await Promise.all(targets.map(Model => Model.exists({ ...scope, section: newSection })));
    if (targetInUse.some(Boolean)) return res.status(409).json({ message: "That section name is already used by existing records." });

    const campusData = await CampusData.find({ schoolId: req.user.schoolId, key: { $in: ["attendanceRecords", "school_subjects", "school_marks"] } }).lean();
    for (const record of campusData) {
      const value = record.value;
      if (record.key === "attendanceRecords") continue;
      if (!value || typeof value !== "object" || Array.isArray(value)) continue;
      if (record.key === "school_subjects") {
        const oldKey = `${classId}::${oldSection}`;
        if (Object.prototype.hasOwnProperty.call(value, oldKey) && Object.prototype.hasOwnProperty.call(value, `${classId}::${newSection}`)) {
          return res.status(409).json({ message: "The destination section already has subject data. Choose another section name." });
        }
      }
      if (record.key === "school_marks") {
        const oldPrefix = `${classId}::${oldSection}::`;
        const newPrefix = `${classId}::${newSection}::`;
        if (Object.keys(value).some(key => key.startsWith(oldPrefix) && Object.prototype.hasOwnProperty.call(value, `${newPrefix}${key.slice(oldPrefix.length)}`))) {
          return res.status(409).json({ message: "The destination section already has marks data. Choose another section name." });
        }
      }
    }

    const studentIds = await Student.find({ ...scope, section: oldSection }).distinct("studentId");
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        for (const Model of targets) {
          await Model.updateMany(
            { ...scope, section: oldSection },
            { $set: { section: newSection } },
            { session, runValidators: true },
          );
        }
        if (studentIds.length) {
          await LeaveApplication.updateMany(
            { schoolId: req.user.schoolId, usn: { $in: studentIds }, section: oldSection },
            { $set: { section: newSection } },
            { session, runValidators: true },
          );
        }
        await ClassSection.updateOne(
          { schoolId: req.user.schoolId, course, section: oldSection },
          { $set: { active: false } },
          { upsert: true, session, runValidators: true },
        );
        if (reservedTarget) {
          await ClassSection.updateOne({ _id: reservedTarget._id, schoolId: req.user.schoolId, course }, { $set: { active: true } }, { session, runValidators: true });
        } else {
          await ClassSection.create([{ schoolId: req.user.schoolId, course, section: newSection, active: true }], { session });
        }
        const campusRecords = await CampusData.find({ schoolId: req.user.schoolId, key: { $in: ["attendanceRecords", "school_subjects", "school_marks"] } }).session(session);
        for (const record of campusRecords) {
          const value = record.value;
          if (record.key === "attendanceRecords" && Array.isArray(value)) {
            for (const item of value) {
              if (String(item.className) === classId && (item.section || "A") === oldSection) item.section = newSection;
            }
          } else if (!value || typeof value !== "object" || Array.isArray(value)) {
            continue;
          } else if (record.key === "school_subjects") {
            const oldKey = `${classId}::${oldSection}`;
            if (Object.prototype.hasOwnProperty.call(value, oldKey)) {
              value[`${classId}::${newSection}`] = value[oldKey];
              delete value[oldKey];
            }
          } else if (record.key === "school_marks") {
            const oldPrefix = `${classId}::${oldSection}::`;
            for (const key of Object.keys(value)) {
              if (!key.startsWith(oldPrefix)) continue;
              value[`${classId}::${newSection}::${key.slice(oldPrefix.length)}`] = value[key];
              delete value[key];
            }
          }
          record.markModified("value");
          record.updatedBy = req.user.sub;
          await record.save({ session });
        }
      });
    } finally {
      await session.endSession();
    }

    await recordAuditEvent({ schoolId: req.user.schoolId, course, section: newSection, actorId: req.user.sub, actorRole: "admin", action: "section.rename", details: `Section ${oldSection} renamed to ${newSection} in ${course}.` });
    return res.json({ message: `Section ${oldSection} renamed to ${newSection}.` });
  } catch (error) {
    console.error("Section rename failed:", error.message);
    return res.status(500).json({ message: "Could not rename this section. No section records were changed." });
  }
});

router.get("/section", async (req, res) => {
  try {
    const scope = context(req);
    if (!scope) return res.status(400).json({ message: "Choose a valid class and section." });
    const academicScope = await withAcademicYear(scope);
    const dateText = String(req.query.date || new Date().toISOString().slice(0, 10));
    const date = parseAttendanceDate(dateText);
    if (!date) return res.status(400).json({ message: "Choose a valid attendance date." });
    const historyFrom = new Date(Date.now() - 90 * 86400000);
    const [students, archivedStudents, attendance, attendanceHistory, assignments, teachers, subjects, timetable, exams, resultRows, work] = await Promise.all([
      Student.find({ ...scope, status: { $ne: "leaved" } }).sort({ name: 1 }).lean(),
      Student.find({ ...scope, status: "leaved" }).sort({ name: 1 }).lean(),
      AttendanceSession.findOne({ ...scope, date }).lean(),
      AttendanceSession.find({ ...scope, date: { $gte: historyFrom } }).sort({ date: -1 }).limit(90).lean(),
      TeacherAssignment.find(academicScope).lean(),
      User.find({ schoolId: scope.schoolId, role: "teacher" }).select("name email accountStatus").sort({ name: 1 }).lean(),
      SectionSubject.find(academicScope).sort({ name: 1 }).lean(),
      TimetableEntry.find(academicScope).sort({ day: 1, period: 1 }).lean(),
      Examination.find(academicScope).sort({ examDate: -1 }).lean(),
      ExaminationResult.find(academicScope).select("examId").lean(),
      TeacherWork.find(scope).select("-documentData").sort({ createdAt: -1 }).limit(100).lean(),
    ]);
    const studentIds = students.map(item => item.studentId);
    const assignmentIds = work.filter(item => item.type === "assignment").map(item => item._id);
    const submissions = assignmentIds.length ? await StudentSubmission.find({ schoolId: scope.schoolId, workId: { $in: assignmentIds }, studentId: { $in: studentIds } }).sort({ createdAt: -1 }).lean() : [];
    const teacherById = new Map(teachers.map(item => [String(item._id), { id: String(item._id), name: item.name, email: item.email }]));
    const sectionAssignments = assignments.map(item => ({ ...item, teacher: teacherById.get(String(item.teacherId)) || null }));
    const attendanceStats = summarizeAttendance(students, attendance);
    return res.json({
      course: scope.course, section: scope.section, academicYear: academicScope.academicYear, attendanceDate: dateText,
      students, archivedStudents, attendance: attendance || null, attendanceHistory,
      stats: { totalStudents: students.length, availableSeats: Math.max(0, 40 - students.length), presentToday: attendanceStats.present, absentToday: attendanceStats.absent, lateToday: attendanceStats.late, unmarkedToday: attendanceStats.unmarked },
      teachers: sectionAssignments, teacherDirectory: teachers.filter(item => item.accountStatus !== "inactive").map(item => ({ id: String(item._id), name: item.name, email: item.email })),
      subjects: subjects.map(item => ({ ...item, teacher: teacherById.get(String(item.teacherId)) || null })),
      timetable: timetable.map(item => ({ ...item, teacher: teacherById.get(String(item.teacherId)) || null })),
      examinations: exams.map(exam => ({ ...exam, resultCount: resultRows.filter(result => String(result.examId) === String(exam._id)).length })),
      work, submissions,
    });
  } catch (error) {
    console.error("Section workspace load failed:", error.message);
    return res.status(500).json({ message: "Could not load the section workspace." });
  }
});

router.post("/attendance", async (req, res) => {
  try {
    const scope = context(req);
    const dateText = String(req.body?.date || "");
    const date = parseAttendanceDate(dateText);
    if (!scope || !date || !Array.isArray(req.body?.entries) || req.body.entries.length > 40) return res.status(400).json({ message: "Choose a valid date and attendance list." });
    const students = await Student.find({ ...scope, status: { $ne: "leaved" } }).select("studentId name").lean();
    const { entries, updates } = normalizeSectionAttendanceSubmission(students, req.body.entries, req.body.changedStudentIds);
    const attendance = await mergeAttendanceEntries({ scope, date, entries: updates, actorId: req.user.sub });
    const counts = summarizeAttendance(students, attendance);
    await recordAuditEvent({ schoolId: scope.schoolId, course: scope.course, section: scope.section, actorId: req.user.sub, actorRole: "admin", action: "attendance.save", details: `Attendance saved for ${scope.course} Section ${scope.section}; ${updates.length} student statuses updated from a complete ${entries.length}-student roster.` });
    return res.json({ message: "Attendance saved.", attendance, stats: counts });
  } catch (error) {
    if (error.status === 400) return res.status(400).json({ message: error.message });
    console.error("Section attendance save failed:", error.message);
    return res.status(500).json({ message: "Could not save attendance." });
  }
});

router.post("/subjects", async (req, res) => {
  try {
    const scope = context(req);
    const academicScope = scope ? await withAcademicYear(scope) : null;
    const code = String(req.body?.code || "").trim().toUpperCase();
    const name = String(req.body?.name || "").trim();
    const teacherId = req.body?.teacherId && mongoose.isValidObjectId(req.body.teacherId) ? req.body.teacherId : null;
    if (!scope || !/^[A-Z0-9_-]{1,20}$/.test(code) || !name || name.length > 100) return res.status(400).json({ message: "Enter a valid subject code, name, class, and section." });
    if (teacherId && (!await TeacherAssignment.exists({ ...academicScope, teacherId }) || !await User.exists({ _id: teacherId, schoolId: scope.schoolId, role: "teacher", accountStatus: { $ne: "inactive" } }))) return res.status(400).json({ message: "Assign an active teacher to the section before assigning the subject." });
    const subject = await SectionSubject.create({ ...academicScope, code, name, teacherId });
    await syncTeacherSubjects(scope, academicScope);
    await recordAuditEvent({ schoolId: scope.schoolId, course: scope.course, section: scope.section, actorId: req.user.sub, actorRole: "admin", action: "subject.create", details: `Subject ${code} added to ${scope.course} Section ${scope.section}.` });
    return res.status(201).json({ subject });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "That subject code already exists in this section." });
    console.error("Section subject save failed:", error.message);
    return res.status(500).json({ message: "Could not save the subject." });
  }
});

router.patch("/subjects/:id", async (req, res) => {
  try {
    const scope = context(req);
    if (!scope || !mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Choose a valid section and subject." });
    const academicScope = await withAcademicYear(scope);
    const updates = {};
    if (req.body?.name !== undefined) { const name = String(req.body.name).trim(); if (!name || name.length > 100) return res.status(400).json({ message: "Enter a valid subject name." }); updates.name = name; }
    if (req.body?.active !== undefined) {
      if (typeof req.body.active !== "boolean") return res.status(400).json({ message: "Subject active status must be true or false." });
      updates.active = req.body.active;
    }
    if (req.body?.teacherId !== undefined) {
      const teacherId = req.body.teacherId ? String(req.body.teacherId) : "";
      if (teacherId && (!mongoose.isValidObjectId(teacherId) || !await TeacherAssignment.exists({ ...academicScope, teacherId }) || !await User.exists({ _id: teacherId, schoolId: scope.schoolId, role: "teacher", accountStatus: { $ne: "inactive" } }))) return res.status(400).json({ message: "Assign an active teacher to the section first." });
      updates.teacherId = teacherId || null;
    }
    const subject = await SectionSubject.findOneAndUpdate({ ...academicScope, _id: req.params.id }, { $set: updates }, { returnDocument: 'after', runValidators: true }).lean();
    if (!subject) return res.status(404).json({ message: "Subject not found in this section." });
    await syncTeacherSubjects(scope, academicScope);
    await recordAuditEvent({ schoolId: scope.schoolId, course: scope.course, section: scope.section, targetId: subject._id, actorId: req.user.sub, actorRole: "admin", action: "subject.update", details: `Subject ${subject.code} updated.` });
    return res.json({ subject });
  } catch (error) { console.error("Section subject update failed:", error.message); return res.status(500).json({ message: "Could not update the subject." }); }
});

router.post("/timetable", async (req, res) => {
  try {
    const scope = context(req);
    if (!scope) return res.status(400).json({ message: "Choose a valid class and section." });
    const academicScope = await withAcademicYear(scope);
    const { day, period, subjectCode, teacherId, startTime, endTime, room = "" } = req.body || {};
    const normalizedCode = String(subjectCode || "").trim();
    const subject = await SectionSubject.findOne({
      ...academicScope,
      $or: [{ code: normalizedCode.toUpperCase() }, { name: normalizedCode }],
      active: true,
    }).lean();
    const assignment = mongoose.isValidObjectId(teacherId)
      ? await TeacherAssignment.findOne({ ...academicScope, teacherId }).lean()
      : null;
    const assignedSubjectName = subject?.name || (assignment?.subjects || []).find(s => s.toLowerCase() === normalizedCode.toLowerCase());
    if (!scope || !days.has(day) || !Number.isInteger(Number(period)) || Number(period) < 1 || Number(period) > 6 || !assignedSubjectName || !mongoose.isValidObjectId(teacherId) || !validTime(startTime) || !validTime(endTime) || startTime >= endTime || String(room).length > 40) {
      return res.status(400).json({ message: "Enter a valid timetable period, subject, teacher, and time range." });
    }
    if (await overlapsLunch(scope.schoolId, startTime, endTime)) return res.status(409).json({ message: "This period overlaps the school's daily lunch break." });
    if (!assignment || !(assignment.subjects || []).some(s => s.toLowerCase() === assignedSubjectName.toLowerCase())) {
      return res.status(400).json({ message: "Assign this subject to the teacher before scheduling the timetable period." });
    }
    if (!await User.exists({ _id: teacherId, schoolId: scope.schoolId, role: "teacher", accountStatus: { $ne: "inactive" } })) {
      return res.status(400).json({ message: "Activate this teacher account before scheduling the period." });
    }
    const teacherConflict = await TimetableEntry.exists({ schoolId: scope.schoolId, academicYear: academicScope.academicYear, teacherId, day, startTime: { $lt: endTime }, endTime: { $gt: startTime } });
    if (teacherConflict) return res.status(409).json({ message: "This teacher already has a class during that time." });
    const entry = await TimetableEntry.create({ ...academicScope, day, period: Number(period), subjectCode: subject?.code || assignedSubjectName, teacherId, startTime, endTime, room: String(room).trim() });
    await recordAuditEvent({ schoolId: scope.schoolId, course: scope.course, section: scope.section, targetId: entry._id, actorId: req.user.sub, actorRole: "admin", action: "timetable.create", details: `Timetable entry added for ${scope.course} Section ${scope.section}.` });
    return res.status(201).json({ entry });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "This section already has a lesson in that period." });
    console.error("Timetable save failed:", error.message);
    return res.status(500).json({ message: "Could not save the timetable entry." });
  }
});

router.post("/timetable/copy-monday", async (req, res) => {
  try {
    const scope = context(req);
    if (!scope) return res.status(400).json({ message: "Choose a valid class and section." });
    const academicScope = await withAcademicYear(scope);
    const mondayEntries = await TimetableEntry.find({ ...academicScope, day: "Monday", period: { $lte: 6 } }).sort({ period: 1 }).lean();
    if (!mondayEntries.length) return res.status(400).json({ message: "Add at least one Monday period before copying the timetable." });
    const lunchSettings = await CampusSettings.findOne({ schoolId: scope.schoolId, key: "default" }).select("lunchStart lunchEnd").lean();
    if (lunchSettings?.lunchStart && lunchSettings?.lunchEnd &&
        mondayEntries.some(item => item.startTime < lunchSettings.lunchEnd && item.endTime > lunchSettings.lunchStart)) {
      return res.status(409).json({ message: "Monday has a lesson during the school's lunch break. Edit the affected lesson before copying." });
    }

    for (let i = 0; i < mondayEntries.length; i++) {
      for (let j = i + 1; j < mondayEntries.length; j++) {
        const first = mondayEntries[i];
        const second = mondayEntries[j];
        if (String(first.teacherId) === String(second.teacherId) && first.startTime < second.endTime && first.endTime > second.startTime) {
          return res.status(409).json({ message: "Monday has overlapping periods for the same teacher. Resolve them before copying." });
        }
      }
    }

    const targetDays = ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const conflicts = targetDays.flatMap(day => mondayEntries.map(item => ({
      teacherId: item.teacherId,
      day,
      startTime: { $lt: item.endTime },
      endTime: { $gt: item.startTime },
    })));
    if (await TimetableEntry.exists({
      schoolId: scope.schoolId,
      academicYear: academicScope.academicYear,
      $or: conflicts,
      $nor: [{ course: scope.course, section: scope.section }],
    })) {
      return res.status(409).json({ message: "A teacher in Monday’s schedule is already assigned to another section at one of these times." });
    }

    const replaced = await TimetableEntry.find({ ...academicScope, day: { $in: targetDays } }).lean();
    const replacedCount = replaced.length;
    const recoveryRecords = replaced.map(item => ({
      _id: new mongoose.Types.ObjectId(),
      schoolId: scope.schoolId,
      source: "timetable-entry",
      key: "timetable",
      recordId: String(item._id),
      value: item,
      deletedBy: req.user.sub,
    }));
    const copies = targetDays.flatMap(day => mondayEntries.map(item => ({
      schoolId: scope.schoolId,
      course: scope.course,
      section: scope.section,
      academicYear: academicScope.academicYear,
      day,
      period: item.period,
      subjectCode: item.subjectCode,
      teacherId: item.teacherId,
      startTime: item.startTime,
      endTime: item.endTime,
      room: item.room || "",
    })));
    try {
      if (recoveryRecords.length) await RecoveryItem.insertMany(recoveryRecords);
      await TimetableEntry.deleteMany({ ...academicScope, day: { $in: targetDays } });
      await TimetableEntry.insertMany(copies);
    } catch (error) {
      try {
        await TimetableEntry.deleteMany({ ...academicScope, day: { $in: targetDays } });
        if (replaced.length) await TimetableEntry.insertMany(replaced);
        if (recoveryRecords.length) {
          await RecoveryItem.deleteMany({
            _id: { $in: recoveryRecords.map(item => item._id) },
            schoolId: scope.schoolId,
          });
        }
      } catch (rollbackError) {
        console.error("Monday timetable copy rollback failed:", rollbackError);
        return res.status(500).json({ message: "Copy failed and the previous timetable could not be fully restored. Check Recovery and server logs." });
      }
      throw error;
    }

    await recordAuditEvent({
      schoolId: scope.schoolId,
      course: scope.course,
      section: scope.section,
      actorId: req.user.sub,
      actorRole: "admin",
      action: "timetable.copy-monday",
      details: `Monday's timetable copied to Tuesday through Saturday for ${scope.course} Section ${scope.section}.`,
    });
    return res.json({ message: `Monday’s ${mondayEntries.length} period${mondayEntries.length === 1 ? "" : "s"} copied to Tuesday–Saturday. ${replacedCount} existing period${replacedCount === 1 ? " was" : "s were"} replaced.` });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "The copied timetable conflicts with an existing class period." });
    console.error("Monday timetable copy failed:", error);
    return res.status(500).json({ message: "Could not copy Monday’s timetable." });
  }
});

router.patch("/timetable/:id", async (req, res) => {
  try {
    const scope = context(req);
    if (!scope || !mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Choose a valid timetable entry." });
    const academicScope = await withAcademicYear(scope);
    const { day, period, subjectCode, teacherId, startTime, endTime, room = "" } = req.body || {};
    const normalizedCode = String(subjectCode || "").trim();
    const subject = await SectionSubject.findOne({
      ...academicScope,
      $or: [{ code: normalizedCode.toUpperCase() }, { name: normalizedCode }],
      active: true,
    }).lean();
    const assignment = mongoose.isValidObjectId(teacherId)
      ? await TeacherAssignment.findOne({ ...academicScope, teacherId }).lean()
      : null;
    const assignedSubjectName = subject?.name || (assignment?.subjects || []).find(name => name.toLowerCase() === normalizedCode.toLowerCase());
    if (!days.has(day) || !Number.isInteger(Number(period)) || Number(period) < 1 || Number(period) > 6 || !assignedSubjectName ||
        !mongoose.isValidObjectId(teacherId) || !validTime(startTime) || !validTime(endTime) || startTime >= endTime || String(room).length > 40) {
      return res.status(400).json({ message: "Enter a valid timetable period, subject, teacher, and time range." });
    }
    if (await overlapsLunch(scope.schoolId, startTime, endTime)) return res.status(409).json({ message: "This period overlaps the school's daily lunch break." });
    if (!assignment || !(assignment.subjects || []).some(name => name.toLowerCase() === assignedSubjectName.toLowerCase())) {
      return res.status(400).json({ message: "Assign this subject to the teacher before scheduling the timetable period." });
    }
    if (!await User.exists({ _id: teacherId, schoolId: scope.schoolId, role: "teacher", accountStatus: { $ne: "inactive" } })) {
      return res.status(400).json({ message: "Activate this teacher account before scheduling the period." });
    }
    const current = await TimetableEntry.findOne({ ...academicScope, _id: req.params.id }).lean();
    if (!current) return res.status(404).json({ message: "Timetable entry not found." });
    const teacherConflict = await TimetableEntry.exists({
      schoolId: scope.schoolId,
      academicYear: academicScope.academicYear,
      teacherId,
      day,
      startTime: { $lt: endTime },
      endTime: { $gt: startTime },
      _id: { $ne: current._id },
    });
    if (teacherConflict) return res.status(409).json({ message: "This teacher already has a class during that time." });
    const entry = await TimetableEntry.findOneAndUpdate(
      { ...academicScope, _id: req.params.id },
      { $set: { day, period: Number(period), subjectCode: subject?.code || assignedSubjectName, teacherId, startTime, endTime, room: String(room).trim() } },
      { returnDocument: 'after', runValidators: true },
    ).lean();
    await recordAuditEvent({ schoolId: scope.schoolId, course: scope.course, section: scope.section, targetId: entry._id, actorId: req.user.sub, actorRole: "admin", action: "timetable.update", details: `Timetable entry updated for ${scope.course} Section ${scope.section}.` });
    return res.json({ entry });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "This section already has a lesson in that period." });
    console.error("Timetable update failed:", error.message);
    return res.status(500).json({ message: "Could not update the timetable entry." });
  }
});

router.delete("/timetable/:id", async (req, res) => {
  try {
    const scope = context(req);
    if (!scope || !mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Choose a valid timetable entry." });
    const academicScope = await withAcademicYear(scope);
    const item = await TimetableEntry.findOne({ ...academicScope, _id: req.params.id });
    if (!item) return res.status(404).json({ message: "Timetable entry not found." });
    const recoveryItem = await RecoveryItem.create({ schoolId: req.user.schoolId, source: "timetable-entry", key: "timetable", recordId: String(item._id), value: item.toObject(), deletedBy: req.user.sub });
    const removed = await TimetableEntry.findOneAndDelete({ ...academicScope, _id: req.params.id });
    if (!removed) {
      await RecoveryItem.deleteOne({ _id: recoveryItem._id });
      return res.status(404).json({ message: "Timetable entry not found." });
    }
    await recordAuditEvent({ schoolId: scope.schoolId, course: scope.course, section: scope.section, targetId: item._id, actorId: req.user.sub, actorRole: "admin", action: "timetable.delete", details: `Timetable entry removed from ${scope.course} Section ${scope.section}.` });
    return res.json({ message: "Timetable entry removed." });
  } catch (error) { console.error("Timetable delete failed:", error.message); return res.status(500).json({ message: "Could not remove the timetable entry." }); }
});

router.post("/examinations", async (req, res) => {
  try {
    const scope = context(req);
    const title = String(req.body?.title || "").trim();
    const date = new Date(req.body?.examDate);
    const subjects = Array.isArray(req.body?.subjects) ? req.body.subjects : [];
    if (!scope || !title || title.length > 120 || Number.isNaN(date.getTime()) || date.getTime() < Date.now() - 365 * 86400000 || !subjects.length || subjects.length > 30) return res.status(400).json({ message: "Enter a valid examination title, date, and subject list." });
    const academicScope = await withAcademicYear(scope);
    const normalized = [];
    for (const entry of subjects) {
      const subject = await SectionSubject.findOne({ ...academicScope, code: String(entry?.code || "").trim().toUpperCase(), active: true }).lean();
      const maxMarks = Number(entry?.maxMarks); const passingMarks = Number(entry?.passingMarks);
      if (!subject || !Number.isFinite(maxMarks) || maxMarks < 1 || maxMarks > 1000 || !Number.isFinite(passingMarks) || passingMarks < 0 || passingMarks > maxMarks) return res.status(400).json({ message: "Use active section subjects and valid maximum/passing marks." });
      if (normalized.some(item => item.code === subject.code)) return res.status(400).json({ message: "Each exam subject must be unique." });
      normalized.push({ code: subject.code, name: subject.name, maxMarks, passingMarks });
    }
    const examination = await Examination.create({ ...academicScope, title, examDate: date, subjects: normalized });
    await recordAuditEvent({ schoolId: scope.schoolId, course: scope.course, section: scope.section, targetId: examination._id, actorId: req.user.sub, actorRole: "admin", action: "exam.create", details: `Examination created for ${scope.course} Section ${scope.section}.` });
    return res.status(201).json({ examination });
  } catch (error) { console.error("Examination create failed:", error.message); return res.status(500).json({ message: "Could not create the examination." }); }
});

router.get("/examinations/:id/results", async (req, res) => {
  try {
    const scope = context(req);
    if (!scope || !mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Choose a valid examination." });
    const academicScope = await withAcademicYear(scope);
    if (!await Examination.exists({ ...academicScope, _id: req.params.id })) return res.status(404).json({ message: "Examination not found in this section." });
    const results = await ExaminationResult.find({ ...academicScope, examId: req.params.id }).select("studentId scores").lean();
    return res.json({ results });
  } catch (error) { console.error("Examination results fetch failed:", error.message); return res.status(500).json({ message: "Could not load examination results." }); }
});

router.put("/examinations/:id/results", async (req, res) => {
  try {
    const scope = context(req);
    if (!scope || !mongoose.isValidObjectId(req.params.id) || !Array.isArray(req.body?.results)) return res.status(400).json({ message: "Choose an examination and provide result rows." });
    const academicScope = await withAcademicYear(scope);
    const exam = await Examination.findOne({ ...academicScope, _id: req.params.id });
    if (!exam) return res.status(404).json({ message: "Examination not found in this section." });
    if (exam.published) return res.status(409).json({ message: "Published results are locked. Unpublish the exam before editing marks." });
    const students = await Student.find({ ...scope, status: { $ne: "leaved" } }).select("studentId").lean();
    const validIds = new Set(students.map(item => item.studentId));
    const results = [];
    for (const row of req.body.results) {
      const studentId = String(row?.studentId || "");
      if (!validIds.has(studentId) || results.some(item => item.studentId === studentId) || !Array.isArray(row.scores)) return res.status(400).json({ message: "A result row contains an invalid or duplicate student." });
      const scores = [];
      for (const score of row.scores) {
        const subject = exam.subjects.find(item => item.code === String(score?.code || "").toUpperCase());
        if (score?.marks === "" || score?.marks === null || score?.marks === undefined) return res.status(400).json({ message: "Enter a mark for every exam subject and student." });
        const marks = Number(score.marks);
        if (!subject || !Number.isFinite(marks) || marks < 0 || marks > subject.maxMarks || scores.some(item => item.code === subject.code)) return res.status(400).json({ message: "A result contains invalid or duplicate marks." });
        scores.push({ code: subject.code, marks });
      }
      if (scores.length !== exam.subjects.length) return res.status(400).json({ message: "Enter marks for every examination subject and student." });
      results.push({ studentId, scores });
    }
    if (!students.length || results.length !== students.length) return res.status(400).json({ message: "Submit results for every active student in this section." });
    const priorRows = await ExaminationResult.find({ ...academicScope, examId: exam._id, studentId: { $in: results.map(row => row.studentId) } }).select("studentId scores").lean();
    const priorByStudent = new Map(priorRows.map(row => [row.studentId, row.scores]));
    const operations = results.map(row => {
      const update = { $set: { scores: row.scores, updatedBy: req.user.sub } };
      if (priorByStudent.has(row.studentId)) update.$push = { history: { $each: [{ changedBy: req.user.sub, changedAt: new Date(), scores: priorByStudent.get(row.studentId) }], $slice: -20 } };
      return { updateOne: { filter: { ...academicScope, examId: exam._id, studentId: row.studentId }, update, upsert: true } };
    });
    for (let index = 0; index < operations.length; index += 500) await ExaminationResult.bulkWrite(operations.slice(index, index + 500), { ordered: false });
    await recordAuditEvent({ schoolId: scope.schoolId, course: scope.course, section: scope.section, targetId: exam._id, actorId: req.user.sub, actorRole: "admin", action: "exam.results-save", details: `Examination marks saved for ${scope.course} Section ${scope.section}.` });
    return res.json({ examination: exam });
  } catch (error) { console.error("Examination results save failed:", error.message); return res.status(500).json({ message: "Could not save examination results." }); }
});

router.patch("/examinations/:id/publish", async (req, res) => {
  try {
    const scope = context(req);
    if (!scope || !mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Choose a valid examination." });
    const academicScope = await withAcademicYear(scope);
    if (typeof req.body?.published !== "boolean") return res.status(400).json({ message: "Published status must be true or false." });
    const published = req.body.published;
    const exam = await Examination.findOne({ ...academicScope, _id: req.params.id });
    if (!exam) return res.status(404).json({ message: "Examination not found in this section." });
    if (published) {
      const [activeStudents, resultRows] = await Promise.all([
        Student.find({ ...scope, status: { $ne: "leaved" } }).select("studentId").lean(),
        ExaminationResult.find({ ...academicScope, examId: exam._id }).select("studentId").lean(),
      ]);
      const savedIds = new Set(resultRows.map(item => item.studentId));
      if (!activeStudents.length || activeStudents.some(item => !savedIds.has(item.studentId))) return res.status(409).json({ message: "Save marks for every active student before publishing results." });
    }
    exam.published = published;
    await exam.save();
    await recordAuditEvent({ schoolId: scope.schoolId, course: scope.course, section: scope.section, targetId: exam._id, actorId: req.user.sub, actorRole: "admin", action: published ? "exam.publish" : "exam.unpublish", details: `${published ? "Published" : "Unpublished"} results for ${scope.course} Section ${scope.section}.` });
    return res.json({ examination: exam });
  } catch (error) { console.error("Examination publish failed:", error.message); return res.status(500).json({ message: "Could not update examination publication." }); }
});

router.post("/work", async (req, res) => {
  try {
    const scope = context(req);
    const { type, title, details = "", subject = "", dueDate = "", documentName = "", documentType = "", documentData = "" } = req.body || {};
    if (!scope || !["assignment", "announcement", "document"].includes(type) || typeof title !== "string" || !title.trim() || title.length > 140 || typeof details !== "string" || details.length > 3000 || typeof subject !== "string" || subject.length > 100) return res.status(400).json({ message: "Enter a valid title, section, and description." });
    if (subject && !await SectionSubject.exists({ ...(await withAcademicYear(scope)), name: subject.trim(), active: true })) return res.status(400).json({ message: "Choose an active subject in this section." });
    const parsedDueDate = dueDate ? new Date(dueDate) : null;
    if (dueDate && Number.isNaN(parsedDueDate.getTime())) return res.status(400).json({ message: "Enter a valid due date." });
    if (type === "assignment" && !parsedDueDate) return res.status(400).json({ message: "Choose an assignment deadline." });
    if (type === "document") {
      const match = typeof documentData === "string" ? /^data:(application\/pdf|image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(documentData) : null;
      if (typeof documentName !== "string" || !documentName.trim() || documentName.length > 160 || !["application/pdf", "image/png", "image/jpeg", "image/webp"].includes(documentType) || !match || match[1] !== documentType || Buffer.from(match[2], "base64").length > 1_048_576) return res.status(400).json({ message: "Attach a PDF or image no larger than 1 MB." });
    }
    const item = await TeacherWork.create({ schoolId: scope.schoolId, createdBy: req.user.sub, course: scope.course, section: scope.section, type, title: title.trim(), details: details.trim(), subject: subject.trim(), dueDate: parsedDueDate, documentName: type === "document" ? documentName.trim().replace(/[\\/]/g, "_") : "", documentType: type === "document" ? documentType : "", documentData: type === "document" ? encryptText(documentData) : "" });
    const safeItem = item.toObject(); delete safeItem.documentData;
    await recordAuditEvent({ schoolId: scope.schoolId, course: scope.course, section: scope.section, targetId: item._id, actorId: req.user.sub, actorRole: "admin", action: `section.${type}.create`, details: `A ${type} item was published for ${scope.course} Section ${scope.section}.` });
    return res.status(201).json({ message: `${type === "announcement" ? "Announcement" : type === "document" ? "Document" : "Assignment"} published.`, item: safeItem });
  } catch (error) { console.error("Section work creation failed:", error.message); return res.status(500).json({ message: "Could not publish this section item." }); }
});

router.get("/items/:id/document", async (req, res) => {
  try {
    const scope = context(req);
    if (!scope || !mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Choose a valid section document." });
    const document = await TeacherWork.findOne({ ...scope, _id: req.params.id, type: "document" }).select("+documentData").lean();
    if (!document?.documentData) return res.status(404).json({ message: "Document not found in this section." });
    const bytes = Buffer.from(decryptText(document.documentData).split(",", 2)[1], "base64");
    res.set({ "Content-Type": document.documentType, "Content-Disposition": `inline; filename="${document.documentName.replace(/["\r\n]/g, "_")}"`, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" });
    return res.send(bytes);
  } catch (error) { console.error("Section document view failed:", error.message); return res.status(500).json({ message: "Could not open this document." }); }
});

router.patch("/assignments/:workId/submissions/:submissionId", async (req, res) => {
  try {
    const scope = context(req);
    const feedback = typeof req.body?.feedback === "string" ? req.body.feedback.trim() : "";
    const scoreSupplied = req.body?.score !== undefined && req.body?.score !== "";
    const maxSupplied = req.body?.maxScore !== undefined && req.body?.maxScore !== "";
    if (!scope || !mongoose.isValidObjectId(req.params.workId) || !mongoose.isValidObjectId(req.params.submissionId) || feedback.length > 2000 || scoreSupplied !== maxSupplied) return res.status(400).json({ message: "Enter valid feedback and provide both score and maximum marks, or neither." });
    const work = await TeacherWork.findOne({ ...scope, _id: req.params.workId, type: "assignment" }).select("_id").lean();
    if (!work) return res.status(404).json({ message: "Assignment not found in this section." });
    const updates = { feedback, status: "reviewed", reviewedBy: req.user.sub };
    if (scoreSupplied) {
      const score = Number(req.body.score); const maxScore = Number(req.body.maxScore);
      if (!Number.isFinite(score) || !Number.isFinite(maxScore) || maxScore <= 0 || score < 0 || score > maxScore) return res.status(400).json({ message: "Enter a score between zero and the maximum marks." });
      updates.score = score; updates.maxScore = maxScore;
    }
    const submission = await StudentSubmission.findOneAndUpdate({ _id: req.params.submissionId, schoolId: scope.schoolId, workId: work._id }, { $set: updates }, { returnDocument: 'after', runValidators: true }).lean();
    if (!submission) return res.status(404).json({ message: "Submission not found for this assignment." });
    await recordAuditEvent({ schoolId: scope.schoolId, course: scope.course, section: scope.section, targetId: submission._id, actorId: req.user.sub, actorRole: "admin", action: "assignment.review", details: "An assignment submission was reviewed." });
    return res.json({ message: "Submission reviewed.", submission });
  } catch (error) { console.error("Assignment review failed:", error.message); return res.status(500).json({ message: "Could not review this submission." }); }
});

router.get("/reports", async (req, res) => {
  try {
    const scope = context(req);
    if (!scope) return res.status(400).json({ message: "Choose a valid class and section." });
    const daysBack = [7, 30, 90].includes(Number(req.query.days)) ? Number(req.query.days) : 30;
    const from = new Date(Date.now() - daysBack * 86400000);
    const academicScope = await withAcademicYear(scope);
    const [students, sessions, assignments, exams] = await Promise.all([
      Student.find({ ...scope, status: { $ne: "leaved" } }).sort({ name: 1 }).select("studentId name email gender course section").lean(),
      AttendanceSession.find({ ...scope, date: { $gte: from } }).sort({ date: -1 }).lean(),
      TeacherWork.find({ ...scope, type: "assignment" }).select("_id title dueDate subject").lean(),
      Examination.find({ ...academicScope, published: true }).select("_id title subjects examDate").lean(),
    ]);
    const [submissions, results] = await Promise.all([
      assignments.length ? StudentSubmission.find({ schoolId: scope.schoolId, workId: { $in: assignments.map(item => item._id) } }).select("studentId workId status score maxScore").lean() : [],
      exams.length && students.length ? ExaminationResult.find({ ...academicScope, studentId: { $in: students.map(item => item.studentId) }, examId: { $in: exams.map(item => item._id) } }).select("studentId examId scores").lean() : [],
    ]);
    const attendanceByStudent = new Map(students.map(student => [student.studentId, { present: 0, absent: 0, late: 0, unmarked: 0, marked: 0 }]));
    for (const session of sessions) {
      const statusByStudent = new Map((session.entries || []).map(entry => [entry.studentId, entry.status]));
      for (const student of students) {
        const record = attendanceByStudent.get(student.studentId);
        const status = statusByStudent.get(student.studentId);
        if (status === "Present") { record.present += 1; record.marked += 1; }
        else if (status === "Absent") { record.absent += 1; record.marked += 1; }
        else if (status === "Late") { record.late += 1; record.marked += 1; }
        else record.unmarked += 1;
      }
    }
    const resultsByStudent = new Map(students.map(student => [student.studentId, []]));
    const examById = new Map(exams.map(exam => [String(exam._id), exam]));
    for (const result of results) { const exam = examById.get(String(result.examId)); if (!exam) continue; const total = result.scores.reduce((sum, item) => sum + item.marks, 0); const maximum = exam.subjects.reduce((sum, item) => sum + item.maxMarks, 0); resultsByStudent.get(result.studentId)?.push({ title: exam.title, score: total, maxScore: maximum, percentage: maximum ? Math.round(total / maximum * 100) : 0 }); }
    const submissionsByStudent = new Map(students.map(student => [student.studentId, 0]));
    for (const submission of submissions) if (submissionsByStudent.has(submission.studentId)) submissionsByStudent.set(submission.studentId, submissionsByStudent.get(submission.studentId) + 1);
    const roster = students.map(student => { const attendance = attendanceByStudent.get(student.studentId); const scores = resultsByStudent.get(student.studentId) || []; const average = scores.length ? Math.round(scores.reduce((sum, item) => sum + item.percentage, 0) / scores.length) : null; const submitted = submissionsByStudent.get(student.studentId) || 0; return { ...student, attendance, attendanceRate: attendance.marked ? Math.round(attendance.present / attendance.marked * 100) : null, assignmentCompletion: assignments.length ? Math.round(submitted / assignments.length * 100) : null, examResults: scores, examAverage: average }; });
    const markedCount = [...attendanceByStudent.values()].reduce((sum, item) => sum + item.marked, 0);
    const presentCount = [...attendanceByStudent.values()].reduce((sum, item) => sum + item.present, 0);
    const submissionsByWork = new Map(assignments.map(item => [String(item._id), submissions.filter(submission => String(submission.workId) === String(item._id)).length]));
    return res.json({ generatedAt: new Date().toISOString(), course: scope.course, section: scope.section, days: daysBack, summary: { students: students.length, attendanceRate: markedCount ? Math.round(presentCount / markedCount * 100) : null, assignments: assignments.length, submissions: submissions.length, expectedSubmissions: assignments.length * students.length, publishedExaminations: exams.length, examAverage: roster.filter(item => item.examAverage !== null).length ? Math.round(roster.filter(item => item.examAverage !== null).reduce((sum, item) => sum + item.examAverage, 0) / roster.filter(item => item.examAverage !== null).length) : null }, assignments: assignments.map(item => ({ ...item, submissionCount: submissionsByWork.get(String(item._id)) || 0, expected: students.length })), students: roster });
  } catch (error) { console.error("Section report generation failed:", error.message); return res.status(500).json({ message: "Could not generate section reports." }); }
});

router.get("/activity", async (req, res) => {
  try {
    const scope = context(req);
    if (!scope) return res.status(400).json({ message: "Choose a valid class and section." });
    const limit = Math.max(1, Math.min(100, Number.parseInt(req.query.limit, 10) || 50));
    const events = await AuditEvent.find({ schoolId: scope.schoolId, course: scope.course, section: scope.section }).sort({ createdAt: -1, _id: -1 }).limit(limit).select("actorRole action outcome details createdAt targetId").lean();
    return res.json({ events });
  } catch (error) { console.error("Section activity fetch failed:", error.message); return res.status(500).json({ message: "Could not load section activity." }); }
});

module.exports = router;
