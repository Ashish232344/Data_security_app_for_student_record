require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../server/config/db");
const School = require("../server/models/School");
const Student = require("../server/models/Student");
const User = require("../server/models/User");
const Examination = require("../server/models/Examination");
const ExaminationResult = require("../server/models/ExaminationResult");

const ACADEMIC_YEAR = "2026-27";
const STUDENT_EMAIL = /@example\.com$/;

const EXAMS = [
  { title: "Unit Test 1", date: "2026-07-20" },
  { title: "Mid-Term Examination", date: "2026-09-21" },
  { title: "Unit Test 2", date: "2026-11-02" },
];

const SUBJECT_CATALOG = {
  ENG: { code: "ENG", name: "English" },
  MAT: { code: "MAT", name: "Mathematics" },
  SCI: { code: "SCI", name: "Science" },
  SST: { code: "SST", name: "Social Science" },
  HIN: { code: "HIN", name: "Hindi" },
  CSC: { code: "CSC", name: "Computer Science" },
  EVS: { code: "EVS", name: "Environmental Studies" },
  ART: { code: "ART", name: "Art & Craft" },
};

function normCourse(course) {
  return String(course).toUpperCase().replace(/^CLASS\s*/, "").trim();
}

function isPreprimary(course) {
  return ["LKG", "UKG"].includes(normCourse(course));
}

function isPrimary(course) {
  const n = Number(normCourse(course));
  return isPreprimary(course) || (n >= 1 && n <= 5);
}

function subjectCodesFor(course) {
  if (isPreprimary(course)) return ["ENG", "MAT", "HIN", "EVS", "ART"];
  if (isPrimary(course)) return ["ENG", "MAT", "HIN", "EVS", "CSC"];
  return ["ENG", "MAT", "SCI", "SST", "HIN", "CSC"];
}

// Seeded random: produces the same marks each time this script runs.
function mulberry32(seed) {
  return function () {
    let a = (seed += 0x6d2b79f5);
    a = Math.imul(a ^ (a >>> 15), 1 | a);
    a ^= a + Math.imul(a ^ (a >>> 7), 61 | a);
    return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(2026);

function normal(mean, sd) {
  const u = 1 - rand();
  const v = rand();
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function clamp(n, low, high) {
  return Math.min(high, Math.max(low, n));
}

(async () => {
  await connectDB();

  const sampleStudent = await Student.findOne({
    email: STUDENT_EMAIL,
  }).lean();

  if (!sampleStudent) {
    throw new Error("No seeded students found. Run scripts/seedStudents.js first.");
  }

  const schoolId = sampleStudent.schoolId;
  const school = await School.findById(schoolId).lean();

  const teacher = await User.findOne({
    schoolId,
    role: "teacher",
  }).lean();

  if (!teacher) {
    throw new Error("No teacher found for this school. Run scripts/seedAcademics.js first.");
  }

  const students = await Student.find({
    schoolId,
    email: STUDENT_EMAIL,
  }).lean();

  console.log(`Seeding results into school: ${school ? school.name : schoolId}`);
  console.log(`Database: ${mongoose.connection.name}`);

  // Group students by course and section.
  const sectionMap = new Map();

  for (const student of students) {
    const key = `${student.course}|${student.section}`;

    if (!sectionMap.has(key)) {
      sectionMap.set(key, {
        course: student.course,
        section: student.section,
        students: [],
      });
    }

    sectionMap.get(key).students.push(student);
  }

  const sections = [...sectionMap.values()];

  // Replace exams for this academic year and their associated results.
  const oldExams = await Examination.find({
    schoolId,
    academicYear: ACADEMIC_YEAR,
  })
    .select("_id")
    .lean();

  const oldExamIds = oldExams.map((exam) => exam._id);

  if (oldExamIds.length) {
    await ExaminationResult.deleteMany({
      schoolId,
      examId: { $in: oldExamIds },
    });

    await Examination.deleteMany({
      _id: { $in: oldExamIds },
    });
  }

  const examDocs = [];

  for (const section of sections) {
    const subjects = subjectCodesFor(section.course).map(
      (code) => SUBJECT_CATALOG[code]
    );

    for (const exam of EXAMS) {
      examDocs.push({
        schoolId,
        course: section.course,
        section: section.section,
        academicYear: ACADEMIC_YEAR,
        title: exam.title,
        examDate: new Date(`${exam.date}T00:00:00.000Z`),
        subjects: subjects.map((subject) => ({
          code: subject.code,
          name: subject.name,
          maxMarks: 100,
          passingMarks: 35,
        })),
        published: true,
      });
    }
  }

  const exams = await Examination.insertMany(examDocs);

  const studentsBySection = new Map(
    sections.map((section) => [
      `${section.course}|${section.section}`,
      section,
    ])
  );

  // Give each student a consistent underlying ability, then vary marks slightly
  // between exams and subjects.
  const abilityByStudent = new Map(
    students.map((student) => [
      student.studentId,
      clamp(normal(68, 13), 30, 97),
    ])
  );

  const resultDocs = [];

  for (const exam of exams) {
    const section = studentsBySection.get(`${exam.course}|${exam.section}`);
    const examDrift = normal(0, 3);

    for (const student of section.students) {
      const scores = exam.subjects.map((subject) => ({
        code: subject.code,
        marks: Math.round(
          clamp(
            normal(abilityByStudent.get(student.studentId) + examDrift, 8),
            0,
            subject.maxMarks
          )
        ),
      }));

      resultDocs.push({
        schoolId,
        course: exam.course,
        section: exam.section,
        academicYear: ACADEMIC_YEAR,
        examId: exam._id,
        studentId: student.studentId,
        scores,
        updatedBy: teacher._id,
      });
    }
  }

  await ExaminationResult.insertMany(resultDocs);

  console.log(`Created ${exams.length} exams`);
  console.log(`Created ${resultDocs.length} result sheets`);

  await mongoose.disconnect();
})().catch(async (error) => {
  console.error("Seed failed:", error.message);

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  process.exit(1);
});
