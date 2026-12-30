const test = require("node:test");
const assert = require("node:assert/strict");
const {
  normalizeSectionAttendanceSubmission,
  summarizeAttendance,
} = require("./attendanceSessions");

const students = Array.from({ length: 10 }, (_, index) => ({
  studentId: `student-${index + 1}`,
  name: `Student ${index + 1}`,
}));

function attendanceEntries(presentIds = []) {
  const present = new Set(presentIds);
  return students.map(student => ({
    studentId: student.studentId,
    status: present.has(student.studentId) ? "Present" : "Absent",
  }));
}

function statusEntries(statusById) {
  return students.map(student => ({
    studentId: student.studentId,
    status: statusById[student.studentId] || "Absent",
  }));
}

function applyUpdates(current, updates) {
  const updatesById = new Map(updates.map(entry => [entry.studentId, entry]));
  return current.map(entry => updatesById.get(entry.studentId) || entry);
}

test("validates a complete attendance list and accepts only explicit changed IDs", () => {
  const payload = attendanceEntries(["student-1", "student-2", "student-3"]);
  const normalized = normalizeSectionAttendanceSubmission(students, payload, ["student-1"]);

  assert.equal(normalized.entries.length, 10);
  assert.deepEqual(normalized.updates.map(entry => entry.studentId), ["student-1"]);
  assert.deepEqual(summarizeAttendance(students, { entries: normalized.entries }), {
    present: 3,
    absent: 7,
    late: 0,
    unmarked: 0,
    total: 10,
  });
});

test("rejects a missing status, duplicate student, foreign student, or invalid status", () => {
  const complete = attendanceEntries();

  assert.throws(
    () => normalizeSectionAttendanceSubmission(students, complete.slice(1)),
    /Submit an attendance status for every active student/
  );
  assert.throws(
    () => normalizeSectionAttendanceSubmission(students, [...complete.slice(0, 9), complete[0]]),
    /invalid or duplicate student/
  );
  assert.throws(
    () => normalizeSectionAttendanceSubmission(students, [...complete.slice(0, 9), { studentId: "other-section-student", status: "Absent" }]),
    /invalid or duplicate student/
  );
  assert.throws(
    () => normalizeSectionAttendanceSubmission(students, complete.map((entry, index) => index ? entry : { ...entry, status: "Unknown" })),
    /invalid or duplicate student/
  );
});

test("a later complete payload updates only requested students and produces refreshed counts", () => {
  let stored = attendanceEntries(["student-1", "student-2", "student-3"]);
  let payload = attendanceEntries(["student-1", "student-2", "student-3", "student-4"]);
  let normalized = normalizeSectionAttendanceSubmission(students, payload, ["student-4"]);
  stored = applyUpdates(stored, normalized.updates);
  assert.deepEqual(summarizeAttendance(students, { entries: stored }), {
    present: 4,
    absent: 6,
    late: 0,
    unmarked: 0,
    total: 10,
  });

  payload = stored.map(entry => entry.studentId === "student-2" ? { ...entry, status: "Absent" } : entry);
  normalized = normalizeSectionAttendanceSubmission(students, payload, ["student-2"]);
  stored = applyUpdates(stored, normalized.updates);
  assert.deepEqual(summarizeAttendance(students, { entries: stored }), {
    present: 3,
    absent: 7,
    late: 0,
    unmarked: 0,
    total: 10,
  });
});

test("rejects duplicate or out-of-section changed IDs", () => {
  const complete = attendanceEntries();
  assert.throws(
    () => normalizeSectionAttendanceSubmission(students, complete, ["student-1", "student-1"]),
    /invalid or duplicate student/
  );
  assert.throws(
    () => normalizeSectionAttendanceSubmission(students, complete, ["other-section-student"]),
    /invalid or duplicate student/
  );
});

test("counts unmarked students and recalculates attendance for a 40-student section", () => {
  const section = Array.from({ length: 40 }, (_, index) => ({
    studentId: `student-${index + 1}`,
    name: `Student ${index + 1}`,
  }));
  const withStatus = (presentIds, absentIds) => {
    const statuses = new Map([
      ...presentIds.map(id => [id, "Present"]),
      ...absentIds.map(id => [id, "Absent"]),
    ]);
    return section
      .filter(student => statuses.has(student.studentId))
      .map(student => ({ studentId: student.studentId, status: statuses.get(student.studentId) }));
  };
  const summarize = (presentIds, absentIds) => summarizeAttendance(section, { entries: withStatus(presentIds, absentIds) });

  const firstFive = section.slice(0, 5).map(student => student.studentId);
  const firstThreeAbsent = section.slice(5, 8).map(student => student.studentId);
  const savedEntries = withStatus(firstFive, firstThreeAbsent);
  assert.deepEqual(summarizeAttendance(section, { entries: savedEntries }), {
    present: 5, absent: 3, late: 0, unmarked: 32, total: 40,
  });
  const refreshedEntries = new Map(savedEntries.map(entry => [entry.studentId, entry.status]));
  assert.deepEqual(
    firstFive.map(studentId => refreshedEntries.get(studentId)),
    Array(5).fill("Present")
  );
  assert.deepEqual(
    firstThreeAbsent.map(studentId => refreshedEntries.get(studentId)),
    Array(3).fill("Absent")
  );

  assert.deepEqual(summarize(
    section.slice(0, 4).map(student => student.studentId),
    section.slice(4, 8).map(student => student.studentId)
  ), { present: 4, absent: 4, late: 0, unmarked: 32, total: 40 });

  assert.deepEqual(summarize(section.map(student => student.studentId), []), {
    present: 40, absent: 0, late: 0, unmarked: 0, total: 40,
  });
  assert.deepEqual(summarize([], section.map(student => student.studentId)), {
    present: 0, absent: 40, late: 0, unmarked: 0, total: 40,
  });
});

test("accepts Unmarked as an explicit status in a complete roster", () => {
  const complete = statusEntries({ "student-1": "Unmarked" });
  const normalized = normalizeSectionAttendanceSubmission(students, complete, ["student-1"]);
  assert.equal(normalized.updates[0].status, "Unmarked");
});
