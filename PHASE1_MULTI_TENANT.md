# Phase 1: Multi-tenant foundation

## Tenant and identity model

- `schools` stores a school's name, unique sign-in slug, and active/pending/suspended state.
- Each existing school-owned collection now carries `schoolId`: users, students, campus settings/data, module records, leave applications, section seats, and audit events.
- Login uses a school slug when more than one active school exists. For a one-school installation, the slug remains optional for compatibility.
- A signed token identifies the account. Protected requests reload that account and its active school from MongoDB; the API takes `schoolId` from that database record and scopes reads, updates, deletes, and inserts to it.
- Email, student ID, settings keys, campus data keys, and section seat numbers are unique within a school rather than globally.

## Existing database migration

On server startup, `server/services/tenantMigration.js` creates or finds the bootstrap school, attaches records that do not yet have a `schoolId` to that school, replaces legacy global unique indexes with school-scoped indexes, and then starts the HTTP server. The migration is repeatable and retains existing records. Back up the MongoDB database before the first upgraded start.

If the database is empty, startup prepares indexes without creating a school. The existing initial administrator registration creates the first active school and its administrator. School registration, approval, and additional tenant creation are documented in [Phase 2](PHASE2_ADMIN_SCHOOLS.md).

## Local run

Keep the existing `.env` values for `MONGO_URI` and `JWT_SECRET`, then run:

```powershell
npm start
```

The first login can omit the school code while there is exactly one active school. The registration screen shows the generated school code, which is saved in that browser for later sign-ins.
