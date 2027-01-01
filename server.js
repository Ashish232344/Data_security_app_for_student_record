
require("dotenv").config();

const express = require("express");
const path = require("node:path");

const connectDB = require("./server/config/db");
const studentRoutes = require("./server/routes/studentRoutes");
const authRoutes = require("./server/routes/authRoutes");
const campusSettingsRoutes = require("./server/routes/campusSettingsRoutes");
const moduleRecordRoutes = require("./server/routes/moduleRecordRoutes");
const campusDataRoutes = require("./server/routes/campusDataRoutes");
const leaveApplicationRoutes = require("./server/routes/leaveApplicationRoutes");
const securityRoutes = require("./server/routes/securityRoutes");
const schoolRoutes = require("./server/routes/schoolRoutes");
const portalRoutes = require("./server/routes/portalRoutes");
const teacherAssignmentRoutes = require("./server/routes/teacherAssignmentRoutes");
const sectionManagementRoutes = require("./server/routes/sectionManagementRoutes");
const excelImportRoutes = require("./server/routes/excelImportRoutes");
const { migrateLegacyTenantData } = require("./server/services/tenantMigration");
const bootstrapPlatformAdmin = require("./server/services/platformBootstrap");
const encryptLegacyProofsAndDocuments = require("./server/services/encryptStoredDocuments");

const app = express();

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 8000);
const HOST = process.env.HOST || "127.0.0.1";
const isProduction = process.env.NODE_ENV === "production";
if (isProduction) app.set("trust proxy", process.env.TRUST_PROXY === "false" ? false : 1);

// Security and request middleware
app.disable("x-powered-by");

app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Cache-Control": "no-store",
    "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self'; frame-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Cross-Origin-Opener-Policy": "same-origin",
    "X-Permitted-Cross-Domain-Policies": "none",
  });
  if (isProduction && !req.secure) return res.status(426).json({ message: "HTTPS is required." });
  if (isProduction && req.secure) res.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  next();
});

app.use(express.json({ limit: "2mb", strict: true }));

app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// Existing page and asset routes
const ROUTES = {
  "/login/login.html": ["login/login.html", "text/html; charset=utf-8"],
  "/login/login.css": ["login/login.css", "text/css; charset=utf-8"],
  "/login/login.js": ["login/login.js", "text/javascript; charset=utf-8"],
  "/front/front.html": ["front/front.html", "text/html; charset=utf-8"],
  "/front/front.css": ["front/front.css", "text/css; charset=utf-8"],
  "/front/front.js": ["front/front.js", "text/javascript; charset=utf-8"],
  "/platform-admin/platform.html": ["platform-admin/platform.html", "text/html; charset=utf-8"],
  "/platform-admin/platform.css": ["platform-admin/platform.css", "text/css; charset=utf-8"],
  "/platform-admin/platform.js": ["platform-admin/platform.js", "text/javascript; charset=utf-8"],
  "/teacher-portal/teacher.html": ["teacher-portal/teacher.html", "text/html; charset=utf-8"],
  "/teacher-portal/teacher.css": ["teacher-portal/teacher.css", "text/css; charset=utf-8"],
  "/teacher-portal/teacher.js": ["teacher-portal/teacher.js", "text/javascript; charset=utf-8"],
  "/student-portal/student.html": ["student-portal/student.html", "text/html; charset=utf-8"],
  "/student-portal/student.css": ["student-portal/student.css", "text/css; charset=utf-8"],
  "/student-portal/student.js": ["student-portal/student.js", "text/javascript; charset=utf-8"],
};

// Redirect routes
app.get(["/", "/login"], (req, res) => {
  res.redirect(302, "/login/login.html");
});

app.get(
  ["/admin", "/student", "/staff", "/teacher"],
  (req, res) => {
    const portals = {
      "/admin": "admin",
      "/student": "student",
      "/staff": "teacher",
      "/teacher": "teacher",
    };

    res.redirect(
      302,
      `/login/login.html?portal=${portals[req.path]}`
    );
  }
);

app.get("/front", (req, res) => {
  res.redirect(302, "/front/front.html");
});

// Serve only the explicitly allowed files
for (const [url, [file, contentType]] of Object.entries(ROUTES)) {
  app.get(url, (req, res, next) => {
    res.type(contentType);
    res.sendFile(path.join(ROOT, file), (error) => {
      if (error && !res.headersSent) {
        next(error);
      }
    });
  });
}

// Student API
const {
  authenticateToken,
  allowRoles,
} = require("./server/middleware/authMiddleware");

app.use(
  "/api/students",
  authenticateToken,
  allowRoles("admin", "teacher"),
  studentRoutes
);
app.use("/api/auth", authRoutes);
app.use("/api/schools", schoolRoutes);
app.use("/api/portals", portalRoutes);
app.use("/api/teacher-assignments", teacherAssignmentRoutes);
app.use("/api/section-management", authenticateToken, sectionManagementRoutes);
app.use("/api/excel-import", excelImportRoutes);
app.use("/api/campus-settings", campusSettingsRoutes);
app.use("/api/module-records", moduleRecordRoutes);
app.use("/api/campus-data", campusDataRoutes);
app.use("/api/leave-applications", leaveApplicationRoutes);
app.use("/api/security", securityRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found.",
  });
});

// Central error handler
app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  console.error("Request error:", error.message);

  if (error.type === "entity.too.large") {
    return res.status(413).json({
      message: "Request body is too large.",
    });
  }

  if (error instanceof SyntaxError && error.status === 400) {
    return res.status(400).json({
      message: "Invalid JSON request body.",
    });
  }

  res.status(500).json({
    message: "Internal server error.",
  });
});

// Connect to MongoDB before accepting local requests.
async function startServer() {
  try {
    if (isProduction && !/^mongodb\+srv:\/\//i.test(process.env.MONGO_URI || "") && !/[?&]tls=true(?:&|$)/i.test(process.env.MONGO_URI || "")) {
      throw new Error("Production MongoDB connections must use mongodb+srv or tls=true.");
    }
    if (process.env.DATA_ENCRYPTION_KEY && process.env.DATA_ENCRYPTION_KEY.length < 32) {
      throw new Error("DATA_ENCRYPTION_KEY must contain at least 32 characters.");
    }
    await connectDB();
    const school = await migrateLegacyTenantData();
    if (school) console.log(`Tenant migration ready for ${school.name} (${school.slug}).`);
    const encrypted = await encryptLegacyProofsAndDocuments();
    if (encrypted.proofs || encrypted.documents) console.log(`Encrypted legacy sensitive files: ${encrypted.proofs} leave proofs, ${encrypted.documents} learning documents.`);
    if (await bootstrapPlatformAdmin()) console.log("Platform administrator account created from environment configuration.");

    app.listen(PORT, HOST, () => {
      console.log(
        `Student Record System is running at http://${HOST}:${PORT}`
      );
      console.log("Student API: http://127.0.0.1:8000/api/students");
      console.log("Press Ctrl+C to stop the server.");
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
