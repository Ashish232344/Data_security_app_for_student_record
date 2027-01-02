const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");
const Student = require("../models/Student");
const TeacherAssignment = require("../models/TeacherAssignment");
const TeacherWork = require("../models/TeacherWork");
const AttendanceSession = require("../models/AttendanceSession");
const StudentSubmission = require("../models/StudentSubmission");
const CorrectionRequest = require("../models/CorrectionRequest");
const SupportTicket = require("../models/SupportTicket");
const SectionSubject = require("../models/SectionSubject");
const TimetableEntry = require("../models/TimetableEntry");
const Examination = require("../models/Examination");
const ExaminationResult = require("../models/ExaminationResult");
const CampusSettings = require("../models/CampusSettings");
const CampusData = require("../models/CampusData");
const AuditEvent = require("../models/AuditEvent");
const LeaveApplication = require("../models/LeaveApplication");
const TeacherLeaveApplication = require("../models/TeacherLeaveApplication");
const { authenticateToken, allowRoles } = require("../middleware/authMiddleware");
const recordAuditEvent = require("../services/auditLog");
const { encryptText, decryptText } = require("../services/cryptoBox");
const { mergeAttendanceEntries, parseAttendanceDate, summarizeAttendance } = require("../services/attendanceSessions");
const { academicYearForSchool } = require("../services/academicYear");

const router = express.Router();
router.use(authenticateToken);
const courses = new Set(["Nursery", "LKG", "UKG", ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`)]);
const legacyNotificationKeys = ["attendanceRecords", "school_assignments", "school_class_notices", "school_timetable", "school_marks", "school_subjects"];

function legacyUpdateMatchesScope(record, scopes) {
  const classIds = scopes.map(scope => ({
    classId: /^Class (\d+)$/.exec(scope.course || "")?.[1] || scope.course,
    section: String(scope.section || "").toUpperCase(),
  }));
  if (Array.isArray(record.value)) {
    return record.value.some(item => classIds.some(scope =>
      String(item.className ?? item.classId ?? "") === scope.classId
      && (!item.section || String(item.section).toUpperCase() === scope.section)));
  }
  if (!record.value || typeof record.value !== "object") return false;
  return Object.keys(record.value).some(key => classIds.some(scope => {
    if (key === scope.classId || key.startsWith(`${scope.classId}_`)) return true;
    if (!key.startsWith(`${scope.classId}::`)) return false;
    const section = key.split("::")[1];
    return !section || section.toUpperCase() === scope.section;
  }));
}

function legacyUpdateTitle(key) {
  return ({
    attendanceRecords: "Attendance updated",
    school_assignments: "Assignments updated",
    school_class_notices: "Class announcements updated",
    school_timetable: "Timetable updated",
    school_marks: "Results updated",
    school_subjects: "Subjects updated",
  })[key] || "Class records updated";
}

async function assignmentForTeacher(req, assignmentId) {
  if (!mongoose.isValidObjectId(assignmentId)) return null;
  const academicYear = await academicYearForSchool(req.user.schoolId);
  return TeacherAssignment.findOne({ _id: assignmentId, schoolId: req.user.schoolId, teacherId: req.user.sub, academicYear }).lean();
}

function subjectScopeForTeacherAssignment(assignment) {
  return assignment.isClassTeacher
    ? { course: assignment.course, section: assignment.section }
    : { course: assignment.course, section: assignment.section, $or: [{ subject: { $in: assignment.subjects || [] } }, { subject: "" }] };
}

async function ownStudent(req) {
  const account = await User.findOne({ _id: req.user.sub, schoolId: req.user.schoolId, role: "student" }).select("studentId").lean();
  if (!account?.studentId) return null;
  return Student.findOne({ schoolId: req.user.schoolId, studentId: account.studentId, status: { $ne: "leaved" } }).lean();
}

router.get("/teacher/assignments", allowRoles("teacher"), async (req, res) => {
  try {
    const academicYear = await academicYearForSchool(req.user.schoolId);
    const assignments = await TeacherAssignment.find({ schoolId: req.user.schoolId, teacherId: req.user.sub, academicYear }).sort({ course: 1, section: 1 }).lean();
    const dayNames = new Set(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]);
    const today = new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "Asia/Kolkata" }).format(new Date());
    const day = dayNames.has(String(req.query.day || "")) ? String(req.query.day) : today;
    const dateParts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
    const dateText = `${dateParts.find(part => part.type === "year").value}-${dateParts.find(part => part.type === "month").value}-${dateParts.find(part => part.type === "day").value}`;
    const [students, work, attendance, timetable, weeklyTimetable, campusSettings] = await Promise.all([
      assignments.length ? Student.find({ schoolId: req.user.schoolId, status: { $ne: "leaved" }, $or: assignments.map(item => ({ course: item.course, section: item.section })) }).select("studentId course section").lean() : [],
      assignments.length ? TeacherWork.find({ schoolId: req.user.schoolId, $or: assignments.map(subjectScopeForTeacherAssignment) }).select("_id course section type title createdAt").sort({ createdAt: -1 }).limit(200).lean() : [],
      assignments.length ? AttendanceSession.find({ schoolId: req.user.schoolId, date: parseAttendanceDate(dateText), $or: assignments.map(item => ({ course: item.course, section: item.section })) }).select("course section entries.studentId").lean() : [],
      assignments.length ? TimetableEntry.find({ schoolId: req.user.schoolId, teacherId: req.user.sub, academicYear, day, $or: assignments.map(item => ({ course: item.course, section: item.section })) }).sort({ period: 1 }).lean() : [],
      assignments.length ? TimetableEntry.find({ schoolId: req.user.schoolId, teacherId: req.user.sub, academicYear, $or: assignments.map(item => ({ course: item.course, section: item.section })) }).sort({ day: 1, period: 1 }).lean() : [],
      CampusSettings.findOne({ schoolId: req.user.schoolId, key: "default" }).select("lunchStart lunchEnd").lean(),
    ]);
    const weekdayOrder = new Map(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((value, index) => [value, index]));
    weeklyTimetable.sort((a, b) => (weekdayOrder.get(a.day) ?? 7) - (weekdayOrder.get(b.day) ?? 7) || a.period - b.period);
    const attendanceBySection = new Map(attendance.map(item => [`${item.course}|${item.section}`, new Set((item.entries || []).map(entry => entry.studentId)).size]));
    const timetableBySection = new Map();
    for (const slot of timetable) {
      const key = `${slot.course}|${slot.section}`;
      if (!timetableBySection.has(key)) timetableBySection.set(key, []);
      timetableBySection.get(key).push(slot);
    }
    const assignmentWork = work.filter(item => item.type === "assignment");
    const submissions = assignmentWork.length ? await StudentSubmission.find({ schoolId: req.user.schoolId, workId: { $in: assignmentWork.map(item => item._id) }, status: "submitted" }).select("_id").lean() : [];
    const announcements = work.filter(item => item.type === "announcement").slice(0, 5);
    const enriched = assignments.map(item => {
      const studentCount = students.filter(student => student.course === item.course && student.section === item.section).length;
      const markedCount = attendanceBySection.get(`${item.course}|${item.section}`) || 0;
      return { ...item, studentCount, todayTimetable: timetableBySection.get(`${item.course}|${item.section}`) || [], attendanceDue: studentCount > 0 && markedCount < studentCount };
    });
    return res.json({ assignments: enriched, dashboard: { day, totalAssignedStudents: students.length, pendingSubmissions: submissions.length, attendanceTasks: enriched.filter(item => item.attendanceDue).length, timetable, weeklyTimetable, lunch: campusSettings?.lunchStart && campusSettings?.lunchEnd ? { start: campusSettings.lunchStart, end: campusSettings.lunchEnd } : null, announcements } });
  } catch (error) {
    console.error("Teacher portal assignments failed:", error.message);
    return res.status(500).json({ message: "Could not load your teaching assignments." });
  }
});

router.get("/teacher/assignments/:id", allowRoles("teacher"), async (req, res) => {
  try {
    const assignment = await assignmentForTeacher(req, req.params.id);
    if (!assignment) return res.status(404).json({ message: "This class is not assigned to your account." });
    const [students, attendance, work, leaveApplications] = await Promise.all([
      Student.find({ schoolId: req.user.schoolId, course: assignment.course, section: assignment.section, status: { $ne: "leaved" } }).sort({ name: 1 }).select("studentId name email section course").lean(),
      AttendanceSession.find({ schoolId: req.user.schoolId, course: assignment.course, section: assignment.section }).sort({ date: -1 }).limit(20).lean(),
      TeacherWork.find({ schoolId: req.user.schoolId, ...subjectScopeForTeacherAssignment(assignment) }).select("-documentData").sort({ createdAt: -1 }).limit(100).lean(),
      LeaveApplication.find({ schoolId: req.user.schoolId, status: "Pending" }).select("student section usn studentName reason fromDate toDate status createdAt").sort({ createdAt: -1 }).lean(),
    ]);
    const studentIds = new Set(students.map(item => String(item._id)));
    const leaves = leaveApplications.filter(item => studentIds.has(String(item.student)));
    const submissions = await StudentSubmission.find({ schoolId: req.user.schoolId, workId: { $in: work.filter(item => item.type === "assignment").map(item => item._id) } }).select("workId studentId status answer attachmentName attachmentType createdAt feedback").lean();
    return res.json({ assignment, students, attendance, work, leaveApplications: leaves, submissions });
  } catch (error) {
    console.error("Teacher class workspace failed:", error.message);
    return res.status(500).json({ message: "Could not load this class workspace." });
  }
});

router.post("/teacher/attendance", allowRoles("teacher"), async (req, res) => {
  try {
    const { assignmentId, date, entries } = req.body || {};
    const assignment = await assignmentForTeacher(req, assignmentId);
    if (!assignment) return res.status(403).json({ message: "This class is not assigned to your account." });
    const attendanceDate = parseAttendanceDate(date);
    if (!attendanceDate || !Array.isArray(entries) || entries.length > 40) {
      return res.status(400).json({ message: "Choose a valid class date and student attendance list." });
    }
    const roster = await Student.find({ schoolId: req.user.schoolId, course: assignment.course, section: assignment.section, status: { $ne: "leaved" } }).select("studentId name").lean();
    const rosterById = new Map(roster.map(item => [item.studentId, item]));
    if (!entries.length || entries.some(item => !item || typeof item !== "object" || !rosterById.has(String(item.studentId)) || !["Present", "Absent", "Late"].includes(item.status)) || new Set(entries.map(item => String(item?.studentId))).size !== entries.length) {
      return res.status(400).json({ message: "Attendance updates must contain unique students from your assigned section." });
    }
    const normalized = entries.map(item => ({ studentId: String(item.studentId), studentName: rosterById.get(String(item.studentId)).name, status: item.status }));
    const scope = { schoolId: req.user.schoolId, course: assignment.course, section: assignment.section };
    const session = await mergeAttendanceEntries({ scope, date: attendanceDate, entries: normalized, actorId: req.user.sub });
    await recordAuditEvent({ schoolId: req.user.schoolId, course: assignment.course, section: assignment.section, actorId: req.user.sub, actorRole: "teacher", action: "attendance.save", details: "A teacher recorded attendance for an assigned section." });
    return res.json({ message: "Attendance saved.", session, stats: summarizeAttendance(roster, session) });
  } catch (error) {
    console.error("Teacher attendance save failed:", error.message);
    return res.status(500).json({ message: "Could not save attendance." });
  }
});

router.get("/teacher/submissions/:id/attachment", allowRoles("teacher"), async (req, res) => {
  try {
    const assignment = await assignmentForTeacher(req, req.query.assignmentId);
    if (!assignment) return res.status(403).json({ message: "This class is not assigned to your account." });
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Choose a valid student submission." });
    const submission = await StudentSubmission.findOne({ _id: req.params.id, schoolId: req.user.schoolId }).select("+attachmentData").lean();
    if (!submission?.attachmentData) return res.status(404).json({ message: "No attachment was found for this submission." });
    const work = await TeacherWork.findOne({ _id: submission.workId, schoolId: req.user.schoolId, course: assignment.course, section: assignment.section, type: "assignment" }).select("subject").lean();
    if (!work || (work.subject && !assignment.isClassTeacher && !assignment.subjects.some(subject => subject.toLowerCase() === work.subject.toLowerCase()))) {
      return res.status(403).json({ message: "You are not assigned to this submission." });
    }
    const student = await Student.exists({ _id: submission.student, schoolId: req.user.schoolId, studentId: submission.studentId, course: assignment.course, section: assignment.section });
    if (!student) return res.status(403).json({ message: "This submission is not from your assigned section." });
    const dataUrl = decryptText(submission.attachmentData);
    const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
    if (!match || match[1] !== submission.attachmentType) return res.status(500).json({ message: "The stored assignment attachment is invalid." });
    const safeName = String(submission.attachmentName || "assignment-image").replace(/[^a-zA-Z0-9._-]/g, "_");
    res.set({
      "Content-Type": match[1],
      "Content-Disposition": `inline; filename="${safeName}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    });
    return res.send(Buffer.from(match[2], "base64"));
  } catch (error) {
    console.error("Student assignment attachment fetch failed:", error.message);
    return res.status(500).json({ message: "Could not load the assignment attachment." });
  }
});

router.post("/teacher/work", allowRoles("teacher"), async (req, res) => {
  try {
    const { assignmentId, type, title, details = "", subject = "", dueDate = "", studentId = "", score = null, maxScore = null, day = "", startTime = "", endTime = "", room = "", documentName = "", documentType = "", documentData = "" } = req.body || {};
    const assignment = await assignmentForTeacher(req, assignmentId);
    if (!assignment) return res.status(403).json({ message: "This class is not assigned to your account." });
    if (!["assignment", "announcement", "timetable", "result", "document"].includes(type) || typeof title !== "string" || !title.trim() || title.length > 140 || typeof details !== "string" || details.length > 3000 || typeof subject !== "string" || subject.length > 100) return res.status(400).json({ message: "Enter a valid class item and description." });
    const subjectAssigned = assignment.subjects.some(item => item.toLowerCase() === String(subject).trim().toLowerCase());
    if ((type === "result" && !subject.trim()) || (subject && !subjectAssigned) || (!subject.trim() && !assignment.isClassTeacher && ["assignment", "announcement", "document"].includes(type))) return res.status(403).json({ message: "Choose a subject assigned to you for this section. Only class teachers can publish general section items." });
    if (type === "result") {
      const student = await Student.findOne({ schoolId: req.user.schoolId, studentId, course: assignment.course, section: assignment.section, status: { $ne: "leaved" } }).select("_id").lean();
      const maximum = Number(maxScore); const mark = Number(score);
      if (!student || !Number.isFinite(maximum) || maximum <= 0 || !Number.isFinite(mark) || mark < 0 || mark > maximum) return res.status(400).json({ message: "Choose an assigned student and a valid score within the maximum marks." });
      const result = await TeacherWork.create({ schoolId: req.user.schoolId, createdBy: req.user.sub, course: assignment.course, section: assignment.section, type, title: title.trim(), details: details.trim(), subject: String(subject).trim(), studentId, score: mark, maxScore: maximum });
      await recordAuditEvent({ schoolId: req.user.schoolId, course: assignment.course, section: assignment.section, targetId: result._id, actorId: req.user.sub, actorRole: "teacher", action: "marks.publish", details: "A teacher published a result for an assigned student." });
      return res.status(201).json({ message: "Result saved for the student.", item: result });
    }
    if (type === "document") {
      const match = typeof documentData === "string" ? /^data:(application\/pdf|image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(documentData) : null;
      if (typeof documentName !== "string" || !documentName.trim() || documentName.length > 160 || !["application/pdf", "image/png", "image/jpeg", "image/webp"].includes(documentType) || !match || match[1] !== documentType || Buffer.from(match[2], "base64").length > 1_048_576) return res.status(400).json({ message: "Attach a PDF or image file up to 1 MB." });
    }
    const parsedDueDate = dueDate ? new Date(dueDate) : null;
    if (dueDate && Number.isNaN(parsedDueDate.getTime())) return res.status(400).json({ message: "Enter a valid due date." });
    const item = await TeacherWork.create({ schoolId: req.user.schoolId, createdBy: req.user.sub, course: assignment.course, section: assignment.section, type, title: title.trim(), details: details.trim(), subject: String(subject).trim(), dueDate: parsedDueDate, day: String(day).trim(), startTime: String(startTime).trim(), endTime: String(endTime).trim(), room: String(room).trim(), documentName: type === "document" ? documentName.trim().replace(/[\\/]/g, "_") : "", documentType: type === "document" ? documentType : "", documentData: type === "document" ? encryptText(documentData) : "" });
    await recordAuditEvent({ schoolId: req.user.schoolId, course: assignment.course, section: assignment.section, targetId: item._id, actorId: req.user.sub, actorRole: "teacher", action: `teacher.${type}`, details: `A teacher published ${type} content for an assigned section.` });
    return res.status(201).json({ message: "Class update published.", item });
  } catch (error) {
    console.error("Teacher class content save failed:", error.message);
    return res.status(500).json({ message: "Could not save this class item." });
  }
});

router.patch("/teacher/submissions/:id", allowRoles("teacher"), async (req, res) => {
  try {
    const assignment = await assignmentForTeacher(req, req.body?.assignmentId);
    if (!assignment) return res.status(403).json({ message: "This class is not assigned to your account." });
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Choose a valid student submission." });
    const feedback = typeof req.body?.feedback === "string" ? req.body.feedback.trim() : "";
    const hasScore = req.body?.score !== undefined && req.body.score !== "";
    const score = hasScore ? Number(req.body.score) : null;
    if (feedback.length > 2000 || (hasScore && (!Number.isFinite(score) || score < 0 || score > 1000))) return res.status(400).json({ message: "Enter feedback up to 2,000 characters and an optional score from 0 to 1,000." });
    const submission = await StudentSubmission.findOne({ _id: req.params.id, schoolId: req.user.schoolId }).lean();
    if (!submission) return res.status(404).json({ message: "Student submission not found." });
    const work = await TeacherWork.findOne({ _id: submission.workId, schoolId: req.user.schoolId, course: assignment.course, section: assignment.section, type: "assignment" }).select("subject").lean();
    if (!work || (work.subject && !assignment.isClassTeacher && !assignment.subjects.some(subject => subject.toLowerCase() === work.subject.toLowerCase()))) return res.status(403).json({ message: "You are not assigned to this subject or submission." });
    const student = await Student.findOne({ schoolId: req.user.schoolId, studentId: submission.studentId, course: assignment.course, section: assignment.section, _id: submission.student }).select("_id").lean();
    if (!student) return res.status(403).json({ message: "This submission is not from your assigned section." });
    const updated = await StudentSubmission.findOneAndUpdate({ _id: submission._id, schoolId: req.user.schoolId }, { $set: { feedback, status: "reviewed", reviewedBy: req.user.sub, ...(hasScore ? { score } : {}) } }, { returnDocument: 'after', runValidators: true }).select("workId studentId status feedback score maxScore updatedAt").lean();
    await recordAuditEvent({ schoolId: req.user.schoolId, course: assignment.course, section: assignment.section, targetId: updated._id, actorId: req.user.sub, actorRole: "teacher", action: "assignment.review", details: "A teacher reviewed a student submission." });
    return res.json({ message: "Submission feedback saved.", submission: updated });
  } catch (error) {
    console.error("Teacher submission review failed:", error.message);
    return res.status(500).json({ message: "Could not save submission feedback." });
  }
});

router.get("/student/dashboard", allowRoles("student"), async (req, res) => {
  try {
    const student = await ownStudent(req);
    if (!student) return res.status(404).json({ message: "Your active student profile is not linked to this account." });
    const account = await User.findOne({ _id: req.user.sub, schoolId: req.user.schoolId, role: "student" }).select("email").lean();
    const settings = await CampusSettings.findOne({ schoolId: req.user.schoolId, key: "default" }).select("academicYear lunchStart lunchEnd").lean();
    const academicYear = String(settings?.academicYear || `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`).slice(0, 20);
    const [attendance, work, leaves, submissions, corrections, campusRecords] = await Promise.all([
      AttendanceSession.find({ schoolId: req.user.schoolId, course: student.course, section: student.section }).sort({ date: -1 }).limit(100).lean(),
      TeacherWork.find({ schoolId: req.user.schoolId, course: student.course, section: student.section, $or: [{ type: { $nin: ["result"] } }, { studentId: student.studentId }] }).select("-documentData").sort({ createdAt: -1 }).limit(200).lean(),
      LeaveApplication.find({ schoolId: req.user.schoolId, usn: student.studentId }).select("studentName usn section reason fromDate toDate status reviewRemarks createdAt updatedAt").sort({ createdAt: -1 }).limit(50).lean(),
      StudentSubmission.find({ schoolId: req.user.schoolId, student: student._id }).select("workId status answer attachmentName attachmentType feedback score maxScore createdAt").lean(),
      CorrectionRequest.find({ schoolId: req.user.schoolId, student: student._id }).sort({ createdAt: -1 }).limit(50).lean(),
      CampusData.find({ schoolId: req.user.schoolId, key: { $in: ["attendanceRecords", "school_assignments", "school_class_notices", "school_timetable", "school_marks", "school_subjects"] } }).select("key value updatedAt").lean(),
    ]);
    const legacyClassId = /^Class (\d+)$/.exec(student.course || "")?.[1] || student.course;
    const legacyValues = Object.fromEntries(campusRecords.map(record => [record.key, record.value]));
    const inStudentSection = item => String(item.classId ?? item.className ?? "") === legacyClassId
      && (!item.section || String(item.section).toUpperCase() === String(student.section || "A").toUpperCase());
    const legacyAssignments = (Array.isArray(legacyValues.school_assignments) ? legacyValues.school_assignments : [])
      .filter(inStudentSection)
      .map(item => ({ ...item, _id: String(item.id), type: "assignment", details: item.description || "", dueDate: item.dueDate || null, legacy: true }));
    const legacyAnnouncements = (Array.isArray(legacyValues.school_class_notices) ? legacyValues.school_class_notices : [])
      .filter(inStudentSection)
      .map(item => ({ ...item, _id: String(item.id), type: "announcement", details: item.body || "", legacy: true }));
    const legacyTimetable = (Array.isArray(legacyValues.school_timetable) ? legacyValues.school_timetable : [])
      .filter(inStudentSection)
      .map(item => ({ ...item, subject: item.subject || "", teacher: item.teacher || "" }));
    const legacySubmissions = legacyAssignments.map(item => {
      const submissionsByStudent = item.submissions || {};
      const completed = submissionsByStudent[student.studentId.toLowerCase()] || submissionsByStudent[String(account?.email || "").toLowerCase()];
      return completed ? { workId: item._id, status: "submitted", answer: "", attachmentName: completed.attachmentName || "", feedback: "", score: null, maxScore: null, createdAt: completed.completedAt || item.createdAt } : null;
    }).filter(Boolean);
    const classSubjectKeys = [`${legacyClassId}::${student.section || "A"}`, legacyClassId];
    const legacySubjects = [...new Set(classSubjectKeys.flatMap(key => Array.isArray(legacyValues.school_subjects?.[key]) ? legacyValues.school_subjects[key].map(item => typeof item === "string" ? item : item.name).filter(Boolean) : []))];
    const attendanceByDate = new Map();
    const legacyAttendance = Array.isArray(legacyValues.attendanceRecords) ? legacyValues.attendanceRecords : [];
    legacyAttendance
      .filter(record => String(record.className ?? record.classId ?? "") === legacyClassId
        && (!record.section || String(record.section).toUpperCase() === String(student.section || "A").toUpperCase()))
      .forEach(record => {
        const entry = (record.students || []).find(item => String(item.studentId) === student.studentId);
        const date = String(record.date || "").slice(0, 10);
        if (entry && date) attendanceByDate.set(date, { date, status: entry.status || "Unmarked" });
      });
    attendance.forEach(session => {
      const date = new Date(session.date).toISOString().slice(0, 10);
      attendanceByDate.set(date, { date: session.date, status: session.entries.find(entry => entry.studentId === student.studentId)?.status || "Unmarked" });
    });
    const attendanceHistory = [...attendanceByDate.values()].sort((a, b) => new Date(b.date) - new Date(a.date));
    const [subjectRows, timetableRows, examRows, teacherUsers] = await Promise.all([
      SectionSubject.find({ schoolId: req.user.schoolId, course: student.course, section: student.section, academicYear, active: true }).sort({ name: 1 }).lean(),
      TimetableEntry.find({ schoolId: req.user.schoolId, course: student.course, section: student.section, academicYear }).sort({ day: 1, period: 1 }).lean(),
      Examination.find({ schoolId: req.user.schoolId, course: student.course, section: student.section, academicYear, published: true }).sort({ examDate: -1 }).lean(),
      User.find({ schoolId: req.user.schoolId, role: "teacher" }).select("name").lean(),
    ]);
    const examResults = await ExaminationResult.find({ schoolId: req.user.schoolId, course: student.course, section: student.section, academicYear, examId: { $in: examRows.map(item => item._id) }, studentId: student.studentId }).select("examId studentId scores").lean();
    const teacherNames = new Map(teacherUsers.map(item => [String(item._id), item.name]));
    const subjects = [...new Set([...subjectRows.map(item => item.name), ...legacySubjects])];
    const timetable = [...timetableRows.map(item => ({ ...item, subject: subjectRows.find(subject => subject.code === item.subjectCode)?.name || item.subjectCode, teacher: teacherNames.get(String(item.teacherId)) || "" })), ...legacyTimetable];
    const publishedExaminations = examRows.map(exam => ({ ...exam, result: examResults.find(item => String(item.examId) === String(exam._id)) || null }));
    const legacyMarks = [];
    if (legacyValues.school_marks && typeof legacyValues.school_marks === "object" && !Array.isArray(legacyValues.school_marks)) {
      for (const [key, record] of Object.entries(legacyValues.school_marks)) {
        const [classKey, sectionKey, ...subjectParts] = key.split("::");
        const isScopedKey = subjectParts.length > 0;
        const parsedClass = isScopedKey ? classKey : key.slice(0, key.indexOf("_"));
        const parsedSection = isScopedKey ? sectionKey : "A";
        const subjectName = isScopedKey ? subjectParts.join("::") : key.slice(key.indexOf("_") + 1);
        if (parsedClass !== legacyClassId || parsedSection !== String(student.section || "A") || !record?.studentScores?.[student.studentId]) continue;
        const scores = record.studentScores[student.studentId];
        const earned = [...(scores.units || []), ...(scores.terminals || []), scores.finalExam].map(Number).filter(Number.isFinite).reduce((sum, value) => sum + value, 0);
        const config = record.config || {};
        const maximum = (Number(config.maxMarks?.unit) || 0) * (Number(config.unitCount) || (scores.units || []).length)
          + (Number(config.maxMarks?.terminal) || 0) * (Number(config.terminalCount) || (scores.terminals || []).length)
          + (Number(config.maxMarks?.finalExam) || 0);
        if (maximum > 0) legacyMarks.push({ _id: `legacy-${key}`, type: "result", title: subjectName || "Subject result", subject: subjectName, score: earned, maxScore: maximum, details: `${(earned / maximum * 100).toFixed(1)}%`, legacy: true });
      }
    }
    const support = await SupportTicket.find({ schoolId: req.user.schoolId, createdBy: req.user.sub }).sort({ createdAt: -1 }).limit(50).select("subject message status response createdAt").lean();
    return res.json({ student: { id: student._id, studentId: student.studentId, name: student.name, email: student.email, phone: student.phone, address: student.address, parent_contact: student.parent_contact, photo: student.photo, course: student.course, section: student.section, date_of_birth: student.date_of_birth, gender: student.gender, blood_group: student.blood_group }, subjects, timetable, lunch: settings?.lunchStart && settings?.lunchEnd ? { start: settings.lunchStart, end: settings.lunchEnd } : null, publishedExaminations, attendance: attendanceHistory, work: [...work, ...legacyAssignments, ...legacyAnnouncements, ...legacyMarks], leaves, submissions: [...submissions, ...legacySubmissions], corrections, support });
  } catch (error) {
    console.error("Student dashboard load failed:", error.message);
    return res.status(500).json({ message: "Could not load your student dashboard." });
  }
});

router.get("/student/documents/:id", allowRoles("student"), async (req, res) => {
  try {
    const student = await ownStudent(req);
    if (!student || !mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Document not found." });
    const document = await TeacherWork.findOne({ _id: req.params.id, schoolId: req.user.schoolId, type: "document", course: student.course, section: student.section }).select("+documentData").lean();
    if (!document || !document.documentData) return res.status(404).json({ message: "Document not found in your section." });
    res.set({ "Content-Type": document.documentType, "Content-Disposition": `inline; filename="${document.documentName.replace(/[\"\r\n]/g, "_")}"`, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" });
    return res.send(Buffer.from(decryptText(document.documentData).split(",", 2)[1], "base64"));
  } catch (error) {
    console.error("Student class document fetch failed:", error.message);
    return res.status(500).json({ message: "Could not load this document." });
  }
});

router.post("/student/submissions", allowRoles("student"), async (req, res) => {
  try {
    const student = await ownStudent(req);
    const workId = req.body?.workId;
    const answer = typeof req.body?.answer === "string" ? req.body.answer.trim() : "";
    const attachmentName = typeof req.body?.attachmentName === "string" ? req.body.attachmentName.trim().replace(/[\\/]/g, "_") : "";
    const attachmentType = typeof req.body?.attachmentType === "string" ? req.body.attachmentType : "";
    const attachmentData = typeof req.body?.attachmentData === "string" ? req.body.attachmentData : "";
    const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(attachmentData);
    if (!student) return res.status(404).json({ message: "Your student profile is not available." });
    if (!mongoose.isValidObjectId(workId) || answer.length > 5000 || (!answer && !attachmentData)) return res.status(400).json({ message: "Enter an answer or attach a photo (answer limit: 5,000 characters)." });
    if ((attachmentData && (!match || match[1] !== attachmentType || Buffer.from(match[2], "base64").length > 1_048_576 || !attachmentName || attachmentName.length > 160)) ||
        (!attachmentData && (attachmentName || attachmentType))) {
      return res.status(400).json({ message: "Attach a valid PNG, JPG, or WebP image up to 1 MB." });
    }
    const work = await TeacherWork.findOne({ _id: workId, schoolId: req.user.schoolId, course: student.course, section: student.section, type: "assignment" }).select("_id").lean();
    if (!work) return res.status(404).json({ message: "Assignment not found in your section." });
    const submission = await StudentSubmission.findOneAndUpdate(
      { schoolId: req.user.schoolId, workId, student: student._id },
      { $set: { answer, attachmentName, attachmentType, attachmentData: attachmentData ? encryptText(attachmentData) : "", studentId: student.studentId, status: "submitted", feedback: "", score: null, maxScore: null, reviewedBy: null }, $setOnInsert: { schoolId: req.user.schoolId, workId, student: student._id } },
      { upsert: true, returnDocument: 'after', runValidators: true },
    ).select("-attachmentData").lean();
    await recordAuditEvent({ schoolId: req.user.schoolId, course: student.course, section: student.section, targetId: submission._id, actorId: req.user.sub, actorRole: "student", action: "assignment.submit", details: "A student submitted work for an assignment in their section." });
    return res.json({ message: "Assignment submitted.", submission });
  } catch (error) {
    console.error("Student assignment submission failed:", error.message);
    return res.status(500).json({ message: "Could not submit the assignment." });
  }
});

router.post("/student/corrections", allowRoles("student"), async (req, res) => {
  try {
    const student = await ownStudent(req);
    const { field, requestedValue, explanation = "" } = req.body || {};
    if (!student) return res.status(404).json({ message: "Your student profile is not available." });
    if (!["name", "email", "phone", "date_of_birth", "address", "parent_contact"].includes(field) || typeof requestedValue !== "string" || !requestedValue.trim() || requestedValue.length > 500 || typeof explanation !== "string" || explanation.length > 1200) return res.status(400).json({ message: "Enter a valid profile correction request." });
    const request = await CorrectionRequest.create({ schoolId: req.user.schoolId, student: student._id, studentId: student.studentId, field, requestedValue: requestedValue.trim(), explanation: explanation.trim() });
    await recordAuditEvent({ schoolId: req.user.schoolId, actorId: req.user.sub, actorRole: "student", action: "student.correction-request", details: "A student submitted a profile correction request." });
    return res.status(201).json({ message: "Correction request sent to your school administrator.", request });
  } catch (error) {
    console.error("Student correction request failed:", error.message);
    return res.status(500).json({ message: "Could not submit your correction request." });
  }
});

router.post("/student/attendance-corrections", allowRoles("student"), async (req, res) => {
  try {
    const student = await ownStudent(req);
    const attendanceDate = parseAttendanceDate(String(req.body?.date || ""));
    const requestedValue = String(req.body?.requestedStatus || "");
    const explanation = typeof req.body?.explanation === "string" ? req.body.explanation.trim() : "";
    if (!student) return res.status(404).json({ message: "Your student profile is not available." });
    if (!attendanceDate || !["Present", "Absent", "Late"].includes(requestedValue) || explanation.length > 1200) {
      return res.status(400).json({ message: "Choose a valid attendance date and status." });
    }
    const session = await AttendanceSession.findOne({ schoolId: req.user.schoolId, course: student.course, section: student.section, date: attendanceDate }).select("entries").lean();
    let entry = session?.entries.find(item => item.studentId === student.studentId);
    let attendanceSource = "portal";
    if (!entry) {
      const legacyClassId = /^Class (\d+)$/.exec(student.course || "")?.[1] || student.course;
      const legacyData = await CampusData.findOne({ schoolId: req.user.schoolId, key: "attendanceRecords" }).select("value").lean();
      const dateText = attendanceDate.toISOString().slice(0, 10);
      const legacyRecord = (Array.isArray(legacyData?.value) ? legacyData.value : []).find(record =>
        String(record.className ?? record.classId ?? "") === legacyClassId
        && String(record.date || "").slice(0, 10) === dateText
        && (!record.section || String(record.section).toUpperCase() === String(student.section || "A").toUpperCase()));
      entry = legacyRecord?.students?.find(item => String(item.studentId) === student.studentId);
      if (entry) attendanceSource = "legacy";
    }
    if (!entry) return res.status(404).json({ message: "No attendance record exists for that date." });
    if (entry.status === requestedValue) return res.status(400).json({ message: "That status is already recorded." });
    const request = await CorrectionRequest.create({
      schoolId: req.user.schoolId,
      student: student._id,
      studentId: student.studentId,
      field: "attendance",
      requestedValue,
      attendanceDate,
      attendanceSource,
      explanation,
    });
    await recordAuditEvent({ schoolId: req.user.schoolId, course: student.course, section: student.section, actorId: req.user.sub, actorRole: "student", action: "student.attendance-correction-request", details: "A student requested an attendance correction." });
    return res.status(201).json({ message: "Attendance correction request sent to your school administrator.", request });
  } catch (error) {
    console.error("Attendance correction request failed:", error.message);
    return res.status(500).json({ message: "Could not submit the attendance correction request." });
  }
});

router.post("/student/support", allowRoles("student"), async (req, res) => {
  try {
    const subject = typeof req.body?.subject === "string" ? req.body.subject.trim() : "";
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    if (!subject || subject.length > 120 || !message || message.length > 3000) return res.status(400).json({ message: "Enter a subject and message (up to 3,000 characters)." });
    const ticket = await SupportTicket.create({ schoolId: req.user.schoolId, createdBy: req.user.sub, subject, message });
    await recordAuditEvent({ schoolId: req.user.schoolId, actorId: req.user.sub, actorRole: "student", action: "support.submit", details: "A student submitted a support request." });
    return res.status(201).json({ message: "Your support request has been sent.", ticket });
  } catch (error) {
    console.error("Student support request failed:", error.message);
    return res.status(500).json({ message: "Could not send your support request." });
  }
});

router.get("/student/support", allowRoles("student"), async (req, res) => {
  try {
    const tickets = await SupportTicket.find({ schoolId: req.user.schoolId, createdBy: req.user.sub }).sort({ createdAt: -1 }).limit(50).select("subject message status response createdAt updatedAt").lean();
    return res.json({ tickets });
  } catch (error) {
    console.error("Student support list failed:", error.message);
    return res.status(500).json({ message: "Could not load your support requests." });
  }
});

router.get("/support/tickets", allowRoles("admin", "teacher"), async (req, res) => {
  try {
    let tickets;
    let creators;
    let students;
    if (req.user.role === "teacher") {
      const academicYear = await academicYearForSchool(req.user.schoolId);
      const assignments = await TeacherAssignment.find({ schoolId: req.user.schoolId, teacherId: req.user.sub, academicYear }).select("course section").lean();
      const scopes = assignments.map(item => ({ course: item.course, section: item.section }));
      if (req.query.course || req.query.section) {
        const course = String(req.query.course || "");
        const section = String(req.query.section || "").toUpperCase();
        if (!assignments.some(item => item.course === course && item.section === section)) {
          return res.status(403).json({ message: "This class is not assigned to your account." });
        }
        scopes.splice(0, scopes.length, { course, section });
      }
      students = scopes.length
        ? await Student.find({ schoolId: req.user.schoolId, $or: scopes }).select("studentId course section").lean()
        : [];
      const accounts = students.length
        ? await User.find({ schoolId: req.user.schoolId, role: "student", studentId: { $in: students.map(item => item.studentId) } }).select("_id studentId").lean()
        : [];
      creators = accounts.map(item => ({ ...item, role: "student" }));
      tickets = accounts.length
        ? await SupportTicket.find({
          schoolId: req.user.schoolId,
          createdBy: { $in: accounts.map(item => item._id) },
          $or: [{ response: "" }, { response: null }, { response: { $exists: false } }],
        }).sort({ createdAt: -1 }).limit(200).lean()
        : [];
    } else {
      tickets = await SupportTicket.find({
        schoolId: req.user.schoolId,
        $or: [{ response: "" }, { response: null }, { response: { $exists: false } }],
      }).sort({ createdAt: -1 }).limit(200).lean();
      creators = await User.find({ _id: { $in: tickets.map(item => item.createdBy) }, schoolId: req.user.schoolId }).select("name role studentId").lean();
      const studentIds = creators.filter(item => item.role === "student").map(item => item.studentId).filter(Boolean);
      students = studentIds.length ? await Student.find({ schoolId: req.user.schoolId, studentId: { $in: studentIds } }).select("studentId course section").lean() : [];
    }
    const creatorById = new Map(creators.map(item => [String(item._id), item]));
    const studentById = new Map(students.map(item => [item.studentId, item]));
    return res.json({ tickets: tickets.map(ticket => {
      const creator = creatorById.get(String(ticket.createdBy));
      const student = creator?.studentId ? studentById.get(creator.studentId) : null;
      if (req.user.role === "teacher") {
        return {
          _id: ticket._id,
          subject: ticket.subject,
          message: ticket.message,
          status: ticket.status,
          response: ticket.response,
          createdAt: ticket.createdAt,
          updatedAt: ticket.updatedAt,
          course: student?.course || "",
          section: student?.section || "",
        };
      }
      return { ...ticket, requesterName: creator?.name || "Student", studentId: creator?.studentId || "", course: student?.course || "", section: student?.section || "" };
    }) });
  } catch (error) {
    console.error("Student support queue failed:", error.message);
    return res.status(500).json({ message: "Could not load student support requests." });
  }
});

router.patch("/support/tickets/:id", allowRoles("admin", "teacher"), async (req, res) => {
  try {
    const status = req.body?.status;
    const response = typeof req.body?.response === "string" ? req.body.response.trim() : "";
    if (!mongoose.isValidObjectId(req.params.id) || !["open", "in_progress", "resolved"].includes(status) || response.length > 2000) {
      return res.status(400).json({ message: "Choose a valid ticket status and response (up to 2,000 characters)." });
    }
    const existing = await SupportTicket.findOne({ _id: req.params.id, schoolId: req.user.schoolId }).select("status response").lean();
    if (!existing) return res.status(404).json({ message: "Student support request not found." });
    if (existing.response) {
      return res.json({ message: "This response was already saved.", ticket: existing });
    }
    const ticket = await SupportTicket.findOneAndUpdate(
      { _id: req.params.id, schoolId: req.user.schoolId, $or: [{ response: "" }, { response: null }, { response: { $exists: false } }] },
      { $set: { status, response, respondedBy: req.user.sub } },
      { returnDocument: 'after', runValidators: true },
    ).lean();
    if (!ticket) return res.status(409).json({ message: "This response was already saved." });
    const creator = await User.findOne({ _id: ticket.createdBy, schoolId: req.user.schoolId, role: "student" }).select("studentId").lean();
    const student = creator?.studentId ? await Student.findOne({ schoolId: req.user.schoolId, studentId: creator.studentId }).select("course section").lean() : null;
    await recordAuditEvent({ schoolId: req.user.schoolId, ...(student ? { course: student.course, section: student.section } : {}), targetId: ticket._id, actorId: req.user.sub, actorRole: req.user.role, action: "support.review", details: `A student support request was marked ${status.replace("_", " ")}.` });
    return res.json({ message: "Student support request updated.", ticket });
  } catch (error) {
    console.error("Student support review failed:", error.message);
    return res.status(500).json({ message: "Could not update the student support request." });
  }
});

router.get("/notifications", async (req, res) => {
  try {
    const since = new Date(Date.now() - 30 * 86400000);
    const notifications = [];
    const add = (id, title, message, createdAt, target) => notifications.push({ id: String(id), title, message, createdAt, ...(target ? { target } : {}) });
    if (req.user.role === "admin") {
      const [leaves, teacherLeaves, corrections, tickets, events] = await Promise.all([
        LeaveApplication.find({ schoolId: req.user.schoolId, status: "Pending" }).select("_id student studentName usn createdAt").sort({ createdAt: -1 }).limit(10).lean(),
        TeacherLeaveApplication.find({ schoolId: req.user.schoolId, status: "Pending" }).select("_id teacherName employeeId createdAt").sort({ createdAt: -1 }).limit(10).lean(),
        CorrectionRequest.find({ schoolId: req.user.schoolId, status: "pending" }).select("_id studentId field createdAt").sort({ createdAt: -1 }).limit(10).lean(),
        SupportTicket.find({ schoolId: req.user.schoolId, status: { $ne: "resolved" } }).select("_id subject createdBy createdAt updatedAt").sort({ createdAt: -1 }).limit(10).lean(),
        AuditEvent.find({ schoolId: req.user.schoolId, createdAt: { $gte: since }, action: { $nin: ["auth.login", "auth.password-change"] } }).sort({ createdAt: -1 }).limit(30).lean(),
      ]);
      const [leaveStudents, ticketUsers] = await Promise.all([
        leaves.length ? Student.find({ _id: { $in: leaves.map(item => item.student) }, schoolId: req.user.schoolId }).select("_id course section").lean() : [],
        tickets.length ? User.find({ _id: { $in: tickets.map(item => item.createdBy) }, schoolId: req.user.schoolId }).select("studentId").lean() : [],
      ]);
      const leaveStudentById = new Map(leaveStudents.map(item => [String(item._id), item]));
      const ticketStudentIds = ticketUsers.map(item => item.studentId).filter(Boolean);
      const ticketStudents = ticketStudentIds.length ? await Student.find({ schoolId: req.user.schoolId, studentId: { $in: ticketStudentIds } }).select("studentId course section").lean() : [];
      const ticketStudentById = new Map(ticketStudents.map(item => [item.studentId, item]));
      const supportReviewEvents = events.filter(item => item.action === "support.review" && item.targetId);
      const reviewedTickets = supportReviewEvents.length
        ? await SupportTicket.find({ _id: { $in: supportReviewEvents.map(item => item.targetId) }, schoolId: req.user.schoolId }).select("_id createdBy").lean()
        : [];
      const reviewedTicketById = new Map(reviewedTickets.map(item => [String(item._id), item]));
      const reviewedCreators = reviewedTickets.length
        ? await User.find({ _id: { $in: reviewedTickets.map(item => item.createdBy) }, schoolId: req.user.schoolId }).select("_id studentId").lean()
        : [];
      const reviewedCreatorById = new Map(reviewedCreators.map(item => [String(item._id), item]));
      const reviewedStudentIds = reviewedCreators.map(item => item.studentId).filter(Boolean);
      const reviewedStudents = reviewedStudentIds.length
        ? await Student.find({ schoolId: req.user.schoolId, studentId: { $in: reviewedStudentIds } }).select("studentId course section").lean()
        : [];
      const reviewedStudentById = new Map(reviewedStudents.map(item => [item.studentId, item]));
      leaves.forEach(item => {
        const student = leaveStudentById.get(String(item.student));
        add(`leave-${item._id}`, "Leave request", `${item.studentName} (${item.usn}) submitted a leave request.`, item.createdAt, student ? { module: "leave-applications", course: student.course, section: student.section } : { module: "leave-applications" });
      });
      teacherLeaves.forEach(item => add(`teacher-leave-${item._id}`, "Teacher leave request", `${item.teacherName} submitted a leave request.`, item.createdAt, { module: "leave-applications" }));
      corrections.forEach(item => add(`correction-${item._id}`, "Profile correction", `${item.studentId} requested a ${item.field} correction.`, item.createdAt, { module: "correction-requests" }));
      tickets.forEach(item => {
        const creator = ticketUsers.find(user => String(user._id) === String(item.createdBy));
        const student = creator?.studentId ? ticketStudentById.get(creator.studentId) : null;
        add(`support-${item._id}-${new Date(item.updatedAt || item.createdAt).getTime()}`, "Student support", item.subject, item.updatedAt || item.createdAt, student ? { module: "student-support", course: student.course, section: student.section } : { module: "student-support" });
      });
      events.forEach(item => {
        const reviewedTicket = item.action === "support.review" ? reviewedTicketById.get(String(item.targetId)) : null;
        const reviewerStudentId = reviewedTicket ? reviewedCreatorById.get(String(reviewedTicket.createdBy))?.studentId : "";
        const reviewedStudent = reviewerStudentId ? reviewedStudentById.get(reviewerStudentId) : null;
        const target = item.action.startsWith("teacher.leave-")
          ? { module: "leave-applications" }
          : item.action === "support.review"
            ? {
              module: "student-support",
              ...(item.course && item.section ? { course: item.course, section: item.section } : {}),
              ...(!item.course && reviewedStudent ? { course: reviewedStudent.course, section: reviewedStudent.section } : {}),
            }
            : item.course && item.section ? { course: item.course, section: item.section } : undefined;
        add(`event-${item._id}`, item.action.replace(/[._-]/g, " "), item.details || "A school record was updated.", item.createdAt, target);
      });
    } else if (req.user.role === "teacher") {
      const academicYear = await academicYearForSchool(req.user.schoolId);
      const assignments = await TeacherAssignment.find({ schoolId: req.user.schoolId, teacherId: req.user.sub, academicYear }).select("course section").lean();
      const scopes = assignments.map(item => ({ course: item.course, section: item.section }));
      const students = scopes.length ? await Student.find({ schoolId: req.user.schoolId, $or: scopes }).select("studentId course section").lean() : [];
      const work = scopes.length ? await TeacherWork.find({ schoolId: req.user.schoolId, type: "assignment", $or: scopes }).select("_id title course section").lean() : [];
      const studentAccounts = students.length ? await User.find({ schoolId: req.user.schoolId, role: "student", studentId: { $in: students.map(item => item.studentId) } }).select("_id studentId").lean() : [];
      const [leaves, submissions, tickets, events, legacyUpdates, teacherLeaves] = await Promise.all([
        students.length ? LeaveApplication.find({ schoolId: req.user.schoolId, usn: { $in: students.map(item => item.studentId) }, status: "Pending" }).select("_id studentName usn student createdAt").sort({ createdAt: -1 }).limit(10).lean() : [],
        work.length ? StudentSubmission.find({ schoolId: req.user.schoolId, workId: { $in: work.map(item => item._id) }, createdAt: { $gte: since } }).select("_id workId studentId createdAt").sort({ createdAt: -1 }).limit(15).lean() : [],
        studentAccounts.length ? SupportTicket.find({ schoolId: req.user.schoolId, createdBy: { $in: studentAccounts.map(item => item._id) }, status: { $ne: "resolved" } }).select("_id subject createdBy createdAt updatedAt").sort({ createdAt: -1 }).limit(10).lean() : [],
        scopes.length ? AuditEvent.find({ schoolId: req.user.schoolId, createdAt: { $gte: since }, $or: scopes }).sort({ createdAt: -1 }).limit(20).lean() : [],
        scopes.length ? CampusData.find({ schoolId: req.user.schoolId, key: { $in: legacyNotificationKeys }, updatedAt: { $gte: since } }).select("key value updatedAt").lean() : [],
        TeacherLeaveApplication.find({ schoolId: req.user.schoolId, teacherId: req.user.sub }).select("_id status reviewRemarks createdAt updatedAt").sort({ updatedAt: -1 }).limit(10).lean(),
      ]);
      const workById = new Map(work.map(item => [String(item._id), item.title]));
      const studentById = new Map(students.map(item => [String(item._id), item]));
      const accountById = new Map(studentAccounts.map(item => [String(item._id), item]));
      const studentByUsn = new Map(students.map(item => [item.studentId, item]));
      leaves.forEach(item => {
        const student = studentById.get(String(item.student));
        add(`leave-${item._id}`, "Student leave request", `${item.studentName} (${item.usn}) submitted a leave request.`, item.createdAt, student ? { page: "leaves", course: student.course, section: student.section } : { page: "leaves" });
      });
      submissions.forEach(item => {
        const student = studentByUsn.get(item.studentId);
        const assignment = work.find(record => String(record._id) === String(item.workId));
        add(`submission-${item._id}`, "Assignment submitted", `${item.studentId} submitted ${workById.get(String(item.workId)) || "an assignment"}.`, item.createdAt, student ? { page: "teaching", course: student.course, section: student.section } : assignment ? { page: "teaching", course: assignment.course, section: assignment.section } : undefined);
      });
      tickets.forEach(item => {
        const creator = accountById.get(String(item.createdBy));
        const student = creator ? studentByUsn.get(creator.studentId) : null;
        add(`support-${item._id}-${new Date(item.updatedAt || item.createdAt).getTime()}`, "Student support", item.subject, item.updatedAt || item.createdAt, student ? { page: "support", course: student.course, section: student.section } : { page: "support" });
      });
      teacherLeaves.filter(item => item.status !== "Pending").forEach(item => add(`teacher-leave-${item._id}-${new Date(item.updatedAt).getTime()}`, "Your leave request updated", `Your leave request was ${item.status.toLowerCase()}.${item.reviewRemarks ? ` ${item.reviewRemarks}` : ""}`, item.updatedAt, { page: "leave" }));
      events.forEach(item => add(`event-${item._id}`, item.action.replace(/[._-]/g, " "), item.details || "A class record was updated.", item.createdAt, item.course && item.section ? { page: item.action === "support.review" ? "support" : "teaching", course: item.course, section: item.section } : undefined));
      legacyUpdates.filter(item => legacyUpdateMatchesScope(item, scopes)).forEach(item => {
        const scope = scopes.find(value => legacyUpdateMatchesScope(item, [value]));
        add(`legacy-${item.key}-${new Date(item.updatedAt).getTime()}`, legacyUpdateTitle(item.key), "A class update was published for your assigned section.", item.updatedAt, scope ? { page: "teaching", course: scope.course, section: scope.section } : undefined);
      });
    } else if (req.user.role === "student") {
      const student = await ownStudent(req);
      if (!student) return res.status(404).json({ message: "Your active student profile is not linked to this account." });
      const [leaves, corrections, tickets, work, events, legacyUpdates] = await Promise.all([
        LeaveApplication.find({ schoolId: req.user.schoolId, usn: student.studentId }).select("_id status reviewRemarks updatedAt").sort({ updatedAt: -1 }).limit(10).lean(),
        CorrectionRequest.find({ schoolId: req.user.schoolId, student: student._id }).select("_id field status updatedAt").sort({ updatedAt: -1 }).limit(10).lean(),
        SupportTicket.find({ schoolId: req.user.schoolId, createdBy: req.user.sub }).select("_id subject status response updatedAt").sort({ updatedAt: -1 }).limit(10).lean(),
        TeacherWork.find({ schoolId: req.user.schoolId, course: student.course, section: student.section, createdAt: { $gte: since } }).select("_id type title createdAt").sort({ createdAt: -1 }).limit(15).lean(),
        AuditEvent.find({ schoolId: req.user.schoolId, course: student.course, section: student.section, createdAt: { $gte: since }, action: { $in: ["attendance.save", "exam.publish", "exam.results-save", "section.assignment.create", "section.announcement.create", "teacher.assignment", "teacher.announcement", "teacher.document", "subject.create", "subject.update", "timetable.create", "timetable.update", "timetable.delete", "timetable.copy-monday"] } }).sort({ createdAt: -1 }).limit(20).lean(),
        CampusData.find({ schoolId: req.user.schoolId, key: { $in: legacyNotificationKeys }, updatedAt: { $gte: since } }).select("key value updatedAt").lean(),
      ]);
      leaves.filter(item => item.status !== "Pending").forEach(item => add(`leave-${item._id}-${new Date(item.updatedAt).getTime()}`, "Leave request updated", `Your leave request was ${item.status.toLowerCase()}.${item.reviewRemarks ? ` ${item.reviewRemarks}` : ""}`, item.updatedAt, { page: "leave" }));
      corrections.filter(item => item.status !== "pending").forEach(item => add(`correction-${item._id}-${new Date(item.updatedAt).getTime()}`, "Correction request updated", `Your ${item.field} request was ${item.status}.`, item.updatedAt, { page: "corrections" }));
      tickets.filter(item => item.response || item.status !== "open").forEach(item => add(`support-${item._id}-${new Date(item.updatedAt).getTime()}`, "Support request updated", item.response || `Status: ${item.status.replace("_", " ")} · ${item.subject}`, item.updatedAt, { page: "support" }));
      work.forEach(item => add(`work-${item._id}`, item.type === "assignment" ? "New assignment" : item.type === "announcement" ? "Class announcement" : "Learning update", item.title, item.createdAt, { page: "learning" }));
      events.forEach(item => add(`event-${item._id}`, item.action.replace(/[._-]/g, " "), item.details || "Your class was updated.", item.createdAt, { page: "learning" }));
      legacyUpdates.filter(item => legacyUpdateMatchesScope(item, [{ course: student.course, section: student.section }])).forEach(item => add(`legacy-${item.key}-${new Date(item.updatedAt).getTime()}`, legacyUpdateTitle(item.key), "A class update was published for your section.", item.updatedAt, { page: "learning" }));
    }
    notifications.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return res.json({ notifications: notifications.slice(0, 30) });
  } catch (error) {
    console.error("Portal notifications fetch failed:", error.message);
    return res.status(500).json({ message: "Could not load notifications." });
  }
});

router.get("/admin/corrections", allowRoles("admin"), async (req, res) => {
  try {
    const requests = await CorrectionRequest.find({ schoolId: req.user.schoolId }).sort({ createdAt: -1 }).limit(200).lean();
    return res.json({ requests });
  } catch (error) {
    console.error("Correction request list failed:", error.message);
    return res.status(500).json({ message: "Could not load correction requests." });
  }
});

router.patch("/admin/corrections/:id", allowRoles("admin"), async (req, res) => {
  try {
    const status = req.body?.status;
    if (!mongoose.isValidObjectId(req.params.id) || !["approved", "declined"].includes(status)) return res.status(400).json({ message: "Choose approve or decline for this request." });
    const current = await CorrectionRequest.findOne({ _id: req.params.id, schoolId: req.user.schoolId, status: "pending" }).lean();
    if (!current) return res.status(404).json({ message: "Pending correction request not found." });
    const student = await Student.findOne({ _id: current.student, schoolId: req.user.schoolId });
    if (!student) return res.status(404).json({ message: "Linked student record not found." });
    if (status === "approved" && current.field === "attendance") {
      if (!current.attendanceDate || !["Present", "Absent", "Late"].includes(current.requestedValue)) {
        return res.status(400).json({ message: "This attendance correction request is incomplete." });
      }
      if (current.attendanceSource === "legacy") {
        const legacyClassId = /^Class (\d+)$/.exec(student.course || "")?.[1] || student.course;
        const campusData = await CampusData.findOne({ schoolId: req.user.schoolId, key: "attendanceRecords" });
        const dateText = current.attendanceDate.toISOString().slice(0, 10);
        const legacyRecord = (Array.isArray(campusData?.value) ? campusData.value : []).find(record =>
          String(record.className ?? record.classId ?? "") === legacyClassId
          && String(record.date || "").slice(0, 10) === dateText
          && (!record.section || String(record.section).toUpperCase() === String(student.section || "A").toUpperCase()));
        const entry = legacyRecord?.students?.find(item => String(item.studentId) === student.studentId);
        if (!campusData || !entry) return res.status(404).json({ message: "The original attendance record no longer exists." });
        entry.status = current.requestedValue;
        campusData.markModified("value");
        await campusData.save();
      } else {
        const attendance = await AttendanceSession.findOne({
          schoolId: req.user.schoolId,
          course: student.course,
          section: student.section,
          date: current.attendanceDate,
        });
        const entry = attendance?.entries.find(item => item.studentId === student.studentId);
        if (!attendance || !entry) return res.status(404).json({ message: "The original attendance record no longer exists." });
        entry.status = current.requestedValue;
        attendance.changeHistory.push({ changedBy: req.user.sub, changedAt: new Date(), changedCount: 1 });
        await attendance.save();
      }
    } else if (status === "approved") {
      if (current.field === "email") {
        const email = current.requestedValue.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: "The requested email address is invalid." });
        const account = await User.findOne({ schoolId: req.user.schoolId, role: "student", studentId: student.studentId }).select("_id").lean();
        if (await User.exists({ schoolId: req.user.schoolId, email, ...(account ? { _id: { $ne: account._id } } : {}) })) return res.status(409).json({ message: "That email belongs to another account." });
        if (account) await User.updateOne({ _id: account._id, schoolId: req.user.schoolId }, { $set: { email } });
        student.email = email;
      } else {
        const fieldMap = { name: "name", phone: "phone", date_of_birth: "date_of_birth", address: "address", parent_contact: "parent_contact" };
        student[fieldMap[current.field]] = current.requestedValue.trim();
      }
      await student.save();
    }
    const request = await CorrectionRequest.findOneAndUpdate({ _id: current._id, schoolId: req.user.schoolId, status: "pending" }, { $set: { status, reviewedBy: req.user.sub, reviewedAt: new Date() } }, { returnDocument: 'after', runValidators: true }).lean();
    await recordAuditEvent({ schoolId: req.user.schoolId, course: student.course, section: student.section, actorId: req.user.sub, actorRole: "admin", action: current.field === "attendance" ? "student.attendance-correction-review" : "student.correction-review", details: `A ${current.field === "attendance" ? "student attendance" : "profile"} correction request was ${status}.` });
    return res.json({ message: `Correction request ${status}.`, request });
  } catch (error) {
    console.error("Correction request review failed:", error.message);
    return res.status(500).json({ message: "Could not review the correction request." });
  }
});

module.exports = router;
