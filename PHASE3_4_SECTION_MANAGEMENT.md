# Section Management Phases 3 and 4

This note records the additional ERP modules and reporting/security work added to the existing section workspace. It builds on Phases 1 and 2 in `PHASE1_2_SECTION_MANAGEMENT.md` and keeps the existing school admin portal and MongoDB backend.

## Phase 3: Additional section modules

- **Assignments:** Admins can publish assignment title, subject, instructions, and deadline from the selected section. The existing student portal lists section assignments, accepts submissions, and shows teacher feedback and marks. Admins can review each submission and save optional marks with feedback.
- **Student documents:** Admins can upload a PDF or image (maximum 1 MB) to a section. The payload is encrypted before MongoDB storage, omitted from normal section API responses, and returned inline only to an authenticated school admin or student in that same section.
- **Announcements:** Admins can publish section-scoped notices; students see notices for their own section in the learning portal.
- **Parents / guardians:** The section workspace displays guardian, contact, emergency contact, and address fields already stored on active student records.
- **Leave applications:** Leave requests remain in the existing Leave applications module. Teachers view their assigned students' applications and proof, accept or decline with an optional remark, and students see the decision and remark in their portal. Admins see accepted applications and can view proof. The section workspace does not add a second leave module.

## Phase 4: Reports and security

- **Section reports:** Select 7, 30, or 90 days to generate a roster report with attendance, assignment completion, and published exam averages. The report exports as CSV (Excel-compatible) and can be printed or saved as PDF from the browser print dialog.
- **Activity / audit:** A section-scoped, read-only view displays recent actions for that school, class, and section. Audit rows include actor role, action, outcome, details, timestamp, and target where applicable. Events are written for student create/update/archive/delete, attendance, subjects, timetable, exams/results, assignments, submissions/reviews, teacher assignments, and leave submission/decision.
- **Access controls:** Section management routes require an authenticated school admin and derive `schoolId` from the authenticated user. Teacher routes scope reads and writes to their assignments. Student routes resolve the student's linked profile and scope content to that student's school and section. Document and leave proof routes enforce those scopes and send files inline with private/no-store headers.
- **Data handling:** Documents and leave proof are encrypted at rest in MongoDB; list APIs exclude binary payloads. Audit events are append-only at the schema level. Audit writes are best-effort so an audit database error does not turn a completed school operation into a failed response.

## Relevant files

- `front/front.js` and `front/front.css`: Section module navigation, assignment review, document and announcement workflows, parent view, report export/print, and activity view.
- `server/routes/sectionManagementRoutes.js`: Admin-only section work, inline document access, assignment review, report generation, and scoped audit reads.
- `server/routes/portalRoutes.js`: Teacher/student section work, submissions, and student-facing results/documents.
- `server/routes/leaveApplicationRoutes.js`: Existing leave module, proof viewing, teacher decisions/remarks, and accepted-only admin view.
- `server/models/TeacherWork.js`, `StudentSubmission.js`, `AuditEvent.js`, and `LeaveApplication.js`: MongoDB records for the modules and review metadata.
- `server/services/auditLog.js`: Shared audit writer with optional class/section/target scope.

## Run

Start the existing app with `npm start`, connect it to the configured MongoDB database, then sign in as an admin and open **All Classes → class → section**. The additional features appear as tabs in that section workspace; leave requests remain under the existing **Leave applications** module.
