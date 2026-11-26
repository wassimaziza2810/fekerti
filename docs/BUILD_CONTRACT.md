# Build contract for page builders

Read first: `CLAUDE.md` (rules), `design-system/fekrti/MASTER.md` (visual system), the briefs `docs/briefs/v2-brief.md` (the app)
and `docs/briefs/v3-update.md` (trust, verification, payments; wins over v2 where they differ), the ADRs in `docs/`, and `client/src/index.css` (component classes).

## Hard rules
- JavaScript + React 19, React Router 6, Tailwind 3 tokens only (navy, emerald, sand, terracotta, gold, ink). No raw hex in JSX.
- Logical utilities only (`ms- me- ps- pe- start- end- text-start`), `flip-x` class on directional icons (ChevronRight, ArrowRight...).
- **Pages never import `src/data/*`.** Use services in `src/services/`. You MAY read `src/data/*` to learn field names.
- No hard-coded UI text. Your strings go ONLY in your own locale files `src/i18n/locales/{fr,en,ar}/<area>.json`
  (auto-loaded; `t('<area>.key')`). Write all 3 languages fully. Arabic UI = Tunisian Derja in Arabic script
  («مرحبا بيك», «عندك فكرة؟»); legal/RNE text = Modern Standard Arabic. Never word-for-word.
- Shared keys you may use (do not edit their files): `common.*`, `nav.*`, `errors.<CODE>`, `pages.*`, `ui.*` (see `locales/fr/ui.json`, `core.json`).
- Multilingual data fields `{fr,en,ar}`: display with `pick(field)` from `services/format.js`. Money: `formatTND(n)`, `formatCompactTND(n)`. Dates: `formatDate(iso)`, `timeAgo(iso)`.
- Do NOT edit: `App.jsx`, `layouts/*`, `components/*` that already exist, `services/*` (except: none), other areas' pages or locale files.
  You may create new components in `src/components/<area>/`. If a service is missing something, do it in the page with existing service calls, and report it.
- framer-motion: one orchestrated moment per screen + purposeful interaction motion; 150–300ms; exits faster. Global `MotionConfig reducedMotion="user"`.
- Quality: mobile first (no horizontal scroll from 320px), tap targets ≥44px (`.btn*`, `.icon-btn`, `.input` do it), visible focus,
  modals via `Modal` (focus trap), skeletons while loading (`useAsync` + `Skeleton`/`CardSkeletons`), empty states with a CTA (`EmptyState`),
  toasts via `useToast()` (`toast(msg, 'success'|'info'|'error')`), form errors under each field (react-hook-form, `.input-error`, `.field-error`).
- Icons: lucide-react only. No emoji. `aria-hidden` on decorative icons, `aria-label` on icon-only buttons.
- Avoid generic AI look: no ALL-CAPS eyebrows, no `→` in button text, no identical card grids everywhere, no gradient washes.
- Mark simplifications `// ponytail: <limit>, <upgrade path>`.
- When done run `npm --prefix client run build` (from project root) and fix every error in YOUR files.

## Existing building blocks
- `context/AuthContext.jsx`: `useAuth()` → `{ user, signIn(user), updateUser(user), logout(msg?) }`.
  user = `{ id, fullName, email, role: 'owner'|'investor'|'admin', phone, governorate, preferredLanguage, isVerified, subscriptionPlan: 'basic'|'pro'|'proplus', avatarUrl, acceptedRulesAt, createdAt }`.
- `context/ToastContext.jsx`: `useToast()`.
- `services/authService.js`: `authService.register(payload)`, `.login(email, pw)` (both resolve to user, token stored), `.me()`, `homeFor(role)`.
  Errors: rejected axios error with `err.code` (e.g. `EMAIL_TAKEN`, `INVALID_CREDENTIALS`, `VALIDATION_ERROR`, `NETWORK_ERROR`) and `err.fields` `{ field: ruleCode }` (ruleCodes: email, passwordLength, passwordDigit, fullNameLength, phoneFormat, governorate, role, required).
  register payload: `{ fullName, email, password, role: 'owner'|'investor', phone?, governorate?, preferredLanguage?, acceptRules? }`. Password: 8–72 chars with a digit.
- `services/userService.js`: `userService.updateMe(patch)` → user. patch keys: fullName, phone, governorate, preferredLanguage, avatarUrl, subscriptionPlan (owners), acceptRules: true (sets acceptedRulesAt).
  `userService.changePassword` does NOT exist yet — call `api.patch('/users/me/password', { currentPassword, newPassword })` via `services/api.js` from a tiny function inside your page file (error code `WRONG_PASSWORD`).
  `adminService.listUsers({ role?, q? })`, `adminService.verifyUser(id, bool)`. Single user: `api.get('/admin/users/'+id).then(r => r.data.user)`.
- `services/projectService.js`:
  - `projectService.getTop(limit, { sector, q, place })` → ranked active projects with `rank` (1-based) and `score`.
  - `.search(filters)`, `.getById(id)`, `.listAll()` (all statuses, for admin), `.byOwner(email)`, `.similarTo(email, n)`, `.stats()` → `{ launched, raised, activeInvestors }`.
  - `.toggleLike(id)` → bool liked. `.favorites()` → `{ liked: [project], rated: [project] }`.
  - `.launch(draft)` → new pending project. draft: `{ name, tagline?, pitch, problem, solution, useOfFunds, sector, governorate, stage, amountNeeded, rne, team: [{name, role}], logoDataUrl }`.
  - `.getDraft()`, `.saveDraft(obj)`, `.clearDraft()` (sync). `.resubmit(id, patch)` → back to pending. `.report(projectId, reason, details)`.
  - `referenceData` = `{ SECTORS, GOVERNORATES, STAGES }` (each item has `id`, `label: {fr,en,ar}`, sectors also `icon` = lucide icon name). `sectorById(id)`, `governorateById(id)`.
  - Project object: `{ id, name, tagline, pitch, problem, solution, useOfFunds (all {fr,en,ar}), sector, governorate, stage, amountNeeded, amountRaised, rne, status: 'active'|'pending'|'rejected', rejectionReason, ownerEmail, ownerName, team: [{name, role}], createdAt, likes, ratings: {5:n,...1:n}, investments: [{investorId, amount, date}], logo: {shape, tone}, logoDataUrl?, documents: [{name, size}], liked, myRating, ratingAvg, ratingCount, ownerPlan }`.
- `services/ratingService.js`: `.rate(projectId, stars)`, `.myRatings()`, `.receivedBy(ownerEmail)` → `{ histogram, average, count, feedback: [{ projectId, investorId, stars, comment, at }] }`.
- `services/investorService.js`: `.hallOfFame(n)`, `.getById(id)`, `.byIdSync(id)`, `.portfolio()` → `{ items: [{ investorId, amount, date, project }], total, count, bySector: {sector: amount} }`, `.myTop5()` → `[{ project, stars }]`. `investorIdFor(user)`.
  Investor: `{ id, name, organization, title, ticketMin, ticketMax, sectors, governorate, deals, isActive, fameScore, joinedAt, bio, email }`.
- `services/interestService.js`:
  - `interestService.forOwner(email)` → `[{ id, projectId, investorId, investor, project, message, at, status }]`; `.respond(interest, accept)` → `{ conversationId }`;
    `.statusFor(projectId)` (sync, investor) → 'none'|'pending'|'accepted'|'declined'; `.express(projectId, message)`; `.hasAccepted(user)` (sync) → message room unlocked?
  - `messageService.list(user)` → conversations `{ id, projectId, project, investorId, investor, ownerEmail, ownerName?, messages: [{from:'owner'|'investor', text, at}], last, unread }`;
    `.get(id, user)` → conversation or null (marks read); `.send(id, text, user)` → message.
- `services/notificationService.js`: `.list()` → `[{ id, type, projectId, project, actor, at, unread, stars? }]`; `.markAllRead()`.
  types: interestReceived, interestAccepted, interestDeclined, newRating, projectApproved, projectRejected, newMessage, welcome, planChanged.
- `services/adminDataService.js`: `.moderate(projectId, 'active'|'rejected', reason)` (reason required for rejected), `.reports()` → `[{ id, projectId, project, reason, details, reporterId|reporterName, at, status: 'open'|'dismissed'|'resolved'|'hidden' }]`, `.setReportStatus(id, status)`.
- `services/planService.js`: `PLANS`, `planById`, `LAUNCH_FEE_TND`, `launchFee(planId)`, `showsAds(user)`. `services/adService.js`: `adService.list()` → `[{ id, sponsor, title, body, cta, tone }]`.
- Components:
  - `components/ui.jsx`: `useAsync(fn, deps)` → `{ data, loading, error, reload, setData }`, `Reveal`, `Skeleton`, `CardSkeletons`, `EmptyState({icon,title,text,action,to|onAction,tone})`, `ProgressBar({value,max,tone,label})`, `Modal({open,onClose,title,wide})`, `LikeButton({liked,count,onToggle,light})`, `StarRating({value,onRate?,size,label})`, `VerifiedBadge`.
  - `components/ProjectLogo.jsx`: default `ProjectLogo({project,size:'xs'|'sm'|'md'|'lg'|'xl'})`, `ProjectCover({project})`.
  - `components/Plans.jsx`: default `PlanCards({currentPlan?, onSelect?(planId), busy})` (without onSelect: CTA links to /signup/owner), `PlanBadge({plan})`.
  - `components/Contact.jsx`: `ContactDock({dark})`, `FloatingHelp` (already in AppLayout).
  - `components/Avatar.jsx`: default `Avatar({name,src,size:'xs'|'sm'|'md'|'lg'|'xl'})`, `initials()`. `components/Logo.jsx`: default `Logo`, `LogoMark`.
- Layouts already provide header, footer/bottom nav, skip link and `<main id="main">`. Owner world bg sand-50, investor navy-50, admin ink-50.
  Pages render their own `container-page` sections. Use `id` anchors for in-page sections (navbar/bottom nav link to `#search`, `#favorites`).

## Demo accounts (seeded, password `Demo#Fekrti2026`, admin `Admin#Fekrti2026`)
owner.basic@fekrti.tn (Basic, message room locked), owner.pro@fekrti.tn (Pro), owner.proplus@fekrti.tn (Pro+), investor.one@fekrti.tn, investor.two@fekrti.tn, admin@fekrti.tn.
API runs on http://localhost:5000/api; client dev on http://localhost:5173 (both already running, do not start/stop them).
