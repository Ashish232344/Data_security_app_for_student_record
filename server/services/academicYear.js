const CampusSettings = require("../models/CampusSettings");

async function academicYearForSchool(schoolId) {
  const settings = await CampusSettings.findOne({ schoolId, key: "default" }).select("academicYear").lean();
  return String(settings?.academicYear || `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`).trim().slice(0, 20);
}

module.exports = { academicYearForSchool };
