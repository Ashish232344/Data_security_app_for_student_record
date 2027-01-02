const express = require("express");
const multer = require("multer");
const ExcelJS = require("exceljs");
const Student = require("../models/Student");
const { authenticateToken, allowRoles } = require("../middleware/authMiddleware");

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
});

function templateFilenamePart(value) {
  return String(value || "")
    .trim()
    .replace(/[^a-z0-9_-]+/gi, "-")
    .replace(/^-+|-+$/g, "") || "Template";
}

router.use(authenticateToken);

router.get("/templates/admissions", allowRoles("admin"), async (req, res) => {
  try {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Admission Data");
    const headers = [
      "Student ID", "Name", "Email", "Class", "Section", "Gender", "Date of Birth",
      "Blood Group", "Father Name", "Mother Name", "Father Phone", "Mother Phone",
      "City", "State", "Postal Code", "Country", "Notes",
    ];
    sheet.addRow(headers);
    sheet.addRow(Array(headers.length).fill(""));
    sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
    sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF285343" } };
    sheet.views = [{ state: "frozen", ySplit: 1 }];
    sheet.columns.forEach((column, index) => {
      column.width = [16, 24, 28, 14, 12, 14, 16, 14, 24, 24, 18, 18, 18, 18, 16, 18, 28][index] || 18;
    });
    sheet.dataValidations.add("D2:D500", {
      type: "list",
      formulae: ['"Nursery,LKG,UKG,Class 1,Class 2,Class 3,Class 4,Class 5,Class 6,Class 7,Class 8,Class 9,Class 10,Class 11,Class 12"'],
      allowBlank: false,
      showErrorMessage: true,
      errorTitle: "Invalid class",
      error: "Choose a class from the dropdown.",
    });
    sheet.dataValidations.add("E2:E500", {
      type: "list",
      formulae: ['"A,B,C,D"'],
      allowBlank: false,
      showErrorMessage: true,
      errorTitle: "Invalid section",
      error: "Choose Section A, B, C or D.",
    });
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", 'attachment; filename="Student-Admission-Data-Template.xlsx"');
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error("Admission template failed:", error);
    return res.status(500).json({ message: "Could not create the admission template." });
  }
});

router.get("/templates/marks", allowRoles("admin", "teacher"), async (req, res) => {
  try {
    const course = String(req.query.course || "").trim();
    const section = String(req.query.section || "").trim().toUpperCase();
    const subject = String(req.query.subject || "").trim();
    const unitCount = Math.min(20, Math.max(1, Number(req.query.unitCount) || 1));
    const terminalCount = Math.min(20, Math.max(1, Number(req.query.terminalCount) || 1));
    if (!course || !section || !subject) return res.status(400).json({ message: "Class, section and subject are required." });
    const students = await Student.find({ schoolId: req.user.schoolId, course, section, status: { $ne: "leaved" } })
      .sort({ studentId: 1 })
      .select("studentId name")
      .lean();
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Marks");
    const headers = [
      "Student ID",
      "Student Name",
      ...Array.from({ length: unitCount }, (_, index) => `UT ${index + 1}`),
      ...Array.from({ length: terminalCount }, (_, index) => `Term ${index + 1}`),
      "Final Exam",
    ];
    sheet.addRow(headers);
    students.forEach(student => sheet.addRow([student.studentId, student.name, ...Array(headers.length - 2).fill("")]));
    sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
    sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF285343" } };
    sheet.views = [{ state: "frozen", ySplit: 1 }];
    sheet.columns.forEach((column, index) => {
      column.width = index < 2 ? [18, 28][index] : 16;
    });
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    const filename = `${templateFilenamePart(subject)}-${templateFilenamePart(course)}-Section-${templateFilenamePart(section)}-Marks-Template.xlsx`;
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error("Marks template failed:", error);
    return res.status(500).json({ message: "Could not create the marks template." });
  }
});

router.post("/parse", allowRoles("admin", "teacher"), upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Choose an Excel file to upload." });
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(req.file.buffer);
    const worksheet = workbook.worksheets[0];
    if (!worksheet) return res.status(400).json({ message: "The Excel file does not contain a worksheet." });
    const headerRow = worksheet.getRow(1);
    const headers = headerRow.values.slice(1).map(value => String(value ?? "").trim());
    if (!headers.some(Boolean)) return res.status(400).json({ message: "The first worksheet row must contain column headings." });
    const rows = [];
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;
      const record = {};
      headers.forEach((header, index) => {
        if (!header) return;
        const value = row.getCell(index + 1).value;
        if (value && typeof value === "object" && value.text) record[header] = value.text;
        else if (value && typeof value === "object" && "result" in value) record[header] = value.result === undefined || value.result === null ? "" : String(value.result);
        else if (value instanceof Date) record[header] = value.toISOString().slice(0, 10);
        else record[header] = value === null || value === undefined ? "" : String(value);
      });
      if (Object.values(record).some(value => String(value).trim())) rows.push({ __rowNumber: rowNumber, ...record });
    });
    if (!rows.length) return res.status(400).json({ message: "The worksheet is empty." });
    return res.json({ sheetName: worksheet.name, rows });
  } catch (error) {
    console.error("Excel parse failed:", error);
    return res.status(400).json({ message: "Could not read this Excel file." });
  }
});

module.exports = router;
