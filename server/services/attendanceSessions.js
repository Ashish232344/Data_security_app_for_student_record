const mongoose = require("mongoose");
const AttendanceSession = require("../models/AttendanceSession");

function parseAttendanceDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date;
}

function summarizeAttendance(students, session) {
  const statusByStudent = new Map((session?.entries || []).map(entry => [entry.studentId, entry.status]));
  let present = 0;
  let absent = 0;
  let late = 0;
  let unmarked = 0;
  for (const student of students) {
    const status = statusByStudent.get(student.studentId);
    if (status === "Present") present += 1;
    else if (status === "Absent") absent += 1;
    else if (status === "Late") late += 1;
    else unmarked += 1;
  }
  return { present, absent, late, unmarked, total: students.length };
}

function normalizeSectionAttendanceSubmission(students, submittedEntries, changedStudentIds) {
  const invalid = message => {
    const error = new Error(message);
    error.status = 400;
    return error;
  };
  if (!Array.isArray(submittedEntries)) throw invalid("Submit attendance for the active students in this section.");
  if (submittedEntries.length < students.length) throw invalid("Submit an attendance status for every active student in this section.");
  if (submittedEntries.length !== students.length) throw invalid("Attendance contains an invalid or duplicate student.");

  const rosterById = new Map(students.map(student => [String(student.studentId), student]));
  if (rosterById.size !== students.length) throw new Error("The active section roster contains duplicate student IDs.");
  const seen = new Set();
  const entries = submittedEntries.map(entry => {
    const studentId = typeof entry?.studentId === "string" ? entry.studentId : "";
    const student = rosterById.get(studentId);
    const status = entry?.status;
    if (!student || !["Present", "Absent", "Late", "Unmarked"].includes(status) || seen.has(studentId)) {
      throw invalid("Attendance contains an invalid or duplicate student.");
    }
    seen.add(studentId);
    return { studentId, studentName: student.name, status };
  });
  if (seen.size !== students.length) throw invalid("Submit an attendance status for every active student in this section.");

  const idsToUpdate = changedStudentIds === undefined ? entries.map(entry => entry.studentId) : changedStudentIds;
  if (!Array.isArray(idsToUpdate) || !idsToUpdate.length) throw invalid("Choose at least one student's attendance status to save.");
  const updatesSeen = new Set();
  const entriesById = new Map(entries.map(entry => [entry.studentId, entry]));
  const updates = idsToUpdate.map(studentId => {
    if (typeof studentId !== "string" || !entriesById.has(studentId) || updatesSeen.has(studentId)) {
      throw invalid("Attendance updates contain an invalid or duplicate student.");
    }
    updatesSeen.add(studentId);
    return entriesById.get(studentId);
  });
  return { entries, updates };
}

async function mergeAttendanceEntries({ scope, date, entries, actorId }) {
  const schoolId = mongoose.isValidObjectId(scope.schoolId) ? new mongoose.Types.ObjectId(scope.schoolId) : null;
  const changedBy = mongoose.isValidObjectId(actorId) ? new mongoose.Types.ObjectId(actorId) : null;
  if (!schoolId || !changedBy) throw new Error("Attendance update is missing a valid school or actor ID.");
  const filter = { ...scope, schoolId, date };
  const now = new Date();
  const incoming = { $literal: entries };
  const existingEntries = { $ifNull: ["$entries", []] };
  const mergedEntries = {
    $reduce: {
      input: incoming,
      initialValue: existingEntries,
      in: {
        $let: {
          vars: { currentEntries: "$$value", incomingEntry: "$$this" },
          in: {
            $cond: [
              { $in: ["$$incomingEntry.studentId", { $map: { input: "$$currentEntries", as: "storedEntry", in: "$$storedEntry.studentId" } }] },
              { $map: { input: "$$currentEntries", as: "storedEntry", in: { $cond: [{ $eq: ["$$storedEntry.studentId", "$$incomingEntry.studentId"] }, "$$incomingEntry", "$$storedEntry"] } } },
              { $concatArrays: ["$$currentEntries", ["$$incomingEntry"]] },
            ],
          },
        },
      },
    },
  };
  const historyEntry = { $literal: { changedBy, changedAt: now, changedCount: entries.length } };

  const updatePipeline = [{ $set: {
    entries: mergedEntries,
    createdBy: { $ifNull: ["$createdBy", { $literal: changedBy }] },
    createdAt: { $ifNull: ["$createdAt", now] },
    updatedAt: now,
    changeHistory: { $slice: [{ $concatArrays: [{ $ifNull: ["$changeHistory", []] }, [historyEntry]] }, -50] },
  } }];
  try {
    await AttendanceSession.collection.updateOne(filter, updatePipeline, { upsert: true });
  } catch (error) {
    // Concurrent first writes may both attempt the unique section/date insert.
    // The loser retries as an update so its student entries merge into the winner.
    if (error.code !== 11000) throw error;
    await AttendanceSession.collection.updateOne(filter, updatePipeline, { upsert: false });
  }

  return AttendanceSession.findOne(filter).lean();
}

module.exports = { mergeAttendanceEntries, normalizeSectionAttendanceSubmission, parseAttendanceDate, summarizeAttendance };
