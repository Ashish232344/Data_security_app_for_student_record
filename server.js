
require("dotenv").config();

const express = require("express");
const path = require("node:path");

const connectDB = require("./server/config/db");
const studentRoutes = require("./server/routes/studentRoutes");
const authRoutes = require("./server/routes/authRoutes");
const campusSettingsRoutes = require("./server/routes/campusSettingsRoutes");
const moduleRecordRoutes = require("./server/routes/moduleRecordRoutes");
const campusDataRoutes = require("./server/routes/campusDataRoutes");

const app = express();

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 8000);

// Security and request middleware
app.disable("x-powered-by");

app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Cache-Control": "no-store",
  });
  next();
});

app.use(express.json({ limit: "2mb" }));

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
app.use("/api/campus-settings", campusSettingsRoutes);
app.use("/api/module-records", moduleRecordRoutes);
app.use("/api/campus-data", campusDataRoutes);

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
    await connectDB();

    app.listen(PORT, "127.0.0.1", () => {
      console.log(
        `Student Record System is running at http://127.0.0.1:${PORT}`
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
