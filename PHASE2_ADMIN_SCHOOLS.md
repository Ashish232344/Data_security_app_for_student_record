# Phase 2: Admin portal and school management

Phase 2 extends the multi-tenant foundation with a platform-level school management portal while retaining the existing school admin portal and MongoDB setup.

## Included

- Public school registration requests create a pending school and a tenant-scoped school administrator account. New administrators cannot sign in until the platform operator approves the school.
- The Platform Admin portal provides aggregate platform metrics, pending registration review, school activation/suspension, subscription settings, support queue management, and failed sign-in metadata.
- Platform metrics expose per-school account/student totals only; the platform console does not provide student record access.
- School administrators can view their own tenant's school code and subscription summary, and submit or track support requests.
- Platform administrator identity is global. It is created once from environment variables and has no `schoolId`; ordinary accounts remain scoped to their school's MongoDB records.
- School approval, activation/suspension, subscription updates, and registration are written to audit events.

## Platform administrator setup

Set these values in the existing `.env` before starting the server. Use a unique mailbox and a strong password of at least 12 characters. The password is hashed before it is stored. If a platform admin with that email already exists, startup does not replace its password.

```dotenv
PLATFORM_ADMIN_EMAIL=operator@example.com
PLATFORM_ADMIN_PASSWORD=replace-with-a-strong-password
PLATFORM_ADMIN_NAME=Platform Administrator
```

Then open `http://127.0.0.1:8000/login/login.html`, choose **Platform Admin**, and sign in. Keep existing `MONGO_URI` and `JWT_SECRET` configuration intact.

## School onboarding

A school administrator submits the registration form from the Admin portal login page. The application shows the generated school code, and the request appears under **School requests** in the Platform Admin portal. After approval, the administrator can sign in using the school code and the email/password chosen during registration.

Existing bootstrap-school accounts continue to work. The migration from Phase 1 remains repeatable and attaches legacy records to the bootstrap school without deleting them.

## Main API additions

- `POST /api/schools/register`
- `GET /api/schools/mine`
- `GET /api/schools/platform/overview`
- `GET /api/schools/platform/list`
- `POST /api/schools/platform/:id/approve`
- `PATCH /api/schools/platform/:id/status`
- `PATCH /api/schools/platform/:id/subscription`
- `GET /api/schools/platform/incidents`
- `POST /api/schools/support`
- `GET /api/schools/support/mine`
- `GET /api/schools/platform/support`
- `PATCH /api/schools/platform/support/:id`

All platform endpoints require a signed-in `platform_admin`; school profile and support endpoints use the authenticated school admin's server-resolved `schoolId`.

## Local run

```powershell
npm start
```

A working MongoDB connection and a `JWT_SECRET` of at least 32 characters are required for portal sign-in. Do not put `.env` or production credentials into source control.
