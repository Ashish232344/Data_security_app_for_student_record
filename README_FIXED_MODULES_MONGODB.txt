Student Record System — Settings token fix and module records

What changed:
- Campus settings remain inline in the dashboard and persist through MongoDB.
- JWT login sessions now last 12 hours (previously 1 hour). The current expired session still needs one fresh login.
- Invalid/expired token responses now give a clear session-expired message.
- Added a MongoDB ModuleRecord model and protected API for Assignments, Marks & Assessment, Fees, Announcements, Reports, and Class Management. These modules now support add/list/delete records per class from the dashboard.
- Existing Students, Attendance and Subjects workflows are retained; their older screens still need migration to MongoDB separately.

Apply:
1. Stop your server (Ctrl+C). Back up your current project.
2. Copy the included front/, server/, server.js, and package.json files into your existing project, preserving your .env file. Do NOT copy node_modules or any .env from a ZIP.
3. Ensure your existing .env has the same JWT_SECRET used by your current setup; do not regenerate it unless you are willing to sign in again.
4. Run npm install if needed, then npm start.
5. Sign in again once to obtain a fresh 12-hour token. Open Settings and save; test other modules by adding a record and refreshing.

Security: module APIs require a valid admin/teacher JWT. Campus settings API remains admin-only.
