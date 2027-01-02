const express = require("express");
const CampusSettings = require("../models/CampusSettings");
const School = require("../models/School");
const TimetableEntry = require("../models/TimetableEntry");
const { academicYearForSchool } = require("../services/academicYear");
const { authenticateToken, allowRoles } = require("../middleware/authMiddleware");

const router = express.Router();
const fields = ["name", "establishmentYear", "email", "phone", "website", "principal", "hours", "tagline", "address", "supportEmail", "supportPhone", "portalWelcome", "logoData"];
const limits = { name: 80, establishmentYear: 4, email: 120, phone: 30, website: 180, principal: 100, hours: 100, tagline: 160, address: 300, supportEmail: 120, supportPhone: 30, portalWelcome: 500, logoData: 1_400_000 };
const validEmail = value => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

function validEstablishmentYear(value) {
  if (!value) return true;
  const year = Number(value);
  return /^\d{4}$/.test(value) && year >= 1800 && year <= new Date().getFullYear();
}

function validLogoData(dataUrl) {
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
  if (!match) return false;
  const [, type, encoded] = match;
  const bytes = Buffer.from(encoded, "base64");
  if (!bytes.length || bytes.length > 1_048_576 || bytes.toString("base64") !== encoded) return false;

  if (type === "png") {
    return bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  }
  if (type === "jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  return bytes.length >= 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP";
}

router.get("/", authenticateToken, allowRoles("admin", "teacher", "student"), async (req, res) => {
  try {
    const projection = req.user.role === "admin"
      ? undefined
      : "name establishmentYear establishmentDate tagline portalWelcome logoData lunchStart lunchEnd";
    let settingsQuery = CampusSettings.findOne({ schoolId: req.user.schoolId, key: "default" });
    if (projection) settingsQuery = settingsQuery.select(projection);
    let settings = await settingsQuery.lean();
    if (!settings) settings = { name: "Students Record", establishmentYear: "", establishmentDate: "", email: "", phone: "", website: "", principal: "", hours: "", tagline: "", address: "", supportEmail: "", supportPhone: "", portalWelcome: "", logoData: "", lunchStart: "", lunchEnd: "" };
    const legacyYear = settings.establishmentDate?.slice(0, 4) || "";
    settings.establishmentYear = settings.establishmentYear || (validEstablishmentYear(legacyYear) ? legacyYear : "");
    if (req.user.role !== "admin") {
      settings = {
        name: settings.name,
        establishmentYear: settings.establishmentYear,
        tagline: settings.tagline,
        portalWelcome: settings.portalWelcome,
        logoData: settings.logoData,
        lunchStart: settings.lunchStart || "",
        lunchEnd: settings.lunchEnd || "",
      };
    }
    res.json({ settings });
  } catch (error) {
    console.error("Campus settings fetch failed:", error.message);
    res.status(500).json({ message: "Could not load campus settings." });
  }
});

router.put("/", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const updates = {};
    for (const field of fields) {
      const value = req.body?.[field];
      if (value === undefined) continue;
      if (typeof value !== "string" || value.length > limits[field]) {
        return res.status(400).json({ message: `Invalid ${field} value or it is too long.` });
      }
      updates[field] = value.trim();
    }
    if (typeof updates.name !== "string" || !updates.name?.trim()) {
      return res.status(400).json({ message: "Campus name is required." });
    }
    if (updates.establishmentYear !== undefined && !validEstablishmentYear(updates.establishmentYear)) {
      return res.status(400).json({ message: "Enter a valid four-digit establishment year that is not in the future." });
    }
    if (updates.email !== undefined && !validEmail(updates.email)) {
      return res.status(400).json({ message: "Enter a valid campus email address." });
    }
    if (updates.supportEmail !== undefined && !validEmail(updates.supportEmail)) {
      return res.status(400).json({ message: "Enter a valid student support email address." });
    }
    if (updates.website && !/^https?:\/\//i.test(updates.website)) {
      return res.status(400).json({ message: "Website must begin with http:// or https://." });
    }
    if (updates.logoData && !validLogoData(updates.logoData)) {
      return res.status(400).json({ message: "Campus logo must be a PNG, JPG, or WebP image." });
    }

    const settings = await CampusSettings.findOneAndUpdate(
      { schoolId: req.user.schoolId, key: "default" },
      { $set: updates, $setOnInsert: { schoolId: req.user.schoolId, key: "default" } },
      { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).lean();
    if (updates.name) await School.updateOne({ _id: req.user.schoolId }, { $set: { name: updates.name } });
    res.json({ message: "Campus settings saved to MongoDB.", settings });
  } catch (error) {
    console.error("Campus settings save failed:", error.message);
    res.status(500).json({ message: "Could not save campus settings." });
  }
});

router.patch("/lunch", authenticateToken, allowRoles("admin"), async (req, res) => {
  try {
    const lunchStart = typeof req.body?.lunchStart === "string" ? req.body.lunchStart.trim() : "";
    const lunchEnd = typeof req.body?.lunchEnd === "string" ? req.body.lunchEnd.trim() : "";
    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (!timePattern.test(lunchStart) || !timePattern.test(lunchEnd) || lunchStart >= lunchEnd) {
      return res.status(400).json({ message: "Enter a valid lunch start and end time." });
    }

    const academicYear = await academicYearForSchool(req.user.schoolId);
    const overlappingPeriod = await TimetableEntry.exists({
      schoolId: req.user.schoolId,
      academicYear,
      startTime: { $lt: lunchEnd },
      endTime: { $gt: lunchStart },
    });
    if (overlappingPeriod) {
      return res.status(409).json({ message: "Lunch overlaps a scheduled lesson. Edit the affected lesson times before saving lunch." });
    }

    const settings = await CampusSettings.findOneAndUpdate(
      { schoolId: req.user.schoolId, key: "default" },
      { $set: { lunchStart, lunchEnd }, $setOnInsert: { schoolId: req.user.schoolId, key: "default" } },
      { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean();
    return res.json({ message: "Daily lunch time saved for all portals.", settings });
  } catch (error) {
    console.error("Lunch time save failed:", error.message);
    return res.status(500).json({ message: "Could not save the daily lunch time." });
  }
});

module.exports = router;
