require("dotenv").config();
const mongoose = require("mongoose");
const fs = require("fs");
const bcrypt = require("bcryptjs");
const { parse } = require("csv-parse/sync");

const connectDB = require("../server/config/db");
const Student = require("../server/models/Student");
const User = require("../server/models/User");
const School = require("../server/models/School");

const STUDENT_PASSWORD = process.env.STUDENT_PASSWORD;

if (!STUDENT_PASSWORD) {
  throw new Error("Set STUDENT_PASSWORD in your .env file");
}

(async () => {
  await connectDB();

   let school = process.env.SCHOOL_ID
    ? await School.findById(process.env.SCHOOL_ID)
    : await School.findOne({ isBootstrap: { $ne: true } });

  if (!school) {
    school = await School.create({
      name: "Demo School",
      slug: "demo-school",
      status: "active",
    });
    await User.create({
      schoolId: school._id,
      schoolName: school.name,
      name: "Demo Admin",
      email: "admin@demoschool.example.com",
      passwordHash: await bcrypt.hash("Admin@123", 12),
      role: "admin",
    });
    console.log("Created Demo School with admin admin@demoschool.example.com / Admin@123");
  }
  console.log(`Seeding into school: ${school.name || school._id}`);
  console.log(`Database: ${mongoose.connection.name}`);

  const rows = parse(fs.readFileSync("./data/students_dataset.csv"), {
    columns: true,
    skip_empty_lines: true,
  });

  // Hash once and reuse it
  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 12);

  const students = [];
  const users = [];

  for (const r of rows) {
    const [grade, section] = r.class.split("-");
    students.push({
      schoolId: school._id,
      studentId: r.student_id,
      name: r.name,
      email: r.email,
      course:grade,
      section,
      semester: Number(grade),
      gender: r.gender,
      date_of_birth: r.date_of_birth,
      blood_group: r.blood_group,
      father_name: r.father_guardian_name,
      father_phone: r.father_guardian_phone,
      mother_name: r.mother_name,
      mother_phone: r.mother_phone,
      parent_contact: r.father_guardian_phone,
      address: `${r.city}, ${r.state}`,
      city: r.city,
      state: r.state,
      postal_code: r.postal_code,
      country: r.country,
      status: "active",
    });

    users.push({
      schoolId: school._id,
      schoolName: school.name || "",
      name: r.name,
      email: r.email,
      passwordHash,
      role: "student",
      studentId: r.student_id,
      phone: r.father_guardian_phone,
    });
  }

  // Makes re-running safe
  const seededEmail = /@example\.com$/;
  await Student.deleteMany({ schoolId: school._id, email: seededEmail });
  await User.deleteMany({ schoolId: school._id, role: "student", email: seededEmail });

  const s = await Student.insertMany(students);
  const u = await User.insertMany(users);
  console.log(`Imported ${s.length} students and ${u.length} login accounts`);
  console.log(`Login with any student email + password: ${DEFAULT_PASSWORD}`);

  await mongoose.disconnect();
})().catch((e) => {
  console.error("Seed failed:", e.message);
  process.exit(1);
});