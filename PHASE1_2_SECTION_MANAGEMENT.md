# Section management — Phases 1 and 2

Implemented in the existing school admin portal using its MongoDB/Mongoose stack. Class selection remains the entry point; student records load only after a section is selected.

## Phase 1

- Every class shows sections A–D with live MongoDB active-student counts, 40-seat capacity, available seats, occupancy, and class-teacher name.
- The section workspace shows student, seat, present, and absent statistics. Student records can be searched and filtered by gender, edited, added, archived, and transferred using the existing student form and backend seat reservation.
- Attendance can be marked Present, Absent, or Late by date. The backend verifies every submitted student belongs to the selected school, class, and section. Daily sessions include an edit history, and the workspace reports attendance over the last 7, 30, or 90 days.
- Active student admissions continue to use the unique seat-number index to prevent a section from exceeding 40 seats during concurrent requests. Student admission IDs remain unique within each school.

## Phase 2

- Teacher assignments support a single class teacher per section and subject teacher assignments. Assignments are school-scoped and audited.
- Section subjects have a code, name, active status, and optional subject teacher. Assignments are synchronized to teacher portal subject permissions.
- Timetable entries are stored by school, class, section, and the configured academic year. The backend rejects occupied section periods and teacher time overlaps.
- Exams store the date, subject maximum and passing marks, and publication state. Marks are normalized into per-student `ExaminationResult` documents, each with up to 20 score versions. Admins can publish results; the student portal returns only that signed-in student's marks for published exams.
- Academic year comes from the existing school settings record. If unset, the app uses the current calendar year range.

## New admin APIs

- `GET /api/section-management/section?course=Class%201&section=A`
- `POST /api/section-management/attendance`
- `POST /api/section-management/subjects`
- `PATCH /api/section-management/subjects/:id?course=...&section=...`
- `POST /api/section-management/timetable`
- `DELETE /api/section-management/timetable/:id?course=...&section=...`
- `POST /api/section-management/examinations`
- `PUT /api/section-management/examinations/:id/results?course=...&section=...`
- `GET /api/section-management/examinations/:id/results?course=...&section=...`
- `PATCH /api/section-management/examinations/:id/publish?course=...&section=...`
- Existing `GET/POST/DELETE /api/teacher-assignments` now includes the class-teacher flag.

Every new admin route uses the authenticated admin's `schoolId`. Academic records also carry class, section, and academic year. New collections and indexes are created by the existing tenant migration/startup routine.

## Try it locally

1. Start MongoDB and run `npm start`.
2. Sign in as the school admin, open **All Classes**, select a class, then select a section.
3. Use **Student management** and **Attendance** for section roster workflows.
4. Assign a teacher, add subjects, select an assigned subject teacher for timetable periods, and create an exam to enter and publish marks.
5. Sign in to a student account in that section to view the published result and current-year timetable.

The repository has no npm test script. Validation performed for this implementation: JavaScript syntax checks, `git diff --check`, startup against the local MongoDB database, an authenticated section-workspace API request, and checks that the updated login page loads without the MFA setup panel.
