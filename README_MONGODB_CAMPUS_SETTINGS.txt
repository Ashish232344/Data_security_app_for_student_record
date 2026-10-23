Student Record System — MongoDB-backed Campus Settings

Included: updated front/front.html, front/front.css, front/front.js, server.js, server/models/CampusSettings.js, and server/routes/campusSettingsRoutes.js.

Apply these files to your existing project, preserving your own .env and node_modules. The API is admin-only and uses your existing JWT auth middleware. Campus settings are stored in the `campussettings` MongoDB collection. The JSON body limit is 2 MB to support the optional 1 MB logo.

Steps:
1. Back up your current project.
2. Extract this ZIP and copy the included files into the matching locations in your existing Student_Record_System folder.
3. Keep your existing .env file (especially JWT_SECRET and MONGODB_URI / database configuration).
4. Run `npm start` from the project root.
5. Sign in as an admin, open Settings from the sidebar, and save the campus settings.
6. Refresh the page and verify that the values load again from MongoDB.

Note: This migrates campus settings only. Other records that still use localStorage will need their own API/model migration separately.
