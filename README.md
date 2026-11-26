# Fekrti / فكرتي

A web platform for Tunisia that connects **project owners** (*porteurs de projets*) who need funding with **investors**
looking for reliable projects. French (default), English and Arabic (Tunisian Derja for the interface, Modern Standard
Arabic for legal and RNE content), fully right-to-left in Arabic.

| | |
|---|---|
| Frontend | React 19 + Vite (JavaScript), React Router 6, Tailwind 3, framer-motion, react-i18next, react-hook-form, axios, lucide-react |
| Backend | Node.js + Express + Sequelize + MySQL 8 (PostgreSQL by changing `DB_DIALECT`), bcrypt, JWT, express-validator, helmet, cors, express-rate-limit |
| Design system | [`design-system/fekrti/MASTER.md`](design-system/fekrti/MASTER.md) |
| Decisions | [`docs/adr-001-stack.md`](docs/adr-001-stack.md) |
| API tests | Thunder Client collection in [`server/thunder-tests/`](server/thunder-tests/) |

## What is real and what is dummy
- **Real (MySQL):** users, sign-up, log-in, profile edits, language, subscription plan, charter acceptance, password change, admin user list + verification.
- **Dummy (frontend):** 54 projects, 16 investors, ratings, likes, interests, conversations, notifications, reports, ads — in `client/src/data/`.
  Pages only call `client/src/services/*`; user actions are saved in `localStorage` keyed by the logged-in user's id.
  Each service function has the signature a real endpoint would have, so swapping to an API changes one file and no page.

## Demo accounts (created by the seed)
| Role | Email | Password |
|---|---|---|
| Admin | admin@fekrti.tn | `Admin#Fekrti2026` |
| Owner — Basic (sees ads, message room locked) | owner.basic@fekrti.tn | `Demo#Fekrti2026` |
| Owner — Pro | owner.pro@fekrti.tn | `Demo#Fekrti2026` |
| Owner — Pro+ | owner.proplus@fekrti.tn | `Demo#Fekrti2026` |
| Investor (has a portfolio + conversations) | investor.one@fekrti.tn | `Demo#Fekrti2026` |
| Investor | investor.two@fekrti.tn | `Demo#Fekrti2026` |

Passwords come from `server/.env` (`SEED_ADMIN_PASSWORD`, `SEED_DEMO_PASSWORD`). Change them there and re-run the seed.

## Setup A — everything on localhost
Requirements: Node 20+, MySQL 8 (or PostgreSQL).

1. **Database.** Create a database and a user:
   ```sql
   CREATE DATABASE fekrti CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'fekrti'@'localhost' IDENTIFIED BY 'choose-a-password';
   GRANT ALL ON fekrti.* TO 'fekrti'@'localhost';
   ```
   On this machine MySQL 8.4 runs without a Windows service; start it with:
   ```powershell
   & "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqld.exe" --datadir="$env:LOCALAPPDATA\fekrti-mysql\data" --console
   ```
2. **API.**
   ```powershell
   cd server
   copy .env.example .env   # then fill DB_PASSWORD and JWT_SECRET
   npm install
   npm run migrate          # creates/updates the tables (migrations)
   npm run seed             # demo accounts + demo data (resets the demo data)
   npm run dev              # http://localhost:5000/api/health
   ```
3. **Web app.**
   ```powershell
   cd client
   copy .env.example .env   # VITE_API_URL=http://localhost:5000/api
   npm install
   npm run dev              # http://localhost:5173
   ```
4. **API tests.** In VS Code, install the Thunder Client extension, open its *Collections* tab, choose
   *Import* → `server/thunder-tests/collections/tc_col_fekrti.json`, and import the environment
   `server/thunder-tests/environments/tc_env_local.json`. Run the collection top to bottom.

## Setup A2 — VS Code Live Server (current)
1. Keep the API running (step 2 above).
2. `npm --prefix client run build` (rebuild after each change; `npm run dev` is still best while coding).
3. In VS Code click **Go Live** (status bar) or right-click → **Open with Live Server**. `.vscode/settings.json` serves
   `client/dist` on http://127.0.0.1:5500 with `index.html` as the fallback, so deep links like `/owner` work on refresh.

## Setup B — Railway (API + MySQL), then Netlify
Step-by-step with all variables: [`docs/DEPLOY_CHECKLIST.md`](docs/DEPLOY_CHECKLIST.md). The API reads `DATABASE_URL`
(Railway: `${{MySQL.MYSQL_URL}}`) when present, otherwise the `DB_*` variables.

## Setup B (alternative) — Netlify (frontend) + Render (backend)
1. **Database:** a managed MySQL (Railway MySQL, Aiven, PlanetScale-compatible) or PostgreSQL (Render, Neon).
   For PostgreSQL: `npm --prefix server install pg pg-hstore` and set `DB_DIALECT=postgres`.
2. **Backend on Render/Railway:** root directory `server`, build `npm install`, start `npm start`.
   Environment: everything from `server/.env.example`, with `CLIENT_ORIGIN=https://<your-site>.netlify.app`
   (comma-separate several origins). `npm start` runs the migrations; run `npm run seed` once from the service shell.
3. **Frontend on Netlify:** `netlify.toml` at the repo root already sets base `client`, command `npm run build`,
   publish `dist`, and the single-page-app redirect. Add the environment variable
   `VITE_API_URL=https://<your-api-host>/api` in *Site settings → Environment variables*, then deploy.
4. Check: `https://<api>/api/health` returns `{ status: "ok" }`, log in with a demo account, switch to Arabic.

## API
| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/api/health` | — | |
| POST | `/api/auth/register` | — | `{ fullName, email, password, role: owner\|investor, phone?, governorate?, preferredLanguage?, acceptRules? }` |
| POST | `/api/auth/login` | — | rate limited (30 / 15 min) |
| GET | `/api/auth/me` | Bearer | |
| PATCH | `/api/users/me` | Bearer | `fullName, phone, governorate, preferredLanguage, avatarUrl, subscriptionPlan (owners), acceptRules` |
| PATCH | `/api/users/me/password` | Bearer | `{ currentPassword, newPassword }` |
| GET | `/api/admin/users?role=&q=` | Admin | |
| GET | `/api/admin/users/:id` | Admin | |
| PATCH | `/api/admin/users/:id/verify` | Admin | `{ isVerified }` |

Errors are `{ code, fields? }` — e.g. `EMAIL_TAKEN`, `INVALID_CREDENTIALS`, `VALIDATION_ERROR`, `TOKEN_EXPIRED`,
`FORBIDDEN`, `WRONG_PASSWORD`, `TOO_MANY_REQUESTS` — and the client translates them in all 3 languages.

## Project structure
```
client/  src/pages/{public,auth,owner,investor,shared,admin} · components/ · layouts/ · services/ · data/ · context/
         src/i18n/locales/{fr,en,ar}/<area>.json   (core.json at the root, other files nested by area name)
server/  src/{config,models,controllers,routes,middlewares,seeders} · thunder-tests/
```

## Out of scope (with extension points)
| Feature | Today | Extension point |
|---|---|---|
| Payments | "coming soon" buttons; plan change applies immediately; launch fee 150 / 200 / 250 DT by plan, minus 10 / 20 / 30 % | `services/planService.js` (`launchFee`), plan PATCH in `userController.updateMe` |
| File storage | CIN/passport/logo previews stay in the browser | Launch pad `projectService.launch` + `Verification` page upload handlers |
| Real-time chat | messages saved locally, shown on next open | `messageService.send/list` → websocket or polling endpoint |
| Emails | forgot-password and newsletter explain "coming soon" | `ForgotPassword` page submit → a `/auth/forgot` endpoint |
| Live RNE API | format check `^\d{7}[A-Z]$` only | the `// TODO RNE` comment in `pages/owner/LaunchPad.jsx` |

## Known shortcuts & upgrade paths
Collected from the `ponytail:` / `shortcut:` comments in the code (search for them to find each spot).

| Where | Shortcut | Upgrade path |
|---|---|---|
| `client/src/services/store.js` | Interests, conversations, moderation and launched projects are shared through localStorage, so they are only visible in the same browser. | Swap each dummy service for an API call (same function signatures). |
| `client/src/services/interestService.js` | No real-time chat: a sent message shows when the conversation is reopened. | WebSocket or polling endpoint behind `messageService`. |
| `client/src/pages/owner/LaunchPad.jsx` | RNE is checked for format only (`^d{7}[A-Z]# Fekrti / فكرتي

A web platform for Tunisia that connects **project owners** (*porteurs de projets*) who need funding with **investors**
looking for reliable projects. French (default), English and Arabic (Tunisian Derja for the interface, Modern Standard
Arabic for legal and RNE content), fully right-to-left in Arabic.

| | |
|---|---|
| Frontend | React 19 + Vite (JavaScript), React Router 6, Tailwind 3, framer-motion, react-i18next, react-hook-form, axios, lucide-react |
| Backend | Node.js + Express + Sequelize + MySQL 8 (PostgreSQL by changing `DB_DIALECT`), bcrypt, JWT, express-validator, helmet, cors, express-rate-limit |
| Design system | [`design-system/fekrti/MASTER.md`](design-system/fekrti/MASTER.md) |
| Decisions | [`docs/adr-001-stack.md`](docs/adr-001-stack.md) |
| API tests | Thunder Client collection in [`server/thunder-tests/`](server/thunder-tests/) |

## What is real and what is dummy
- **Real (MySQL):** users, sign-up, log-in, profile edits, language, subscription plan, charter acceptance, password change, admin user list + verification.
- **Dummy (frontend):** 54 projects, 16 investors, ratings, likes, interests, conversations, notifications, reports, ads — in `client/src/data/`.
  Pages only call `client/src/services/*`; user actions are saved in `localStorage` keyed by the logged-in user's id.
  Each service function has the signature a real endpoint would have, so swapping to an API changes one file and no page.

## Demo accounts (created by the seed)
| Role | Email | Password |
|---|---|---|
| Admin | admin@fekrti.tn | `Admin#Fekrti2026` |
| Owner — Basic (sees ads, message room locked) | owner.basic@fekrti.tn | `Demo#Fekrti2026` |
| Owner — Pro | owner.pro@fekrti.tn | `Demo#Fekrti2026` |
| Owner — Pro+ | owner.proplus@fekrti.tn | `Demo#Fekrti2026` |
| Investor (has a portfolio + conversations) | investor.one@fekrti.tn | `Demo#Fekrti2026` |
| Investor | investor.two@fekrti.tn | `Demo#Fekrti2026` |

Passwords come from `server/.env` (`SEED_ADMIN_PASSWORD`, `SEED_DEMO_PASSWORD`). Change them there and re-run the seed.

## Setup A — everything on localhost
Requirements: Node 20+, MySQL 8 (or PostgreSQL).

1. **Database.** Create a database and a user:
   ```sql
   CREATE DATABASE fekrti CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'fekrti'@'localhost' IDENTIFIED BY 'choose-a-password';
   GRANT ALL ON fekrti.* TO 'fekrti'@'localhost';
   ```
   On this machine MySQL 8.4 runs without a Windows service; start it with:
   ```powershell
   & "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqld.exe" --datadir="$env:LOCALAPPDATA\fekrti-mysql\data" --console
   ```
2. **API.**
   ```powershell
   cd server
   copy .env.example .env   # then fill DB_PASSWORD and JWT_SECRET
   npm install
   npm run migrate          # creates/updates the tables (migrations)
   npm run seed             # demo accounts + demo data (resets the demo data)
   npm run dev              # http://localhost:5000/api/health
   ```
3. **Web app.**
   ```powershell
   cd client
   copy .env.example .env   # VITE_API_URL=http://localhost:5000/api
   npm install
   npm run dev              # http://localhost:5173
   ```
4. **API tests.** In VS Code, install the Thunder Client extension, open its *Collections* tab, choose
   *Import* → `server/thunder-tests/collections/tc_col_fekrti.json`, and import the environment
   `server/thunder-tests/environments/tc_env_local.json`. Run the collection top to bottom.

## Setup B — Netlify (frontend) + Render or Railway (backend)
1. **Database:** a managed MySQL (Railway MySQL, Aiven, PlanetScale-compatible) or PostgreSQL (Render, Neon).
   For PostgreSQL: `npm --prefix server install pg pg-hstore` and set `DB_DIALECT=postgres`.
2. **Backend on Render/Railway:** root directory `server`, build `npm install`, start `npm start`.
   Environment: everything from `server/.env.example`, with `CLIENT_ORIGIN=https://<your-site>.netlify.app`
   (comma-separate several origins). `npm start` runs the migrations; run `npm run seed` once from the service shell.
3. **Frontend on Netlify:** `netlify.toml` at the repo root already sets base `client`, command `npm run build`,
   publish `dist`, and the single-page-app redirect. Add the environment variable
   `VITE_API_URL=https://<your-api-host>/api` in *Site settings → Environment variables*, then deploy.
4. Check: `https://<api>/api/health` returns `{ status: "ok" }`, log in with a demo account, switch to Arabic.

## API
| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/api/health` | — | |
| POST | `/api/auth/register` | — | `{ fullName, email, password, role: owner\|investor, phone?, governorate?, preferredLanguage?, acceptRules? }` |
| POST | `/api/auth/login` | — | rate limited (30 / 15 min) |
| GET | `/api/auth/me` | Bearer | |
| PATCH | `/api/users/me` | Bearer | `fullName, phone, governorate, preferredLanguage, avatarUrl, subscriptionPlan (owners), acceptRules` |
| PATCH | `/api/users/me/password` | Bearer | `{ currentPassword, newPassword }` |
| GET | `/api/admin/users?role=&q=` | Admin | |
| GET | `/api/admin/users/:id` | Admin | |
| PATCH | `/api/admin/users/:id/verify` | Admin | `{ isVerified }` |

Errors are `{ code, fields? }` — e.g. `EMAIL_TAKEN`, `INVALID_CREDENTIALS`, `VALIDATION_ERROR`, `TOKEN_EXPIRED`,
`FORBIDDEN`, `WRONG_PASSWORD`, `TOO_MANY_REQUESTS` — and the client translates them in all 3 languages.

## Project structure
```
client/  src/pages/{public,auth,owner,investor,shared,admin} · components/ · layouts/ · services/ · data/ · context/
         src/i18n/locales/{fr,en,ar}/<area>.json   (core.json at the root, other files nested by area name)
server/  src/{config,models,controllers,routes,middlewares,seeders} · thunder-tests/
```

## Out of scope (with extension points)
| Feature | Today | Extension point |
|---|---|---|
| Payments | "coming soon" buttons; plan change applies immediately | `services/planService.js` (`launchFee`), plan PATCH in `userController.updateMe` |
| File storage | CIN/passport/logo previews stay in the browser | Launch pad `projectService.launch` + `Verification` page upload handlers |
| Real-time chat | messages saved locally, shown on next open | `messageService.send/list` → websocket or polling endpoint |
| Emails | forgot-password and newsletter explain "coming soon" | `ForgotPassword` page submit → a `/auth/forgot` endpoint |
| Live RNE API | format check `^\d{7}[A-Z]$` only | the `// TODO RNE` comment in `pages/owner/LaunchPad.jsx` |

## Known shortcuts & upgrade paths
); identity and logo files stay in the browser (resized to fit localStorage). | Registre National des Entreprises API + file storage (S3/Cloudinary) behind `projectService.launch`. |
| `client/src/pages/shared/Verification.jsx` | The "pending" verification flag lives in this browser only. | A `POST /users/me/verification` with the uploaded files. |
| `client/src/pages/auth/ForgotPassword.jsx` | No reset email is sent. | `POST /auth/forgot-password` + signed token link + mail service. |
| `client/src/pages/shared/Settings.jsx` | Password change calls the API from the page instead of `userService`. | Move into `userService.changePassword`. |
| `client/src/services/adService.js` | Sponsored cards are a static list; their CTA is a label (no target URL). | Ad server / CMS with `href`. |
| `client/src/components/Contact.jsx` | Contact handles (WhatsApp, socials, phone) are constants. | Settings endpoint or CMS. |
| `client/src/pages/admin/AdminReports.jsx` | "Suspend" and "Hide" change the report status only; the project stays listed. | A project `visibility` field in the projects API. |
| `client/src/services/ratingService.js` | Ratings received only count seed projects (newly launched ones start at zero anyway). | Ratings table in the API. |
| `server/src/server.js` | `sequelize.sync()` instead of migrations. | sequelize-cli migrations before production schema changes. |
| `server/src/controllers/adminController.js` | No pagination on the admin user list. | `limit/offset` when the list grows. |
| `client/src/services/api.js` | JWT stored in localStorage. | httpOnly cookie + CSRF token. |
| `(payments)` | Plan changes apply immediately; the launch fee is an example constant (`LAUNCH_FEE_TND`) and payment buttons say "coming soon". | Payment provider (e.g. Konnect / Flouci / Stripe) behind `planService` and `userController.updateMe`. |

