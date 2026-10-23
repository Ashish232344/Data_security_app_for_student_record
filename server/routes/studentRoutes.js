const express = require("express");
const mongoose = require("mongoose");
const Student = require("../models/Student");

const router = express.Router();

// GET /api/students — list students
router.get("/", async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 }).lean();

    res.json({
      count: students.length,
      students
    });
  } catch (error) {
    console.error("Fetch students failed:", error);
    res.status(500).json({ message: "Failed to load students." });
  }
});

// POST /api/students — add a student
router.post("/", async (req, res) => {
  try {
    const student = await Student.create(validateStudent(req.body));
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
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid student ID." });
    }

    const updates = validateStudent(req.body);

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!student) {
      return res.status(404).json({ message: "Student not found." });
    }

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
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid student ID." });
    }

    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({ message: "Student not found." });
    }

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

  if (!studentId || !name || !course) {
    const error = new Error(
      "Student ID, name, and course are required."
    );
    error.status = 400;
    throw error;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const error = new Error("Enter a valid email address.");
    error.status = 400;
    throw error;
  }

  const allowedClasses = [
    "Nursery", "LKG", "UKG",
    ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`)
  ];

  if (!allowedClasses.includes(course)) {
    const error = new Error("Please select a valid class from Nursery to Class 12.");
    error.status = 400;
    throw error;
  }

  const updates = { studentId, name, email, course };
  const profileFields = [
    "phone",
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

module.exports = router;
