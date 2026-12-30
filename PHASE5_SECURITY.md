# Phase 5: Security, audit, and data protection

## Implemented in the application

- **MFA for privileged accounts:** Deferred at the user's request. Admin sign-in no longer requires authenticator enrollment; the previously added MFA implementation is retained for a later phase.
- **Shorter and revocable sessions:** Access tokens expire after four hours. Password changes and administrator-issued password resets increment an account token version, which invalidates its earlier tokens. Admins without MFA cannot use a previously issued token.
- **Request throttling:** Login and initial-admin registration allow 10 attempts per IP in 15 minutes; school registration allows five attempts per hour. The current limiter is in-memory for this single-process app.
- **Sensitive-file encryption:** New leave proofs and learning documents are encrypted using AES-256-GCM before MongoDB writes. Startup migrates older plaintext proofs and learning documents without deleting the originals first. Existing read routes transparently decrypt both migrated and legacy-format records during rollout.
- **Encryption key:** Set `DATA_ENCRYPTION_KEY` to a stable random value with at least 32 characters. If it is unset, the app derives the encryption key from `JWT_SECRET`. Keep the key backed up and stable: changing it without an explicit migration will make already-encrypted proof and document data unreadable.
- **Security headers:** Adds a Content Security Policy, anti-framing/content-type headers, a restrictive permissions policy, and HSTS in HTTPS production mode. Inline event handlers in the existing dashboard were replaced with delegated handlers so the policy can block them.
- **HTTPS/database transport:** Production mode rejects plain HTTP requests and refuses MongoDB URIs without TLS (`mongodb+srv://` or `tls=true`). Configure the trusted reverse proxy with `TRUST_PROXY=1` and bind the app to `HOST=0.0.0.0` when deploying behind it. Local development remains HTTP on loopback.
- **Audit trail:** Audit event fields are immutable through Mongoose; there are no update/delete APIs. School admins can browse their own paginated events at **Audit logs** or call `GET /api/security/audit-logs`. Account changes, profile changes, MFA, sign-ins, attendance, marks, school actions, and student correction actions are recorded.

## MongoDB and hosting controls

Application-level controls do not replace MongoDB hosting controls. In Atlas, use a least-privilege database user, restrict network access to the app, keep encryption at rest and automated backups/PITR enabled, and monitor access logs. Store `JWT_SECRET` and `DATA_ENCRYPTION_KEY` in the host secret manager. Back up the database and both keys before upgrades or key rotation.

For a multi-instance deployment, replace the in-memory rate limiter with a shared Redis or gateway-backed limiter. The current limits reset if the process restarts and are per process.

## Local operation

Keep the current MongoDB URI and JWT secret. Optionally add a stable `DATA_ENCRYPTION_KEY`, then restart with `npm start`. Startup reports only counts when it encrypts legacy files; it does not log proof contents or encryption keys. MFA enrollment is deferred for now.

## Added endpoint

- `GET /api/security/audit-logs?page=1&limit=25&action=...&outcome=...`
- MFA API handlers remain dormant and are not part of the current sign-in flow.
