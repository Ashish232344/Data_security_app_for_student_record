require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const connectDB = require("../server/config/db");
const School = require("../server/models/School");
const Student = require("../server/models/Student");
const User = require("../server/models/User");
const SectionSubject = require("../server/models/SectionSubject");
const TeacherAssignment = require("../server/models/TeacherAssignment");
const AttendanceSession = require("../server/models/AttendanceSession");
const Examination = require("../server/models/Examination");
const ExaminationResult = require("../server/models/ExaminationResult");
const TeacherWork = require("../server/models/TeacherWork");
const StudentSubmission = require("../server/models/StudentSubmission");

// ---------------------------------------------------------------- settings
const ACADEMIC_YEAR = "2026-27";
const TEACHER_PASSWORD = process.env.TEACHER_PASSWORD;

if (!TEACHER_PASSWORD) {
  throw new Error("Set TEACHER_PASSWORD in your .env file");
}

const ATTENDANCE_DAYS = 60; // school days (weekdays) back from today
const STUDENT_EMAIL = /@example\.com$/; // matches students made by seedStudents.js
const TEACHER_EMAIL_DOMAIN = "demoschool.example.com";
// TeacherAssignment.subjects can hold subject names or codes. If the teacher
// portal doesn't show the subjects, change "name" to "code" and re-run.
const ASSIGNMENT_SUBJECT_FIELD = "name";

const SUBJECT_CATALOG = {
  ENG: { code: "ENG", name: "English", teacher: "Meera Nair", empId: "T001", spec: "English Literature" },
  MAT: { code: "MAT", name: "Mathematics", teacher: "Rajesh Kumar", empId: "T002", spec: "Applied Mathematics" },
  SCI: { code: "SCI", name: "Science", teacher: "Sunita Rao", empId: "T003", spec: "General Science" },
  SST: { code: "SST", name: "Social Science", teacher: "Anil Shetty", empId: "T004", spec: "History and Civics" },
  HIN: { code: "HIN", name: "Hindi", teacher: "Kavita Sharma", empId: "T005", spec: "Hindi Language" },
  CSC: { code: "CSC", name: "Computer Science", teacher: "Vikram Iyer", empId: "T006", spec: "Computer Applications" },
  EVS: { code: "EVS", name: "Environmental Studies", teacher: "Lakshmi Pillai", empId: "T007", spec: "Primary Education" },
  ART: { code: "ART", name: "Art & Craft", teacher: "Deepa Menon", empId: "T008", spec: "Fine Arts" },
};
const TEACHER_LIST = Object.values(SUBJECT_CATALOG);

const normCourse = (course) => String(course).toUpperCase().replace(/^CLASS\s*/, "").trim();
const isPreprimary = (course) => ["LKG", "UKG"].includes(normCourse(course));
const isPrimary = (course) => {
  const n = Number(normCourse(course));
  return isPreprimary(course) || (n >= 1 && n <= 5);
};
function subjectCodesFor(course) {
  if (isPreprimary(course)) return ["ENG", "MAT", "HIN", "EVS", "ART"];
  if (isPrimary(course)) return ["ENG", "MAT", "HIN", "EVS", "CSC"];
  return ["ENG", "MAT", "SCI", "SST", "HIN", "CSC"];
}

const EXAMS = [
  { title: "Unit Test 1", date: "2026-07-20" },
  { title: "Mid-Term Examination", date: "2026-09-21" },
  { title: "Unit Test 2", date: "2026-11-02" },
];

const TITLES_SENIOR = {
  ENG: ["Essay: My Favourite Season", "Comprehension Passage Practice"],
  MAT: ["Algebra Practice Set", "Geometry Worksheet"],
  SCI: ["Lab Report: Plant Cells", "Chapter Review Questions"],
  SST: ["Map Work: Rivers of India", "Short Notes on the Constitution"],
  HIN: ["Patra Lekhan Abhyas", "Vyakaran Worksheet"],
  CSC: ["Flowchart Exercise", "HTML Basics Practice"],
};
const TITLES_PRIMARY = {
  ENG: ["Alphabet and Word Practice", "Picture Reading Activity"],
  MAT: ["Counting and Numbers Worksheet", "Addition Practice"],
  HIN: ["Varnmala Abhyas", "Shabd Pehchan Worksheet"],
  EVS: ["My Family Drawing", "Plants Around Us"],
  ART: ["Colouring Activity", "Paper Craft Project"],
  CSC: ["Parts of a Computer", "Mouse and Keyboard Practice"],
};
const titlesFor = (code, primary) => (primary ? TITLES_PRIMARY[code] : TITLES_SENIOR[code]) || TITLES_SENIOR[code];

const ANSWERS = [
  "Completed all the questions as instructed. Answers are written in my notebook.",
  "Attempted every question and revised my answers before submitting.",
  "Solved the worksheet step by step. I found the last question a little difficult.",
  "Finished the task and checked it against the textbook examples.",
];
const FEEDBACK = [
  "Good work. Keep it up.",
  "Well presented. Check the spelling in a few places.",
  "Satisfactory. Revise the key concepts once more.",
  "Excellent effort and very neat.",
  "Needs a little more detail in the explanations.",
];
const ANNOUNCEMENTS = [
  { title: "Parent-Teacher Meeting", details: "The parent-teacher meeting is on Saturday at 10:00 AM. Please ask your parents or guardians to attend.", daysAgo: 2 },
  { title: "Science Exhibition Registration", details: "Students interested in the school science exhibition should give their names to the class teacher this week.", daysAgo: 5 },
  { title: "Reminder: Submit Pending Assignments", details: "Please submit all pending assignments before the end of this week.", daysAgo: 8 },
];

// ---------------------------------------------------------------- helpers
// Seeded random so every run produces the same demo data.
function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(2026);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const normal = (mean, sd) => {
  const u = 1 - rand();
  const v = rand();
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const utcDay = (d) => new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
const daysFromNow = (n) => new Date(Date.now() + n * 86400000);
const grade = (m) => (m >= 90 ? "A+" : m >= 80 ? "A" : m >= 70 ? "B+" : m >= 60 ? "B" : m >= 50 ? "C" : m >= 40 ? "D" : "F");
const phone = () => "+91" + pick([6, 7, 8, 9]) + Array.from({ length: 9 }, () => Math.floor(rand() * 10)).join("");

function schoolDays(n) {
  const days = [];
  const d = new Date();
  while (days.length < n) {
    const dow = d.getDay();
    if (dow !== 0 && dow !== 6) days.push(utcDay(d));
    d.setDate(d.getDate() - 1);
  }
  return days.reverse();
}

// ---------------------------------------------------------------- main
(async () => {
  await connectDB();

  const sample = await Student.findOne({ email: STUDENT_EMAIL }).lean();
  if (!sample) throw new Error("No seeded students found. Run scripts/seedStudents.js first.");
  const schoolId = sample.schoolId;
  const school = await School.findById(schoolId).lean();
  console.log(`Seeding academics into school: ${school ? school.name : schoolId}`);
  console.log(`Database: ${mongoose.connection.name}`);

  const students = await Student.find({ schoolId, email: STUDENT_EMAIL }).lean();

  // Group students by course + section
  const sectionMap = new Map();
  for (const s of students) {
    const key = `${s.course}|${s.section}`;
    if (!sectionMap.has(key)) sectionMap.set(key, { course: s.course, section: s.section, students: [] });
    sectionMap.get(key).students.push(s);
  }
  const sections = [...sectionMap.values()].sort(
    (a, b) => a.course.localeCompare(b.course, undefined, { numeric: true }) || a.section.localeCompare(b.section)
  );
  for (const sec of sections) {
    sec.primary = isPrimary(sec.course);
    sec.subjects = subjectCodesFor(sec.course).map((c) => SUBJECT_CATALOG[c]);
  }
  console.log(`Found ${students.length} students in ${sections.length} sections`);

  // ---- 1. Clean up anything this script created earlier
  const teacherEmail = new RegExp(`@${TEACHER_EMAIL_DOMAIN.replace(/\./g, "\\.")}$`);
  const oldTeacherIds = (await User.find({ schoolId, role: "teacher", email: teacherEmail }).select("_id").lean()).map((t) => t._id);
  const oldWorkIds = (await TeacherWork.find({ schoolId, createdBy: { $in: oldTeacherIds } }).select("_id").lean()).map((w) => w._id);
  const oldExamIds = (await Examination.find({ schoolId, academicYear: ACADEMIC_YEAR }).select("_id").lean()).map((e) => e._id);

  await StudentSubmission.deleteMany({ schoolId, workId: { $in: oldWorkIds } });
  await TeacherWork.deleteMany({ _id: { $in: oldWorkIds } });
  await ExaminationResult.deleteMany({ schoolId, examId: { $in: oldExamIds } });
  await Examination.deleteMany({ _id: { $in: oldExamIds } });
  await AttendanceSession.deleteMany({ schoolId, createdBy: { $in: oldTeacherIds } });
  await TeacherAssignment.deleteMany({ schoolId, teacherId: { $in: oldTeacherIds } });
  await SectionSubject.deleteMany({ schoolId, academicYear: ACADEMIC_YEAR });
  await User.deleteMany({ _id: { $in: oldTeacherIds } });

  // ---- 2. Teachers (one per subject) with logins
  const teacherHash = await bcrypt.hash(TEACHER_PASSWORD, 12);
  const teacherDocs = await User.insertMany(
    TEACHER_LIST.map((s) => ({
      schoolId,
      schoolName: school ? school.name : "",
      name: s.teacher,
      email: `${s.teacher.toLowerCase().replace(/\s+/g, ".")}@${TEACHER_EMAIL_DOMAIN}`,
      passwordHash: teacherHash,
      role: "teacher",
      phone: phone(),
      title: "Subject Teacher",
      department: s.name,
      employeeId: s.empId,
      qualification: "B.Ed",
      specialization: s.spec,
      joiningDate: new Date(Date.UTC(2018 + Math.floor(rand() * 6), Math.floor(rand() * 12), 1)),
    }))
  );
  const teacherBySubject = new Map(TEACHER_LIST.map((s, i) => [s.code, teacherDocs[i]]));
  console.log(`Created ${teacherDocs.length} teachers`);

  // ---- 3. Subjects per section + teacher assignments
  const subjectDocs = [];
  const assignmentDocs = [];
  sections.forEach((sec, idx) => {
    const sectionTeachers = sec.subjects.map((s) => teacherBySubject.get(s.code));
    const classTeacher = sectionTeachers[idx % sectionTeachers.length];
    sec.classTeacher = classTeacher;
    for (const s of sec.subjects) {
      const t = teacherBySubject.get(s.code);
      subjectDocs.push({
        schoolId, course: sec.course, section: sec.section, academicYear: ACADEMIC_YEAR,
        code: s.code, name: s.name, teacherId: t._id, active: true,
      });
      assignmentDocs.push({
        schoolId, teacherId: t._id, course: sec.course, section: sec.section, academicYear: ACADEMIC_YEAR,
        subjects: [s[ASSIGNMENT_SUBJECT_FIELD]],
        isClassTeacher: String(t._id) === String(classTeacher._id),
      });
    }
  });
  await SectionSubject.insertMany(subjectDocs);
  await TeacherAssignment.insertMany(assignmentDocs);

  // ---- 4. Attendance
  const days = schoolDays(ATTENDANCE_DAYS);
  const attendanceDocs = [];
  for (const sec of sections) {
    const propensity = new Map(sec.students.map((s) => [s.studentId, clamp(normal(0.92, 0.06), 0.6, 0.99)]));
    for (const day of days) {
      attendanceDocs.push({
        schoolId, createdBy: sec.classTeacher._id, course: sec.course, section: sec.section, date: day,
        entries: sec.students.map((s) => {
          const present = rand() < propensity.get(s.studentId);
          const status = present ? (rand() < 0.05 ? "Late" : "Present") : "Absent";
          return { studentId: s.studentId, studentName: s.name, status };
        }),
      });
    }
  }
  await AttendanceSession.insertMany(attendanceDocs);
  console.log(`Created ${attendanceDocs.length} attendance sessions`);

  // ---- 5. Exams and results (marks out of 100)
  const ability = new Map(students.map((s) => [s.studentId, clamp(normal(68, 13), 30, 97)]));
  const examDocs = [];
  for (const sec of sections) {
    for (const e of EXAMS) {
      examDocs.push({
        schoolId, course: sec.course, section: sec.section, academicYear: ACADEMIC_YEAR,
        title: e.title, examDate: new Date(`${e.date}T00:00:00.000Z`),
        subjects: sec.subjects.map((s) => ({ code: s.code, name: s.name, maxMarks: 100, passingMarks: 35 })),
        published: true,
      });
    }
  }
  const exams = await Examination.insertMany(examDocs);

  const sectionByKey = new Map(sections.map((s) => [`${s.course}|${s.section}`, s]));
  const resultDocs = [];
  const gradeCounts = {};
  for (const exam of exams) {
    const sec = sectionByKey.get(`${exam.course}|${exam.section}`);
    const examDrift = normal(0, 3);
    for (const s of sec.students) {
      const scores = sec.subjects.map((sub) => {
        const marks = Math.round(clamp(normal(ability.get(s.studentId) + examDrift, 8), 0, 100));
        gradeCounts[grade(marks)] = (gradeCounts[grade(marks)] || 0) + 1;
        return { code: sub.code, marks };
      });
      resultDocs.push({
        schoolId, course: exam.course, section: exam.section, academicYear: ACADEMIC_YEAR,
        examId: exam._id, studentId: s.studentId, scores, updatedBy: sec.classTeacher._id,
      });
    }
  }
  await ExaminationResult.insertMany(resultDocs);
  console.log(`Created ${exams.length} exams and ${resultDocs.length} result sheets`);

  // ---- 6. Assignments, submissions, announcements
  const workDocs = [];
  for (const sec of sections) {
    for (const sub of sec.subjects) {
      const teacher = teacherBySubject.get(sub.code);
      titlesFor(sub.code, sec.primary).forEach((title, i) => {
        const past = i === 0; // first one is already due, second is upcoming
        workDocs.push({
          _meta: { sec, past, teacher },
          schoolId, createdBy: teacher._id, course: sec.course, section: sec.section,
          type: "assignment", subject: sub.name, title,
          details: "Complete and submit before the due date. Marks: out of 20.",
          dueDate: utcDay(daysFromNow(past ? -7 : 7)),
          maxScore: 20,
          createdAt: daysFromNow(past ? -21 : -3),
        });
      });
    }
    ANNOUNCEMENTS.forEach((a) => {
      workDocs.push({
        _meta: null,
        schoolId, createdBy: sec.classTeacher._id, course: sec.course, section: sec.section,
        type: "announcement", title: a.title, details: a.details, createdAt: daysFromNow(-a.daysAgo),
      });
    });
  }
  const metas = workDocs.map((w) => w._meta);
  const works = await TeacherWork.insertMany(workDocs.map(({ _meta, ...rest }) => rest));

  const submissionDocs = [];
  works.forEach((work, i) => {
    const meta = metas[i];
    if (!meta) return; // announcement
    for (const s of meta.sec.students) {
      if (rand() > (meta.past ? 0.88 : 0.2)) continue; // not submitted
      const base = { schoolId, workId: work._id, student: s._id, studentId: s.studentId, answer: pick(ANSWERS), maxScore: 20 };
      if (meta.past && rand() < 0.75) {
        submissionDocs.push({
          ...base, status: "reviewed", feedback: pick(FEEDBACK),
          score: Math.round(clamp(normal((ability.get(s.studentId) / 100) * 20, 2), 0, 20)),
          reviewedBy: meta.teacher._id,
        });
      } else {
        submissionDocs.push({ ...base, status: "submitted" });
      }
    }
  });
  await StudentSubmission.insertMany(submissionDocs);
  console.log(`Created ${works.length} assignments/announcements and ${submissionDocs.length} submissions`);

  // ---- Summary
  console.log("\nSubject mark grade distribution (all exams):");
  ["A+", "A", "B+", "B", "C", "D", "F"].forEach((g) => console.log(`  ${g}: ${gradeCounts[g] || 0}`));
  console.log("\nTeacher logins (password: " + TEACHER_PASSWORD + "):");
  teacherDocs.forEach((t) => console.log(`  ${t.employeeId}  ${t.email}`));

  await mongoose.disconnect();
})().catch((e) => {
  console.error("Seed failed:", e.message);
  process.exit(1);
});