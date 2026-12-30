const User = require("../models/User");
const Student = require("../models/Student");
const CampusSettings = require("../models/CampusSettings");
const CampusData = require("../models/CampusData");
const ModuleRecord = require("../models/ModuleRecord");
const LeaveApplication = require("../models/LeaveApplication");
const SectionSeat = require("../models/SectionSeat");
const ClassSection = require("../models/ClassSection");
const AuditEvent = require("../models/AuditEvent");
const School = require("../models/School");
const SupportTicket = require("../models/SupportTicket");
const TeacherAssignment = require("../models/TeacherAssignment");
const TeacherWork = require("../models/TeacherWork");
const AttendanceSession = require("../models/AttendanceSession");
const StudentSubmission = require("../models/StudentSubmission");
const CorrectionRequest = require("../models/CorrectionRequest");
const SectionSubject = require("../models/SectionSubject");
const TimetableEntry = require("../models/TimetableEntry");
const Examination = require("../models/Examination");
const ExaminationResult = require("../models/ExaminationResult");
const TeacherLeaveApplication = require("../models/TeacherLeaveApplication");

const tenantModels = [User, Student, CampusSettings, CampusData, ModuleRecord, LeaveApplication, TeacherLeaveApplication, SectionSeat, ClassSection, AuditEvent, SupportTicket, TeacherAssignment, TeacherWork, AttendanceSession, StudentSubmission, CorrectionRequest, SectionSubject, TimetableEntry, Examination, ExaminationResult];

function toSlug(value) {
  return String(value || "school").normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 72) || "school";
}

async function getBootstrapSchool() {
  const existing = await School.findOne({ isBootstrap: true }).lean();
  if (existing) return existing;

  const [account, settings] = await Promise.all([
    User.findOne({}).sort({ createdAt: 1 }).select("schoolName").lean(),
    CampusSettings.findOne({ key: "default" }).select("name").lean(),
  ]);
  if (!account && !settings) {
    const existingRecords = await Promise.all(tenantModels.map(Model => Model.exists({})));
    const hasExistingData = existingRecords.some(Boolean);
    if (!hasExistingData) return null;
  }
  const name = String(account?.schoolName || settings?.name || "ABC SCHOOL").trim() || "ABC SCHOOL";
  let slug = toSlug(name);
  let suffix = 2;
  while (await School.exists({ slug })) slug = `${toSlug(name).slice(0, 68)}-${suffix++}`;
  return School.create({ name, slug, isBootstrap: true, status: "active" });
}

async function dropObsoleteUniqueIndexes(Model, obsoleteNames) {
  const collection = Model.collection;
  const existing = await collection.indexes().catch(() => []);
  for (const name of obsoleteNames) {
    if (existing.some(index => index.name === name)) await collection.dropIndex(name);
  }
}

async function migrateLegacyTenantData() {
  const school = await getBootstrapSchool();
  if (school) {
    for (const Model of tenantModels) {
      const missingTenantFilter = Model === User
        ? { role: { $ne: "platform_admin" }, $or: [{ schoolId: { $exists: false } }, { schoolId: null }] }
        : { $or: [{ schoolId: { $exists: false } }, { schoolId: null }] };
      await Model.collection.updateMany(
        missingTenantFilter,
        { $set: { schoolId: school._id } }
      );
    }
  }

  await Promise.all([
    dropObsoleteUniqueIndexes(User, ["email_1", "studentId_1"]),
    dropObsoleteUniqueIndexes(Student, ["studentId_1"]),
    dropObsoleteUniqueIndexes(CampusSettings, ["key_1"]),
    dropObsoleteUniqueIndexes(CampusData, ["key_1"]),
    dropObsoleteUniqueIndexes(SectionSeat, ["course_1_section_1_seatNumber_1", "course_1_section_1_student_1"]),
    dropObsoleteUniqueIndexes(TeacherAssignment, ["schoolId_1_teacherId_1_course_1_section_1", "schoolId_1_course_1_section_1_isClassTeacher_1"]),
  ]);

  const schools = await School.find({ status: "active" }).select("_id").lean();
  for (const item of schools) {
    const settings = await CampusSettings.findOne({ schoolId: item._id, key: "default" }).select("academicYear").lean();
    const currentAcademicYear = String(settings?.academicYear || `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`).trim().slice(0, 20);
    await TeacherAssignment.collection.updateMany({ schoolId: item._id, $or: [{ academicYear: { $exists: false } }, { academicYear: "" }] }, { $set: { academicYear: currentAcademicYear } });
  }

  for (const Model of [School, ...tenantModels]) await Model.createIndexes();
  return school?.toObject ? school.toObject() : school;
}

module.exports = { migrateLegacyTenantData, toSlug };
