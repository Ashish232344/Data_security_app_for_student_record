require("dotenv").config();
const mongoose = require("mongoose");

const connectDB = require("../server/config/db");
const Student = require("../server/models/Student");
const User = require("../server/models/User");
const TeacherAssignment = require("../server/models/TeacherAssignment");
const LeaveApplication = require("../server/models/LeaveApplication");

// ---------------------------------------------------------------- settings
const TOTAL_APPLICATIONS = 70;
const STUDENT_EMAIL = /@example\.com$/;
const ACADEMIC_YEAR = "2026-27";
const PROOF_PREFIX = "leave_letter_"; // used to find/remove seeded records on re-run

// How the "section" text is stored on a leave application. The schema only says
// "string". If the teacher view doesn't list these requests, check how your
// create-leave route builds `section` and change this function to match.
const sectionLabel = (s) => `Class ${s.course} - Section ${s.section}`;

// If proofs fail to open in the app, your route may expect a data URL instead of
// raw base64. Set this to true and re-run.
const PROOF_AS_DATA_URL = false;

// Students that always get a Pending request, so you can see one when logged in.
const FORCED_PENDING = ["STU20260001", "STU20260009"];

const REASONS = [
  { text: "Fever and cold. The doctor has advised rest.", kind: "medical" },
  { text: "Stomach infection and weakness. Doctor advised rest for a few days.", kind: "medical" },
  { text: "Dental treatment appointment.", kind: "medical" },
  { text: "Viral fever with body pain.", kind: "medical" },
  { text: "Routine medical check-up at the hospital.", kind: "medical" },
  { text: "Attending a cousin's wedding out of station.", kind: "family" },
  { text: "Family function at our native place.", kind: "family" },
  { text: "Death in the family. Need to travel.", kind: "family" },
  { text: "Visiting grandparents who are unwell.", kind: "family" },
  { text: "Family trip planned earlier during the festival season.", kind: "family" },
];
const APPROVE_REMARKS = [
  "Approved. Please catch up on the missed classwork.",
  "Approved. Get well soon.",
  "Approved. Submit pending assignments after you return.",
  "Approved.",
];
const REJECT_REMARKS = [
  "Rejected. The proof provided is not sufficient. Please resubmit with a proper document.",
  "Rejected. Unit test is scheduled on these dates.",
  "Rejected. Too many leaves taken recently. Please meet the class teacher.",
];

// ---------------------------------------------------------------- helpers
function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(777);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const randInt = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
const utcDay = (d) => new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
const addDays = (d, n) => new Date(d.getTime() + n * 86400000);
const fmt = (d) => d.toISOString().slice(0, 10);

// Minimal single-page PDF (plain ASCII text) returned as base64.
function buildPdfBase64(lines) {
  const esc = (s) => String(s).replace(/[^\x20-\x7e]/g, "?").replace(/[\\()]/g, "\\$&");
  const stream = `BT\n/F1 13 Tf\n72 760 Td\n22 TL\n${lines.map((l) => `(${esc(l)}) Tj T*`).join("\n")}\nET`;
  const objs = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 5 0 R /Resources << /Font << /F1 4 0 R >> >> >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [];
  objs.forEach((o, i) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, "latin1").toString("base64");
}

// ---------------------------------------------------------------- main
(async () => {
  await connectDB();

  const sample = await Student.findOne({ email: STUDENT_EMAIL }).lean();
  if (!sample) throw new Error("No seeded students found. Run scripts/seedStudents.js first.");
  const schoolId = sample.schoolId;
  console.log(`Database: ${mongoose.connection.name}`);

  const students = await Student.find({ schoolId, email: STUDENT_EMAIL }).lean();
  const adminUser = await User.findOne({ schoolId, role: "admin" }).select("_id").lean();

  // Class teacher per course+section (from seedAcademics.js), falling back to the admin
  const classTeachers = await TeacherAssignment.find({ schoolId, academicYear: ACADEMIC_YEAR, isClassTeacher: true }).lean();
  const reviewerFor = new Map(classTeachers.map((t) => [`${t.course}|${t.section}`, t.teacherId]));

  // Remove earlier seeded leave applications
  const removed = await LeaveApplication.deleteMany({ schoolId, proofName: new RegExp(`^${PROOF_PREFIX}`) });
  if (removed.deletedCount) console.log(`Removed ${removed.deletedCount} earlier seeded leave applications`);

  // Choose students: forced ones first, then a random selection
  const byId = new Map(students.map((s) => [s.studentId, s]));
  const chosen = [];
  FORCED_PENDING.forEach((id) => byId.has(id) && chosen.push({ student: byId.get(id), forcePending: true }));
  const shuffled = [...students].sort(() => rand() - 0.5);
  for (const s of shuffled) {
    if (chosen.length >= TOTAL_APPLICATIONS) break;
    chosen.push({ student: s, forcePending: false });
  }
  // Give some students a second request (an older approved one) so histories look real
  [0, 1].forEach((i) => chosen[i] && chosen.push({ student: chosen[i].student, forcePending: false, forceStatus: "Approved" }));

  const today = utcDay(new Date());
  const docs = [];
  const counts = { Pending: 0, Approved: 0, Rejected: 0 };

  for (const { student: s, forcePending, forceStatus } of chosen) {
    const r = rand();
    const status = forceStatus || (forcePending ? "Pending" : r < 0.4 ? "Pending" : r < 0.8 ? "Approved" : "Rejected");
    const reason = pick(REASONS);
    const length = randInt(1, 4);

    let from;
    if (status === "Pending") {
      from = rand() < 0.5 ? addDays(today, randInt(1, 10)) : addDays(today, -randInt(0, 2));
    } else {
      from = addDays(today, -randInt(forceStatus ? 25 : 3, 40));
    }
    const to = addDays(from, length - 1);
    const createdAt = status === "Pending" ? addDays(today, -randInt(0, 2)) : addDays(from, -randInt(1, 3));
    const updatedAt = status === "Pending" ? createdAt : addDays(createdAt, randInt(1, 2));

    const guardian = s.father_name || "Parent";
    const lines = reason.kind === "medical"
      ? [
          "MEDICAL CERTIFICATE (SAMPLE - DEMO DATA)", "",
          `This is to certify that ${s.name} (${s.studentId})`,
          `was examined and advised rest from ${fmt(from)} to ${fmt(to)}.`, "",
          `Remarks: ${reason.text}`, "",
          "Issued by: Dr. R. Kulkarni, General Physician",
        ]
      : [
          "LETTER FROM PARENT / GUARDIAN (SAMPLE - DEMO DATA)", "",
          `I request leave for my ward ${s.name} (${s.studentId})`,
          `from ${fmt(from)} to ${fmt(to)}.`, "",
          `Reason: ${reason.text}`, "",
          `Signed: ${guardian}`,
        ];
    const base64 = buildPdfBase64(lines);

    const reviewed = status !== "Pending";
    const reviewer = reviewed ? reviewerFor.get(`${s.course}|${s.section}`) || (adminUser && adminUser._id) || null : null;
    counts[status]++;

    docs.push({
      schoolId,
      student: s._id,
      studentName: s.name,
      usn: s.studentId,
      section: sectionLabel(s),
      reason: reason.text,
      fromDate: from,
      toDate: to,
      proofName: `${PROOF_PREFIX}${s.studentId}.pdf`,
      proofType: "application/pdf",
      proofData: PROOF_AS_DATA_URL ? `data:application/pdf;base64,${base64}` : base64,
      status,
      reviewerId: reviewer,
      reviewRemarks: status === "Approved" ? pick(APPROVE_REMARKS) : status === "Rejected" ? pick(REJECT_REMARKS) : "",
      createdAt,
      updatedAt,
    });
  }

  await LeaveApplication.insertMany(docs);
  console.log(`Created ${docs.length} leave applications: ${counts.Pending} pending, ${counts.Approved} approved, ${counts.Rejected} rejected`);
  console.log(`Pending requests exist for: ${FORCED_PENDING.join(", ")}`);

  await mongoose.disconnect();
})().catch((e) => {
  console.error("Seed failed:", e.message);
  process.exit(1);
});