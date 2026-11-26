# Deploy checklist — Fekrti

**Stack:** client = static build (`client/dist`), served by VS Code Live Server now, Netlify later ·
API = Express + Sequelize on Railway · DB = Railway MySQL.

## A. Local run with Live Server (current setup)
- [ ] MySQL running (see README "Setup A") and `npm --prefix server run dev` answers `http://localhost:5000/api/health`
- [ ] `client/.env` has `VITE_API_URL=http://localhost:5000/api` **before** building (Vite bakes it into the build)
- [ ] `npm --prefix client run build` passes
- [ ] `server/.env` `CLIENT_ORIGIN` includes `http://127.0.0.1:5500` (already set)
- [ ] In VS Code: right-click anywhere → **Open with Live Server** (or "Go Live" in the status bar).
      `.vscode/settings.json` points it at `client/dist` with `index.html` as the fallback, so refreshing `/owner` works.
- [ ] Rebuild the client after every code change (Live Server serves the build, not the source; use `npm run dev` for hot reload while coding)

## B. Pre-deploy (Railway API)
- [ ] `npm --prefix client run build` passes, no console errors on the main journeys (login, launch, Radar, admin moderation)
- [ ] Code reviewed (`/code-review` run on 2026-11-26, 9 findings fixed)
- [ ] `server/.env` is NOT committed (`.gitignore` covers `.env`); secrets live only in Railway variables
- [ ] Schema: the app uses `sequelize.sync()` (creates missing tables, never alters). Any column change → add a migration first
- [ ] Rollback plan: Railway → Deployments → previous deployment → **Redeploy**; DB backup via Railway MySQL "Backups" before schema changes

## C. Railway setup (one time)
1. New project → **Deploy from GitHub repo** `wassimaziza2810/fekerti`
2. Service settings → **Root Directory** = `server` (railway.json there sets start `npm start` + healthcheck `/api/health`)
3. Add a **MySQL** database to the project
4. API service → Variables:
   | Variable | Value |
   |---|---|
   | `DATABASE_URL` | `${{MySQL.MYSQL_URL}}` |
   | `DB_DIALECT` | `mysql` |
   | `JWT_SECRET` | 64+ random characters (new, not the local one) |
   | `JWT_EXPIRES_IN` | `7d` |
   | `CLIENT_ORIGIN` | `http://127.0.0.1:5500,https://<your-netlify-site>.netlify.app` |
   | `SEED_ADMIN_PASSWORD`, `SEED_DEMO_PASSWORD` | strong values (not the README demo ones) |
   | `API_PUBLIC_URL` | `https://<api>.up.railway.app/api` (logo links) |
   | `STORAGE_DIR` | `/app/storage` (the Volume below) |
   | `ID_RETENTION_DAYS` | `30` |
   `PORT` is injected by Railway — do not set it.
5. **Volume (required):** API service → **Volumes** → New Volume, mount path `/app/storage`. ID documents and logos live there;
   without a Volume they are **lost on every redeploy**. ID files are served only through `/api/admin/files/:id` (admin token).
6. Settings → Networking → **Generate Domain** → note `https://<api>.up.railway.app`
7. Migrations run on every `npm start`. Seed once: Railway service → **Shell** (or `railway run npm run seed`)

## D. Deploy + smoke test
- [ ] `https://<api>.up.railway.app/api/health` → `{"status":"ok"}`
- [ ] Point the client at it: `client/.env` → `VITE_API_URL=https://<api>.up.railway.app/api`, rebuild
- [ ] Log in as admin, verify a user · log in as an owner, edit the Passport, accept the charter · sign up a new investor
- [ ] Wrong password → translated error · log out → toast
- [ ] Watch Railway logs for 15 minutes: no `SERVER_ERROR` stack traces, no restart loop

## E. Later: Netlify
- [ ] Netlify → Import from GitHub → base `client` (netlify.toml already sets build + SPA redirect)
- [ ] Environment: `VITE_API_URL=https://<api>.up.railway.app/api`
- [ ] Add the Netlify URL to Railway `CLIENT_ORIGIN`

## Rollback triggers
- Health check fails or the service restarts more than twice in 10 minutes
- Login or sign-up returns 5xx
- Any `SERVER_ERROR` spike in logs after deploy
