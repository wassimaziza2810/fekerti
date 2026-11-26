# Fekrti / فكرتي — project conventions

Platform connecting Tunisian project owners (porteurs) with investors. Full brief: phases 1–8, stop after each for "continue".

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
- The only allowed TODO: `// TODO RNE: real verification against the Registre National des Entreprises API is coming soon`.

## Run
- MySQL: local server, data dir `%LOCALAPPDATA%\fekrti-mysql\data`. Start:
  `& "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqld.exe" --datadir="$env:LOCALAPPDATA\fekrti-mysql\data" --console`
- `npm --prefix server run dev` (port 5000) · `npm --prefix server run seed`
- `npm --prefix client run dev` (port 5173) · `npm --prefix client run build`
