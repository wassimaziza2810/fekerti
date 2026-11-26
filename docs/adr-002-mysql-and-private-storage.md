# ADR-002: All business data in MySQL, migrations, private file storage

**Status:** Accepted · **Date:** 2026-11-26 · **Brief:** `docs/briefs/v3-update.md` §2, §6

## Context
In v2, only users lived in MySQL. Projects, interests, messages, ratings, reports and notifications were dummy
data in each browser's localStorage, so the same account showed different data in another browser. v3 adds the
following, and none of them can live in a browser:
- verification by an admin
- payments
- refunds
- an audit log

The schema was built with `sequelize.sync()`, which can't evolve tables safely once real data exists. ID documents
(CIN, passport) must also be stored in a place only the admin can read.

## Decision
1. **Every business entity goes to MySQL.** The tables are: Project, Company, IdentityDocument, Verification,
   InvestorProfile, Interest, Conversation, Message, Rating, Like, Report, Notification, Investment, Payment,
   AuditLog and Event.
   - localStorage keeps only the launch draft (no files) and UI preferences.
2. **Migrations, not `sync()`.** We use `sequelize-cli` with `.cjs` migration files, because the server package is
   ESM, and a `.sequelizerc` that points to `server/src/{migrations,config}`.
   - The first migration creates `users` only if it is missing, so the current rows are kept.
   - `npm run migrate` runs before `npm start` (and on Railway).
3. **Client services keep their signatures.** Only their insides change: from `store`/`delay` to `api.js` calls.
   The pages don't change. The dummy datasets move into `server/src/seeders/data/` and become seed rows:
   - demo users and their companies start verified
   - dummy investors become investor users with an InvestorProfile
4. **Private storage behind one interface.** `server/src/services/storage/index.js` exposes `put(buffer, ext) → key`,
   `get(key) → stream`, `remove(key)`.
   - The `local` driver writes to `server/storage/private/`. This folder is outside any static folder and is
     gitignored.
   - On Railway, a **Volume** is mounted on that path.
   - `s3` or `cloudinary` drivers can be added later without touching callers.
5. **File rules:**
   - Uploads go through multer: JPEG, PNG or PDF, checked by magic bytes; at most 5 MB; random names; EXIF
     stripped from JPEG (APP1 segments dropped).
   - ID files are served **only** by `GET /api/admin/files/:id`: admin JWT required, `Cache-Control: no-store`,
     `Content-Disposition: inline`, and an AuditLog row for every view.
   - No other response ever includes a file key or URL for an ID document. Logos are public, on a separate
     endpoint.
6. **Retention:** `purgeAfter = decision date + ID_RETENTION_DAYS` (30 by default). A daily job deletes the expired
   files and keeps the review result.
7. **AuditLog is append-only.** The model exposes create only; no route updates or deletes it. Admin decisions,
   file views, RNE status changes, payments and refunds each write a row.

## Consequences
- The data is the same in every browser, and the admin acts on real state.
- The server needs MySQL for every page. The demo still runs locally after `migrate` + `seed`.
- Railway needs a Volume, or the ID files are lost on every redeploy (see `DEPLOY_CHECKLIST.md`).
- `ponytail:` The daily jobs run with `setInterval`, plus one run at boot, inside the API process. If the API
  ever scales beyond one instance, move them to Railway Cron or a worker.
