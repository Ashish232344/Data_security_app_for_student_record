
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const Student = require("../models/Student");
const School = require("../models/School");
const { toSlug } = require("../services/tenantMigration");
const recordAuditEvent = require("../services/auditLog");
const { newSecret, encryptSecret, decryptSecret, verifyTotp, createRecoveryCodes, consumeRecoveryCode, otpAuthUri } = require("../services/mfa");
const createRateLimit = require("../middleware/rateLimit");
const {
  authenticateToken,
  allowRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();
const loginLimiter = createRateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: "Too many sign-in attempts. Wait 15 minutes and try again." });
const mfaLimiter = createRateLimit({ windowMs: 15 * 60 * 1000, max: 12, message: "Too many multifactor attempts. Wait 15 minutes and try again." });

function safeUser(user) {
  return {
    id: user._id.toString(),
    schoolId: user.schoolId?.toString?.() || "",
    schoolSlug: user.schoolSlug || "",
    name: user.name,
    schoolName: user.schoolName || "",
    email: user.email,
    role: user.role,
    studentId: user.studentId || "",
    phone: user.phone || "",
    title: user.title || "",
    department: user.department || "",
    office: user.office || "",
    employeeId: user.employeeId || "",
    qualification: user.qualification || "",
    specialization: user.specialization || "",
    joiningDate: user.joiningDate || null,
    accountStatus: user.accountStatus || "active",
    profilePhoto: user.profilePhoto || "",
    passwordChangedAt: user.passwordChangedAt || user.createdAt || null,
    mfaEnabled: Boolean(user.mfaEnabled),
  };
}

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function signAccessToken(user, school) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role, schoolId: school?._id?.toString() || null, ver: Number(user.tokenVersion || 0) },
    process.env.JWT_SECRET,
    { expiresIn: "4h", issuer: "student-record-system", audience: "student-record-system-users" }
  );
}

function signMfaChallenge(user, purpose) {
  return jwt.sign(
    { sub: user._id.toString(), mfaPurpose: purpose },
    process.env.JWT_SECRET,
    { expiresIn: "5m", issuer: "student-record-system", audience: "student-record-system-users" }
  );
}

async function readMfaChallenge(req, purpose) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const secret = process.env.JWT_SECRET;
  if (!token || !secret || secret.length < 32) return null;
  let claims;
  try { claims = jwt.verify(token, secret, { issuer: "student-record-system", audience: "student-record-system-users" }); }
  catch { return null; }
  if (!claims.sub || claims.mfaPurpose !== purpose) return null;
  const user = await User.findById(claims.sub).select("+mfaSecretEncrypted +mfaRecoveryCodes").lean();
  if (!user || !["admin", "platform_admin"].includes(user.role)) return null;
  if (user.role === "admin" && !await School.exists({ _id: user.schoolId, status: "active" })) return null;
  return user;
}

// Create the first administrator only.
router.post("/register-admin", loginLimiter, async (req, res) => {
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

    let school = await School.findOne({ isBootstrap: true });
    if (!school) {
      school = await School.create({ name: schoolName.trim(), slug: toSlug(schoolName), isBootstrap: true, status: "active" });
    }
    if (await User.exists({ schoolId: school._id, role: "admin" })) {
      return res.status(403).json({
        message: "Initial school setup is already complete.",
      });
    }

    let user;
    try {
      user = await User.create({
        schoolId: school._id,
        schoolName: school.name,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        passwordHash: await bcrypt.hash(password, 12),
        role: "admin",
      });
    } catch (error) {
      throw error;
    }
    user.schoolSlug = school.slug;

    return res.status(201).json({
      message: "Administrator account created. You can now sign in.",
      user: safeUser(user),
      school: { id: school._id, name: school.name, slug: school.slug },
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
      const accounts = await User.find({ schoolId: req.user.schoolId, role: "student" })
        .select("name email role studentId accountStatus createdAt passwordChangedAt")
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
      if (!studentId || typeof password !== "string" || password.length < 12) {
        return res.status(400).json({
          message: "Choose a student and provide a password of at least 12 characters.",
        });
      }

      const student = await Student.findOne({ schoolId: req.user.schoolId, studentId, status: { $ne: "leaved" } }).lean();
      if (!student) {
        return res.status(404).json({ message: "The active student profile could not be found." });
      }

      const email = student.email.trim().toLowerCase();
      const existingAccount = await User.findOne({ schoolId: req.user.schoolId, role: "student", studentId }).select("+passwordHash");
      const emailOwner = await User.findOne({
        schoolId: req.user.schoolId,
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
        ? await User.findOneAndUpdate(
          { _id: existingAccount._id, schoolId: req.user.schoolId },
          { name: student.name, email, passwordHash, passwordChangedAt, tokenVersion: Number(existingAccount.tokenVersion || 0) + 1 },
          { returnDocument: 'after', runValidators: true }
        )
        : await User.create({
          name: student.name,
          schoolId: req.user.schoolId,
          schoolName: req.user.schoolName || "",
          email,
          passwordHash,
          passwordChangedAt,
          role: "student",
          studentId,
        });

      await recordAuditEvent({ schoolId: req.user.schoolId, actorId: req.user.sub, actorRole: "admin", action: existingAccount ? "account.student-credentials-update" : "account.student-create", details: "A student portal account was created or updated by an administrator." });

      return res.json({
        message: `Student ID ${studentId} credentials saved.`,
        account: safeUser({ ...account.toObject(), schoolName: req.user.schoolName, schoolSlug: req.user.schoolSlug }),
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
      const account = await User.findOneAndUpdate(
        { schoolId: req.user.schoolId, role: "student", studentId },
        { $set: { accountStatus: "inactive" }, $inc: { tokenVersion: 1 } },
        { returnDocument: 'after' },
      );
      if (!account) {
        return res.status(404).json({ message: "Student portal access was not found." });
      }
      await recordAuditEvent({ schoolId: req.user.schoolId, actorId: req.user.sub, actorRole: "admin", action: "account.student-access-remove", details: "A student portal account was removed by an administrator." });
      return res.json({ message: `Portal access deactivated for student ${studentId}.` });
    } catch (error) {
      console.error("Student account removal failed:", error.message);
      return res.status(500).json({ message: "Could not remove student portal access." });
    }
  }
);

router.patch("/student-accounts/:studentId/status", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const studentId = String(req.params.studentId || "").trim();
    const { status } = req.body || {};
    if (!studentId || !["active", "inactive"].includes(status)) return res.status(400).json({ message: "Choose a valid student account status." });
    const account = await User.findOneAndUpdate(
      { schoolId: req.user.schoolId, role: "student", studentId },
      { $set: { accountStatus: status }, $inc: { tokenVersion: 1 } },
      { returnDocument: 'after', runValidators: true },
    ).select("name studentId accountStatus").lean();
    if (!account) return res.status(404).json({ message: "Student portal account was not found." });
    await recordAuditEvent({ schoolId: req.user.schoolId, actorId: req.user.sub, actorRole: "admin", action: `account.student-${status}`, details: `Student ${studentId} portal access set to ${status}.` });
    return res.json({ message: `Portal access ${status} for student ${studentId}.`, account });
  } catch (error) {
    console.error("Student account status update failed:", error.message);
    return res.status(500).json({ message: "Could not update student portal access." });
  }
});

// Log in.
router.post("/login", loginLimiter, async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !["platform_admin", "admin", "teacher", "student"].includes(role)
    ) {
      return res.status(400).json({
        message: "Provide a valid account identifier, password, and account role.",
      });
    }

    const identifier = email.trim();
    let school = null;
    let user;
    if (role === "platform_admin") {
      user = await User.findOne({ role, email: identifier.toLowerCase() }).select("+passwordHash +mfaSecretEncrypted +mfaRecoveryCodes").lean();
    } else {
      const schools = await School.find({ status: "active" }).select("_id slug name").limit(2).lean();
      const requestedSlug = typeof req.body?.schoolSlug === "string" ? req.body.schoolSlug.trim().toLowerCase() : "";
      if (requestedSlug) school = schools.find(item => item.slug === requestedSlug) || await School.findOne({ slug: requestedSlug, status: "active" }).select("_id slug name").lean();
      else if (schools.length === 1) school = schools[0];
      else if (schools.length > 1) return res.status(400).json({ message: "Enter your school's code to sign in." });
      if (school) {
        user = await User.findOne({
          schoolId: school._id,
          role,
          ...(role === "student" ? { studentId: identifier } : { email: identifier.toLowerCase() }),
        }).select("+passwordHash +mfaSecretEncrypted +mfaRecoveryCodes").lean();
      }
    }

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      await recordAuditEvent({
        schoolId: school?._id || null,
        actorRole: role,
        action: "auth.login",
        outcome: "failure",
        details: "A sign-in attempt was rejected.",
      });
      return res.status(401).json({
        message: role === "student"
          ? "Student ID or password is incorrect."
          : "Email or password is incorrect.",
      });
    }

    if (user.role === "teacher" && user.accountStatus === "inactive") {
      await recordAuditEvent({ schoolId: school?._id || null, actorId: user._id, actorRole: "teacher", action: "auth.login", outcome: "failure", details: "A deactivated teacher attempted to sign in." });
      return res.status(403).json({ message: "This teacher account is inactive. Contact your school administrator." });
    }
    if (user.role === "student" && user.accountStatus === "inactive") {
      await recordAuditEvent({ schoolId: school?._id || null, actorId: user._id, actorRole: "student", action: "auth.login", outcome: "failure", details: "A deactivated student attempted to sign in." });
      return res.status(403).json({ message: "This student account is inactive. Contact your school administrator." });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
      return res.status(500).json({
        message: "Authentication is not configured.",
      });
    }

    const token = signAccessToken(user, school);

    await recordAuditEvent({
      schoolId: school?._id || null,
      actorId: user._id,
      actorRole: user.role,
      action: "auth.login",
      details: "A user signed in successfully.",
    });

    return res.json({
      message: "Login successful.",
      token,
      user: safeUser({ ...user, schoolSlug: school?.slug || "", schoolName: school?.name || "" }),
    });
  } catch (error) {
    console.error("Login failed:", error.message);
    return res.status(500).json({
      message: "Login failed. Please try again.",
    });
  }
});

router.post("/mfa/setup", mfaLimiter, async (req, res) => {
  try {
    const user = await readMfaChallenge(req, "mfa-enroll");
    if (!user) return res.status(401).json({ message: "Your multifactor setup session expired. Sign in again." });
    if (user.mfaEnabled) return res.status(409).json({ message: "Multifactor authentication is already enabled." });
    const secret = user.mfaSecretEncrypted ? decryptSecret(user.mfaSecretEncrypted) : newSecret();
    if (!user.mfaSecretEncrypted) await User.updateOne({ _id: user._id }, { $set: { mfaSecretEncrypted: encryptSecret(secret) } });
    return res.json({ secret, otpauthUri: otpAuthUri(secret, user.email), expiresInSeconds: 300 });
  } catch (error) {
    console.error("MFA setup failed:", error.message);
    return res.status(500).json({ message: "Could not prepare multifactor setup." });
  }
});

router.post("/mfa/confirm", mfaLimiter, async (req, res) => {
  try {
    const user = await readMfaChallenge(req, "mfa-enroll");
    if (!user) return res.status(401).json({ message: "Your multifactor setup session expired. Sign in again." });
    if (user.mfaEnabled || !user.mfaSecretEncrypted) return res.status(409).json({ message: "Start multifactor setup again." });
    const secret = decryptSecret(user.mfaSecretEncrypted);
    if (!verifyTotp(secret, req.body?.code)) return res.status(400).json({ message: "That authenticator code is not valid. Try the current six-digit code." });
    const recovery = createRecoveryCodes();
    const update = await User.updateOne({ _id: user._id, mfaEnabled: { $ne: true } }, { $set: { mfaEnabled: true, mfaRecoveryCodes: recovery.hashes } });
    if (update.modifiedCount !== 1) return res.status(409).json({ message: "Multifactor authentication was already enabled. Sign in again." });
    const refreshed = await User.findById(user._id).lean();
    const school = refreshed.role === "platform_admin" ? null : await School.findOne({ _id: refreshed.schoolId, status: "active" }).select("_id name slug").lean();
    if (refreshed.role !== "platform_admin" && !school) return res.status(403).json({ message: "This school account is inactive." });
    await recordAuditEvent({ schoolId: school?._id || null, actorId: refreshed._id, actorRole: refreshed.role, action: "auth.mfa-enabled", details: "Multifactor authentication was enabled for a privileged account." });
    return res.json({ message: "Multifactor authentication is enabled. Save these one-time recovery codes securely.", token: signAccessToken(refreshed, school), user: safeUser({ ...refreshed, schoolName: school?.name || "", schoolSlug: school?.slug || "" }), recoveryCodes: recovery.codes });
  } catch (error) {
    console.error("MFA confirmation failed:", error.message);
    return res.status(500).json({ message: "Could not enable multifactor authentication." });
  }
});

router.post("/mfa/verify-login", mfaLimiter, async (req, res) => {
  try {
    const user = await readMfaChallenge(req, "mfa-login");
    if (!user || !user.mfaEnabled || !user.mfaSecretEncrypted) return res.status(401).json({ message: "Your multifactor sign-in session expired. Sign in again." });
    const supplied = typeof req.body?.code === "string" ? req.body.code.trim() : "";
    const secret = decryptSecret(user.mfaSecretEncrypted);
    let valid = verifyTotp(secret, supplied);
    let recoveryIndex = -1;
    if (!valid) { recoveryIndex = consumeRecoveryCode(user.mfaRecoveryCodes, supplied); valid = recoveryIndex >= 0; }
    if (!valid) {
      await recordAuditEvent({ schoolId: user.schoolId || null, actorId: user._id, actorRole: user.role, action: "auth.mfa-login", outcome: "failure", details: "A multifactor sign-in code was rejected." });
      return res.status(401).json({ message: "The authenticator or recovery code is incorrect." });
    }
    if (recoveryIndex >= 0) {
      const recoveryHash = user.mfaRecoveryCodes[recoveryIndex];
      const consumed = await User.updateOne({ _id: user._id, mfaRecoveryCodes: recoveryHash }, { $pull: { mfaRecoveryCodes: recoveryHash } });
      if (consumed.modifiedCount !== 1) return res.status(401).json({ message: "That recovery code has already been used." });
      const remaining = user.mfaRecoveryCodes.filter((_, index) => index !== recoveryIndex);
      user.mfaRecoveryCodes = remaining;
    }
    const school = user.role === "platform_admin" ? null : await School.findOne({ _id: user.schoolId, status: "active" }).select("_id name slug").lean();
    if (user.role !== "platform_admin" && !school) return res.status(403).json({ message: "This school account is inactive." });
    await recordAuditEvent({ schoolId: school?._id || null, actorId: user._id, actorRole: user.role, action: "auth.login", details: "A privileged user completed multifactor sign-in." });
    return res.json({ message: "Login successful.", token: signAccessToken(user, school), user: safeUser({ ...user, schoolName: school?.name || "", schoolSlug: school?.slug || "" }), recoveryCodesRemaining: user.mfaRecoveryCodes.length });
  } catch (error) {
    console.error("MFA sign-in verification failed:", error.message);
    return res.status(500).json({ message: "Could not verify multifactor sign-in." });
  }
});

async function nextTeacherEmployeeId(schoolId) {
  const teachers = await User.find({ schoolId, role: "teacher" }).select("employeeId").lean();
  const maxNum = teachers.reduce((max, t) => {
    const match = /^ID_(\d+)$/i.exec(String(t.employeeId || "").trim());
    const num = match ? parseInt(match[1], 10) : 0;
    return num > max ? num : max;
  }, 0);
  return `ID_${maxNum + 1}`;
}
// Teacher credentials are managed by administrators and stored as password hashes.
router.get("/teacher-accounts", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const accounts = await User.find({ schoolId: req.user.schoolId, role: "teacher" })
      .select("name email role employeeId phone title department office qualification specialization joiningDate accountStatus createdAt passwordChangedAt")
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
    const employeeId = typeof req.body?.employeeId === "string" ? req.body.employeeId.trim().toUpperCase() : "";
    const phone = typeof req.body?.phone === "string" ? req.body.phone.trim() : "";
    const qualification = typeof req.body?.qualification === "string" ? req.body.qualification.trim() : "";
    const specialization = typeof req.body?.specialization === "string" ? req.body.specialization.trim() : "";
    const joiningDateText = typeof req.body?.joiningDate === "string" ? req.body.joiningDate.trim() : "";
    const requestedAccountStatus = req.body?.accountStatus;
    if (["employeeId", "phone", "qualification", "specialization", "joiningDate"].some(field => req.body?.[field] !== undefined && typeof req.body[field] !== "string")) return res.status(400).json({ message: "Teacher profile fields must be text values." });
    if (!name || name.length > 100 || !validEmail(email) || employeeId.length > 40 || phone.length > 30 || qualification.length > 160 || specialization.length > 200 || (requestedAccountStatus !== undefined && !["active", "inactive"].includes(requestedAccountStatus)) || (joiningDateText && (!/^\d{4}-\d{2}-\d{2}$/.test(joiningDateText) || Number.isNaN(Date.parse(`${joiningDateText}T00:00:00.000Z`)))) || (password !== undefined && (typeof password !== "string" || password.length < 12))) {
      return res.status(400).json({ message: "Provide valid teacher details and, when setting a password, use at least 12 characters." });
    }
    const existingTeacher = originalEmail
      ? await User.findOne({ schoolId: req.user.schoolId, email: originalEmail, role: "teacher" })
      : await User.findOne({ schoolId: req.user.schoolId, email, role: "teacher" });
    const emailOwner = await User.findOne({ schoolId: req.user.schoolId, email });
    if (emailOwner && emailOwner.role !== "teacher") return res.status(409).json({ message: "That email is assigned to another portal account." });
    if (emailOwner && existingTeacher && String(emailOwner._id) !== String(existingTeacher._id)) {
      return res.status(409).json({ message: "That email is already assigned to another teacher account." });
    }
    if (!existingTeacher && (typeof password !== "string" || password.length < 12)) return res.status(400).json({ message: "Set an initial password of at least 12 characters for this teacher." });
    const finalEmployeeId = existingTeacher
      ? (req.body?.employeeId === undefined ? (existingTeacher.employeeId || "") : employeeId)
      : (employeeId || await nextTeacherEmployeeId(req.user.schoolId));
    const accountStatus = requestedAccountStatus || existingTeacher?.accountStatus || "active";
    if (finalEmployeeId && await User.exists({ schoolId: req.user.schoolId, role: "teacher", employeeId: finalEmployeeId, ...(existingTeacher ? { _id: { $ne: existingTeacher._id } } : {}) })) return res.status(409).json({ message: "That employee ID is already used by another teacher." });
    const updates = { name, email, accountStatus };
    if (req.body?.employeeId !== undefined || !existingTeacher) updates.employeeId = finalEmployeeId;
    if (req.body?.phone !== undefined || !existingTeacher) updates.phone = phone;
    if (req.body?.qualification !== undefined || !existingTeacher) updates.qualification = qualification;
    if (req.body?.specialization !== undefined || !existingTeacher) updates.specialization = specialization;
    if (req.body?.joiningDate !== undefined || !existingTeacher) updates.joiningDate = joiningDateText ? new Date(`${joiningDateText}T00:00:00.000Z`) : null;
    if (password !== undefined) { updates.passwordHash = await bcrypt.hash(password, 12); updates.passwordChangedAt = new Date(); }
    if (existingTeacher && (password !== undefined || accountStatus !== (existingTeacher.accountStatus || "active"))) updates.tokenVersion = Number(existingTeacher.tokenVersion || 0) + 1;
    const account = existingTeacher
      ? await User.findOneAndUpdate({ _id: existingTeacher._id, schoolId: req.user.schoolId }, { $set: updates }, { returnDocument: 'after', runValidators: true })
      : await User.create({ schoolId: req.user.schoolId, schoolName: req.user.schoolName, role: "teacher", ...updates });
    if (!account) return res.status(404).json({ message: "Teacher account was not found." });
    account.schoolSlug = req.user.schoolSlug;
    await recordAuditEvent({ schoolId: req.user.schoolId, actorId: req.user.sub, actorRole: "admin", action: existingTeacher ? (password !== undefined ? "account.teacher-credentials-update" : "account.teacher-profile-update") : "account.teacher-create", details: `Teacher ${finalEmployeeId || email} profile saved; account ${accountStatus}.` });
    return res.json({ message: `${email} teacher profile saved.`, account: safeUser(account) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "That teacher email or employee ID is already in use." });
    console.error("Teacher account save failed:", error.message);
    return res.status(500).json({ message: "Could not save teacher portal credentials." });
  }
});

router.patch("/teacher-accounts/:id/status", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!mongoose.isValidObjectId(req.params.id) || !["active", "inactive"].includes(status)) return res.status(400).json({ message: "Choose a valid teacher account status." });
    const account = await User.findOneAndUpdate({ _id: req.params.id, schoolId: req.user.schoolId, role: "teacher" }, { $set: { accountStatus: status }, $inc: { tokenVersion: 1 } }, { returnDocument: 'after', runValidators: true }).select("name email employeeId accountStatus").lean();
    if (!account) return res.status(404).json({ message: "Teacher account was not found." });
    await recordAuditEvent({ schoolId: req.user.schoolId, actorId: req.user.sub, actorRole: "admin", action: `account.teacher-${status}`, details: `Teacher ${account.employeeId || account.email} account set to ${status}.` });
    return res.json({ message: `${account.name}'s teacher portal access is ${status}.`, account });
  } catch (error) {
    console.error("Teacher account status update failed:", error.message);
    return res.status(500).json({ message: "Could not update teacher account status." });
  }
});

// Keep older clients safe: removal now deactivates access and preserves teaching history.
router.delete("/teacher-accounts/:email", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const email = String(req.params.email || "").trim().toLowerCase();
    const account = await User.findOneAndUpdate({ schoolId: req.user.schoolId, email, role: "teacher" }, { $set: { accountStatus: "inactive" }, $inc: { tokenVersion: 1 } }, { returnDocument: 'after' }).select("name email employeeId").lean();
    if (!account) return res.status(404).json({ message: "Teacher account was not found." });
    await recordAuditEvent({ schoolId: req.user.schoolId, actorId: req.user.sub, actorRole: "admin", action: "account.teacher-inactive", details: `Teacher ${account.employeeId || account.email} portal access deactivated.` });
    return res.json({ message: `Portal access deactivated for ${account.name}.` });
  } catch (error) {
    console.error("Teacher account deactivation failed:", error.message);
    return res.status(500).json({ message: "Could not deactivate teacher portal access." });
  }
});

// Return the currently authenticated account.
router.get("/me", authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.sub || req.user?.id || req.user?._id;

    if (!userId) {
      return res.status(401).json({ message: "Invalid login session." });
    }

    const user = await User.findOne({ _id: userId, schoolId: req.user.schoolId });
    if (!user) {
      return res.status(404).json({ message: "Account not found." });
    }

    const student = user.role === "student"
      ? await Student.findOne({ schoolId: req.user.schoolId, studentId: user.studentId, status: { $ne: "leaved" } }).lean()
      : null;

    return res.json({ user: safeUser({ ...user.toObject(), schoolName: req.user.schoolName, schoolSlug: req.user.schoolSlug }), student });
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

    if (req.user.role === "student" && (name !== undefined || email !== undefined)) {
      return res.status(403).json({ message: "Only a school administrator can change your name or email address. Submit a correction request for review." });
    }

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
      schoolId: req.user.schoolId,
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

    const user = await User.findOneAndUpdate({ _id: userId, schoolId: req.user.schoolId }, updates, {
      returnDocument: 'after',
      runValidators: true,
    });

    if (!user) {
      return res.status(404).json({ message: "Account not found." });
    }

    await recordAuditEvent({ schoolId: req.user.schoolId, actorId: user._id, actorRole: user.role, action: "profile.update", details: "A user updated their portal profile." });

    return res.json({
      message: "Profile updated successfully.",
      user: safeUser({ ...user.toObject(), schoolName: req.user.schoolName, schoolSlug: req.user.schoolSlug }),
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

    const user = await User.findOne({ _id: userId, schoolId: req.user.schoolId }).select("+passwordHash");
    if (!user) {
      return res.status(404).json({ message: "Account not found." });
    }

    if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
      return res.status(400).json({ message: "Current password is incorrect." });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.passwordChangedAt = new Date();
    user.tokenVersion = Number(user.tokenVersion || 0) + 1;
    await user.save();
    await recordAuditEvent({ schoolId: user.schoolId, actorId: user._id, actorRole: user.role, action: "auth.password-change", details: "A user changed their password." });

    return res.json({ message: "Password changed successfully. Please sign in again." });
  } catch (error) {
    console.error("Password change failed:", error.message);
    return res.status(500).json({ message: "Could not change your password." });
  }
});

module.exports = router;
