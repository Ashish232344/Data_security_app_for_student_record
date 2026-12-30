
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const School = require("../models/School");

async function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Authentication required.",
    });
  }

  const token = authHeader.slice(7);
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    return res.status(500).json({
      message: "Authentication is not configured.",
    });
  }

  try {
    const claims = jwt.verify(token, secret, {
      issuer: "student-record-system",
      audience: "student-record-system-users",
    });
    if (!claims.sub || claims.mfaPurpose) return res.status(401).json({ message: "Complete multifactor verification before accessing this resource." });
    const account = await User.findById(claims.sub).select("role schoolId studentId email schoolName tokenVersion mfaEnabled accountStatus").lean();
    if (!account) return res.status(401).json({ message: "This account is no longer available." });
    if (account.role === "teacher" && account.accountStatus === "inactive") return res.status(403).json({ message: "This teacher account is inactive. Contact your school administrator." });
    if (Number(claims.ver || 0) !== Number(account.tokenVersion || 0)) return res.status(401).json({ message: "This session is no longer valid. Sign in again." });
    if (account.role === "platform_admin") {
      req.user = { sub: String(account._id), role: account.role, schoolId: null, email: account.email, schoolName: "", schoolSlug: "" };
      return next();
    }
    if (!account.schoolId) return res.status(401).json({ message: "This account is no longer available." });
    const school = await School.findOne({ _id: account.schoolId, status: "active" }).select("name slug").lean();
    if (!school) return res.status(403).json({ message: "This school account is inactive. Contact your school administrator." });
    req.user = {
      sub: String(account._id),
      role: account.role,
      schoolId: account.schoolId,
      schoolName: school.name || account.schoolName || "",
      schoolSlug: school.slug,
      studentId: account.studentId || "",
      email: account.email,
    };
    return next();
  } catch {
    return res.status(401).json({
      message: "Invalid or expired authentication token.",
    });
  }
}

function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You do not have permission to perform this action.",
      });
    }

    next();
  };
}

module.exports = { authenticateToken, allowRoles };
