# Phase 3 and Phase 4: Teacher and Student Portals

These phases add role-specific portals to the existing Express/Mongoose application. Login sends teachers and students to their dedicated workspaces; entering the admin portal URL as either role redirects them to the correct portal.

## Phase 3: Teacher portal

- School administrators assign a teacher to a class, section, and list of subjects from **Teacher assignments** in the existing school admin portal.
- Teachers see only their assigned sections and the students enrolled in those sections.
- Teachers can take section attendance, publish assignments and announcements, add timetable periods, publish individual results, and share PDF/image learning documents (up to 1 MB).
- Teachers can view and review assignment submissions and accept or decline leave requests for their assigned students. Leave proof opens inline.
- Teacher APIs verify school, teacher account, and section assignment on each read/write. The student roster identity fields are read-only for teachers.
- Admin-only legacy APIs for student identity changes and broad campus record updates are no longer writable by teachers.

## Phase 4: Student portal

- Students see only their linked profile, section attendance, assigned-section subjects, work, announcements, timetable, results, learning documents, and leave history.
- Students can submit assignment answers, submit a leave application with proof, request profile corrections, contact support, and change their password.
- Leave decisions appear in the student portal; it checks for teacher decisions periodically while open.
- Official profile fields remain read-only. School administrators can review correction requests and approve/apply or decline them in the admin portal.

## New MongoDB collections

- `teacherassignments`: school-scoped teacher/class/section/subject permissions.
- `teacherworks`: assignments, announcements, timetable periods, results, and private learning documents.
- `attendancesessions`: one dated attendance record per section, with a compound unique index.
- `studentsubmissions`: student answers linked to an assignment and the student's own profile.
- `correctionrequests`: student profile correction requests with review status.

The existing startup migration attaches `schoolId` to legacy documents in these collections and creates their compound indexes. It is repeatable and does not add demo students or accounts.

## Added API routes

- Admin teacher assignment management: `/api/teacher-assignments` (`GET`, `POST`, `DELETE /:id`).
- Teacher workspace: `/api/portals/teacher/assignments`, `/api/portals/teacher/assignments/:id`, `/api/portals/teacher/attendance`, `/api/portals/teacher/work`.
- Student workspace: `/api/portals/student/dashboard`, `/api/portals/student/submissions`, `/api/portals/student/documents/:id`, `/api/portals/student/corrections`, and `/api/portals/student/support`.
- Admin correction review: `/api/portals/admin/corrections` and `PATCH /api/portals/admin/corrections/:id`.

Existing leave application, profile, and password APIs are reused. All routes derive `schoolId` from the authenticated account, not from the submitted request body.

## Use

1. Sign in as a school administrator and open **Teacher assignments**.
2. Assign each teacher their class, section, and subjects.
3. Teachers sign in through the Teacher portal; students sign in through the Student portal.

Start the existing server with `npm start`. A MongoDB connection and a `JWT_SECRET` of at least 32 characters are required.
