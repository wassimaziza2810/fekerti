# Fekrti / فكرتي — project conventions

Platform connecting Tunisian project owners (porteurs) with investors.
Briefs: `docs/briefs/v2-brief.md` (the app) + `docs/briefs/v3-update.md` (trust, verification, payments; change request on top of v2).
Decisions: `docs/adr-001-stack.md`, `adr-002-mysql-and-private-storage.md`, `adr-003-flouci-payments.md`. Phases 1–8, stop after each for "continue".

## Layout
- `client/` React + Vite (JavaScript, no TS). Netlify base dir. `src/`:
  - `pages/{public,auth,owner,investor,shared,admin}` · `components/` · `layouts/` (PublicLayout, AppLayout)
  - `i18n/locales/{fr,en,ar}.json` · `data/` (dummy) · `services/` · `context/` (Auth, Toast) · `hooks/`
- `server/` Express + Sequelize. `src/{config,models,controllers,routes,middlewares,seeders}` · `thunder-tests/`
- `design-system/fekrti/MASTER.md` = visual source of truth. Read it before UI work.

## Rules
- **Services layer:** pages never import `data/*`. They call `services/*` (e.g. `projectService.getTop(10)`).
  Dummy services persist user actions in localStorage via `services/store.js`, keyed `fekrti:<userId>:<bucket>`.
  Real API calls go through the single axios client `services/api.js` (`VITE_API_URL`).
- **i18n:** no hard-coded UI text. Every string in all 3 locale files. FR default. Arabic UI = Tunisian Derja
  in Arabic script; legal/RNE content = Modern Standard Arabic. Amounts in TND / د.ت with Western digits.
- **API errors** return `{ code }` (e.g. `EMAIL_TAKEN`); the client shows `t('errors.<code>')`.
- **RTL:** logical utilities only (`ms- me- ps- pe- start- end- text-start`). Directional icons get `flip-x`.
- **Colors:** Tailwind tokens only (`navy`, `emerald`, `sand`, `terracotta`, `gold`, `ink`). No raw hex in components.
- **Motion:** framer-motion, 150–300ms, exit faster than enter; `MotionConfig reducedMotion="user"` is global.
- **Icons:** lucide-react only, `aria-hidden` when decorative, `aria-label` on icon-only buttons. No emoji icons.
- Tap targets ≥ 44px (`.btn`, `.icon-btn`, `.input` already enforce it).
- Mark simplifications with a `ponytail:` comment (`ponytail: <limit>, <upgrade path>`).
- **Migrations, not `sync()`:** schema changes = a new `.cjs` file in `server/src/migrations/` (sequelize-cli). Never `sequelize.sync()`.
- **Business data lives in MySQL.** localStorage holds only the launch draft (no files) and UI preferences.
- **File privacy:** ID files (CIN/passport) are stored in `server/storage/private/` via `services/storage` and served ONLY by
  `GET /api/admin/files/:id` (admin JWT, `no-store`, `inline`, AuditLog row per view). Never put an ID file key/URL in any
  non-admin response, page, export, notification or email — owners/investors see only "Document received" + status. Logos are public.
- **Verification gates:** a project is public only if `status='approved'` AND its owner `isVerified`. Interest, messages, ratings and
  investments require a verified investor (server `requireVerified` → `NOT_VERIFIED`). The Verified badge comes only from admin
  verification, never from a plan. Every admin decision / status transition writes an AuditLog row + a Notification.
- **RNE:** `^\d{7}[A-HJ-NP-TV-Z]$` (7 digits + control letter, never I/O/U); matricule fiscal starts with the RNE; `Company.rne` unique
  (`RNE_TAKEN`); the availability check returns only `{ available }`.
- **Payments (Flouci):** amounts are integer millimes. A Payment is `success` only after a server-side `verify_payment`
  (`success:true` + `status:"SUCCESS"`, amount matches) or a signature-checked webhook — never from the redirect alone. Effects
  (plan change, project submitted) apply once, idempotently. Keys only in `server/.env`. 50% refunds = `refund_due` rows (Flouci has
  no partial refund). AuditLog is append-only.
- The only allowed TODO: `// TODO RNE: real verification against the Registre National des Entreprises API is coming soon`.

## Run
- MySQL: local server, data dir `%LOCALAPPDATA%\fekrti-mysql\data`. Start:
  `& "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqld.exe" --datadir="$env:LOCALAPPDATA\fekrti-mysql\data" --console`
- `npm --prefix server run migrate` (schema) · `npm --prefix server run seed` (demo data, resets it) · `npm --prefix server run dev` (port 5000)
- `npm --prefix client run dev` (port 5173) · `npm --prefix client run build`
