
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Student = require("../models/Student");
const {
  authenticateToken,
  allowRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

function safeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    schoolName: user.schoolName || "",
    email: user.email,
    role: user.role,
    studentId: user.studentId || "",
    phone: user.phone || "",
    title: user.title || "",
    department: user.department || "",
    office: user.office || "",
    profilePhoto: user.profilePhoto || "",
    passwordChangedAt: user.passwordChangedAt || user.createdAt || null,
  };
}

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Create the first administrator only.
router.post("/register-admin", async (req, res) => {
  try {
    const { name, schoolName, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof schoolName !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      name.trim().length > 100 ||
      !schoolName.trim() ||
      schoolName.trim().length > 120 ||
      !validEmail(email.trim()) ||
      password.length < 12
    ) {
      return res.status(400).json({
        message: "Provide the administrator's name, school name, valid email, and password of at least 12 characters.",
      });
    }

    if (await User.exists({ role: "admin" })) {
      return res.status(403).json({
        message: "Administrator setup is already complete.",
      });
    }

    const user = await User.create({
      name: name.trim(),
      schoolName: schoolName.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: await bcrypt.hash(password, 12),
      role: "admin",
    });

    return res.status(201).json({
      message: "Administrator account created. You can now sign in.",
      user: safeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "An account with those details already exists.",
      });
    }

    console.error("Admin registration failed:", error.message);
    return res.status(500).json({
      message: "Could not create administrator account.",
    });
  }
});

router.get(
  "/student-accounts",
  authenticateToken,
  allowRoles("admin"),
  async (req, res) => {
    try {
      const accounts = await User.find({ role: "student" })
        .select("name email role studentId createdAt passwordChangedAt")
        .sort({ name: 1 })
        .lean();
      return res.json({ accounts });
    } catch (error) {
      console.error("Student account list failed:", error.message);
      return res.status(500).json({ message: "Could not load student accounts." });
    }
  }
);

router.post(
  "/student-accounts",
  authenticateToken,
  allowRoles("admin"),
  async (req, res) => {
    try {
      const studentId = typeof req.body?.studentId === "string" ? req.body.studentId.trim() : "";
      const password = req.body?.password;
      if (!studentId || typeof password !== "string" || password.length < 6) {
        return res.status(400).json({
          message: "Choose a student and provide a password of at least 6 characters.",
        });
      }

      const student = await Student.findOne({ studentId, status: { $ne: "leaved" } }).lean();
      if (!student) {
        return res.status(404).json({ message: "The active student profile could not be found." });
      }

      const email = student.email.trim().toLowerCase();
      const existingAccount = await User.findOne({ role: "student", studentId }).select("+passwordHash");
      const emailOwner = await User.findOne({
        email,
        ...(existingAccount ? { _id: { $ne: existingAccount._id } } : {}),
      });
      if (emailOwner) {
        return res.status(409).json({
          message: "The student's email is already assigned to another portal account.",
        });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const passwordChangedAt = new Date();
      const account = existingAccount
        ? await User.findByIdAndUpdate(
          existingAccount._id,
          { name: student.name, email, passwordHash, passwordChangedAt },
          { new: true, runValidators: true }
        )
        : await User.create({
          name: student.name,
          email,
          passwordHash,
          passwordChangedAt,
          role: "student",
          studentId,
        });

      return res.json({
        message: `Student ID ${studentId} credentials saved.`,
        account: safeUser(account),
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          message: "That student or email is already assigned to another portal account.",
        });
      }
      console.error("Student account save failed:", error.message);
      return res.status(500).json({ message: "Could not save student portal credentials." });
    }
  }
);

router.delete(
  "/student-accounts/:studentId",
  authenticateToken,
  allowRoles("admin"),
  async (req, res) => {
    try {
      const studentId = String(req.params.studentId || "").trim();
      if (!studentId) {
        return res.status(400).json({ message: "A student ID is required." });
      }
      const account = await User.findOneAndDelete({ role: "student", studentId });
      if (!account) {
        return res.status(404).json({ message: "Student portal access was not found." });
      }
      return res.json({ message: `Portal access removed for student ${studentId}.` });
    } catch (error) {
      console.error("Student account removal failed:", error.message);
      return res.status(500).json({ message: "Could not remove student portal access." });
    }
  }
);

// Log in.
router.post("/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !["admin", "teacher", "student"].includes(role)
    ) {
      return res.status(400).json({
        message: "Provide a valid account identifier, password, and account role.",
      });
    }

    const identifier = email.trim();
    const user = await User.findOne(
      role === "student"
        ? { studentId: identifier, role }
        : { email: identifier.toLowerCase(), role }
    ).select("+passwordHash").lean();

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({
        message: role === "student"
          ? "Student ID or password is incorrect."
          : "Email or password is incorrect.",
      });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
      return res.status(500).json({
        message: "Authentication is not configured.",
      });
    }

    const token = jwt.sign(
      { sub: user._id.toString(), role: user.role },
      secret,
      {
        expiresIn: "12h",
        issuer: "student-record-system",
        audience: "student-record-system-users",
      }
    );

    return res.json({
      message: "Login successful.",
      token,
      user: safeUser(user),
    });
  } catch (error) {
    console.error("Login failed:", error.message);
    return res.status(500).json({
      message: "Login failed. Please try again.",
    });
  }
});

// Teacher credentials are managed by administrators and stored as password hashes.
router.get("/teacher-accounts", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const accounts = await User.find({ role: "teacher" })
      .select("name email role createdAt passwordChangedAt")
      .sort({ name: 1 }).lean();
    return res.json({ accounts });
  } catch (error) {
    console.error("Teacher account list failed:", error.message);
    return res.status(500).json({ message: "Could not load teacher accounts." });
  }
});

router.post("/teacher-accounts", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const originalEmail = typeof req.body?.originalEmail === "string" ? req.body.originalEmail.trim().toLowerCase() : "";
    const password = req.body?.password;
    if (!name || name.length > 100 || !validEmail(email) || typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ message: "Provide a teacher name, valid email, and password of at least 6 characters." });
    }
    const existingTeacher = originalEmail
      ? await User.findOne({ email: originalEmail, role: "teacher" })
      : await User.findOne({ email, role: "teacher" });
    const emailOwner = await User.findOne({ email });
    if (emailOwner && emailOwner.role !== "teacher") return res.status(409).json({ message: "That email is assigned to another portal account." });
    if (emailOwner && existingTeacher && String(emailOwner._id) !== String(existingTeacher._id)) {
      return res.status(409).json({ message: "That email is already assigned to another teacher account." });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const passwordChangedAt = new Date();
    const account = existingTeacher
      ? await User.findByIdAndUpdate(existingTeacher._id, { name, email, passwordHash, passwordChangedAt }, { new: true, runValidators: true })
      : await User.create({ name, email, passwordHash, passwordChangedAt, role: "teacher" });
    return res.json({ message: `${email} teacher credentials saved.`, account: safeUser(account) });
  } catch (error) {
    console.error("Teacher account save failed:", error.message);
    return res.status(500).json({ message: "Could not save teacher portal credentials." });
  }
});

router.delete("/teacher-accounts/:email", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const email = String(req.params.email || "").trim().toLowerCase();
    const account = await User.findOneAndDelete({ email, role: "teacher" });
    if (!account) return res.status(404).json({ message: "Teacher portal access was not found." });
    return res.json({ message: `Portal access removed for ${email}.` });
  } catch (error) {
    console.error("Teacher account removal failed:", error.message);
    return res.status(500).json({ message: "Could not remove teacher portal access." });
  }
});

// Return the currently authenticated account.
router.get("/me", authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.sub || req.user?.id || req.user?._id;

    if (!userId) {
      return res.status(401).json({ message: "Invalid login session." });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "Account not found." });
    }

    const student = user.role === "student"
      ? await Student.findOne({ studentId: user.studentId, status: { $ne: "leaved" } }).lean()
      : null;

    return res.json({ user: safeUser(user), student });
  } catch (error) {
    console.error("Profile lookup failed:", error.message);
    return res.status(500).json({ message: "Could not load your profile." });
  }
});

// Update the authenticated user's profile, never their role or password.
router.patch("/me", authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.sub || req.user?.id || req.user?._id;
    if (!userId) {
      return res.status(401).json({ message: "Invalid login session." });
    }

    const { name, email, phone, title, department, office, profilePhoto } =
      req.body;

    if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
      return res.status(400).json({
        message: "Name is required and must be at most 100 characters.",
      });
    }

    if (typeof email !== "string" || !validEmail(email.trim())) {
      return res.status(400).json({ message: "Enter a valid email address." });
    }

    for (const field of ["phone", "title", "department", "office"]) {
      if (req.body[field] !== undefined && typeof req.body[field] !== "string") {
        return res.status(400).json({ message: `Invalid ${field} value.` });
      }
    }

    if (
      profilePhoto !== undefined &&
      (typeof profilePhoto !== "string" ||
        (profilePhoto && !/^data:image\/(png|jpeg|webp);base64,/.test(profilePhoto)) ||
        profilePhoto.length > 1_500_000)
    ) {
      return res.status(400).json({
        message: "Profile photo must be a PNG, JPG, or WebP image under 1 MB.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const duplicate = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: userId },
    });

    if (duplicate) {
      return res.status(409).json({
        message: "That email is already in use by another account.",
      });
    }

    const updates = {
      name: name.trim(),
      email: normalizedEmail,
    };

    for (const field of ["phone", "title", "department", "office", "profilePhoto"]) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field].trim
          ? req.body[field].trim()
          : req.body[field];
      }
    }

    const user = await User.findByIdAndUpdate(userId, updates, {
      new: true,
      runValidators: true,
    });

    if (!user) {
      return res.status(404).json({ message: "Account not found." });
    }

    return res.json({
      message: "Profile updated successfully.",
      user: safeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "That email is already in use by another account.",
      });
    }

    console.error("Profile update failed:", error.message);
    return res.status(500).json({ message: "Could not update your profile." });
  }
});

// Change password after verifying the current password.
router.post("/change-password", authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.sub || req.user?.id || req.user?._id;
    const { currentPassword, newPassword } = req.body;

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      newPassword.length < 12
    ) {
      return res.status(400).json({
        message: "Provide your current password and a new password of at least 12 characters.",
      });
    }

    const user = await User.findById(userId).select("+passwordHash");
    if (!user) {
      return res.status(404).json({ message: "Account not found." });
    }

    if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
      return res.status(400).json({ message: "Current password is incorrect." });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.passwordChangedAt = new Date();
    await user.save();

    return res.json({ message: "Password changed successfully. Please sign in again." });
  } catch (error) {
    console.error("Password change failed:", error.message);
    return res.status(500).json({ message: "Could not change your password." });
  }
});

module.exports = router;
