# Claude Code Prompt v2: Build "Fekrti / فكرتي"

> Paste everything below this line into Claude Code, opened in an empty folder in VS Code.
> This v2 replaces v1 completely.

---

## 0. Before you write anything: tools, skills and workflow

You are a senior full-stack engineer and an award-level product designer. Build **Fekrti (فكرتي)**, a web platform for Tunisia that connects **project owners** (*porteurs de projets*) who need funding with **investors** looking for reliable projects. Aim for a product that feels like a real, polished startup, not a school template.

### 0.1 Check what you have, then report back
Before planning:

1. **List installed plugins and skills.**
   - Run `/plugin` and check `~/.claude/skills/`, `.claude/skills/` and `~/.claude/plugins/`.
   - Run `/mcp` to list the MCP servers.
   - Show me what you found as a short table.
2. **Use these when they are installed.** When one is missing, tell me how to install it (marketplace or GitHub repo), and continue without it if I say so:

| Skill / plugin | What it's for in this project |
|---|---|
| `frontend-design` (Anthropic) | Visual direction, distinctive UI, avoiding a generic look. **Load before any UI work** |
| `ui-ux-pro-max` (GitHub: nextlevelbuilder/ui-ux-pro-max-skill) | Generate and save the design system (`--design-system --persist -p "Fekrti"`), UX rules, React stack guidance, the pre-delivery checklist |
| `design` plugin: `design-system`, `ux-copy`, `accessibility-review`, `design-critique` | Design tokens, French/English/Arabic microcopy, accessibility audit, self-critique of each finished area |
| `engineering` plugin: `system-design`, `architecture`, `code-review`, `testing-strategy`, `debug`, `documentation`, `deploy-checklist` | Backend and API design, a decision record (ADR) for the stack, review after each phase, tests, README, the Netlify deploy checklist |
| `dataviz` | Charts on the investor portfolio and in the admin panel |
| `webapp-testing` (anthropics/skills) or a **Playwright MCP** | Click through every user journey in a real browser at 375px, 768px and 1280px |
| `skill-creator` | Optional: package repeated work (for example "add a page in 3 languages") as a project skill |
| **Netlify MCP** (if available) | Deploy the frontend and set the environment variables |
| **`design-taste-frontend`** (installed in `~/.agents/skills`) | Visual taste and polish: use it **together with** `frontend-design` and `ui-ux-pro-max` before building each area, and in the final polish phase |
| **`find-skills`** (installed in `~/.agents/skills`) | Use it during the Section 0.1 inventory to find any other skill that would help (React, Express, Sequelize, i18n/RTL, Netlify). Suggest what you find to me; never install anything without my OK |
| **ponytail** (plugin: `/plugin marketplace add DietrichGebert/ponytail`, then `/plugin install ponytail@ponytail`) | Keep the **code** simple and avoid over-engineering. How to use it is below |

**How to use ponytail on this project:**
- Use **`/ponytail lite`** while building. It simplifies *how* things are coded (fewer files, no unneeded abstractions, reuse before writing new code). It must **never remove a feature, page, language, animation or design detail** from this brief. Everything in Sections 4 to 12 is required scope, not over-engineering.
- Run **`/ponytail-review`** at the end of each phase, together with `code-review`.
- Mark every shortcut with a `ponytail:` comment, and run **`/ponytail-debt`** in Phase 8 to list them in the README under "Known shortcuts & upgrade paths".
- If ponytail and this brief disagree, **this brief wins**.

The `remotion-*` skills are installed too, but they are for video, so don't use them here.

3. **Workflow features to use:**
   - **Plan Mode** first. Show me the plan and wait for my approval.
   - **TodoWrite** task list, kept up to date.
   - **Subagents:** use `Explore` and `Plan` for research. Run independent work in parallel, for example translations while building pages.
   - Run `/init` to create a `CLAUDE.md` with the project conventions: folder layout, i18n rule, colors, the services-layer rule.
   - **Build in phases** (Section 11). After each phase:
     - run the app
     - fix every terminal and browser-console error
     - run the `code-review` skill and `/ponytail-review` on what changed
     - give me a short summary
     - **stop and wait for "continue"**
4. Never leave "TODO", "lorem ipsum" or empty pages. The only allowed comment-stub is the RNE verification in Section 6.3.

---

## 1. Context

In Tunisia, many people have project ideas but lack funding. At the same time, investors look for reliable, interesting projects. There is no platform to put them in touch, which slows down new projects.

**Problem statement:** how can project owners and investors in Tunisia connect easily, through a platform that is **secure, accessible and efficient**?

---

## 2. Tech stack (required)

| Layer | Choice |
|---|---|
| Frontend | **React + JavaScript** (no TypeScript), **Vite**, React Router |
| Styling | Tailwind CSS. Use logical properties (`ms-`, `me-`, `ps-`, `pe-`, `start`, `end`) so right-to-left works for free |
| Animation | `framer-motion`, subtle and purposeful, respecting `prefers-reduced-motion` |
| Internationalization | `react-i18next`: **French (default), English, Arabic** |
| Icons | `lucide-react`. No emoji as icons |
| Forms | `react-hook-form` |
| HTTP | `axios`, with one client that reads `VITE_API_URL` |
| Backend | Node.js + Express + **Sequelize** + **MySQL** (the dialect is configurable in `.env`, so PostgreSQL also works) |
| Auth | `bcrypt` and **JWT**, `express-validator`, `helmet`, `cors`, `express-rate-limit` |
| API tests | A **Thunder Client** collection in `server/thunder-tests/` |
| Hosting | Frontend on **Netlify** (`netlify.toml` and a single-page-app redirect). Backend on localhost, ready to move later to Render or Railway |

---

## 3. Project structure

```
fekrti/
├── client/   (React app; Netlify base directory)
│   └── src/ pages/{public,auth,owner,investor,shared,admin} · components/ · layouts/
│            i18n/locales/{fr,en,ar}.json · data/ (dummy) · services/ · context/ · hooks/
└── server/   src/{config,models,controllers,routes,middlewares,seeders} · thunder-tests/
```

**Services-layer rule:** pages never import dummy data directly. They call services such as `projectService.getTop(10)` or `ratingService.rate(projectId, 4)`.
- Today, these services read the dummy data and **save user actions (likes, ratings, interests, launched projects) in localStorage, keyed by the logged-in user's id**.
- Tomorrow, each one becomes an API call, and no page changes.

---

## 4. Data: what is real and what is dummy

### Real (MySQL through Sequelize)

**User model**

- `id`, `fullName`, `email` (unique), `passwordHash`
- `role`: one of `owner`, `investor`, `admin`
- `phone`
- `governorate`: one of Tunisia's 24 governorates
- `preferredLanguage`: one of `fr`, `en`, `ar`
- `isVerified`
- `subscriptionPlan`: one of `basic`, `pro`, `proplus` (default `basic`; owners only)
- `avatarUrl`
- `acceptedRulesAt`: the date the user accepted the platform rules
- timestamps

**Endpoints**

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `PATCH /api/users/me`: updates profile, language and plan (the plan changes right away; payment shows "coming soon")
- `GET /api/admin/users`, `PATCH /api/admin/users/:id/verify`
- `GET /api/health`

**Rules**

- The API returns error codes (for example `EMAIL_TAKEN`), and the frontend translates them.
- The seed script creates an admin, one demo project owner on each plan, and two demo investors. Passwords come from `.env` and are listed in the README.

### Dummy (frontend, realistic, Tunisian)

- **At least 50 projects**, so the investor's "Top 50" view is real. Each has:
  - a generated SVG logo
  - name and pitch, in all 3 languages
  - sector, governorate and stage
  - amount needed and amount raised, in TND
  - an RNE identifier in the format `0000000X` (see 6.3)
  - status: `pending`, `active` or `rejected`, with a reason when rejected
  - likes count, ratings (distribution and average)
  - investments received: investor, amount and date
- **At least 15 investors**: name, photo placeholder (initials avatar), organization, ticket range, preferred sectors, number of deals, `isActive`, and `fameScore` (which drives "most known").
- Conversations, ratings left by investors, and notifications.
- **Ranking score** for the Top lists: a weighted mix of average rating, number of ratings, likes and recency. Document the formula in a comment.

---

## 5. Languages: French, English, Arabic

- A **3-way switcher FR | EN | ع**, always reachable, with `aria-label`s.
- Switching sets `<html lang>` and `dir`, mirrors the layout and changes the font. The choice is remembered (localStorage, and the profile when logged in).
- **Fonts:** *Inter* for French and English; *Cairo* (or *Noto Kufi Arabic*) for Arabic.
- **Arabic tone:**
  - The interface uses **Tunisian Derja written in Arabic script**: warm and natural, like a modern Tunisian app («مرحبا بيك», «عندك فكرة؟»).
  - **Legal and RNE content** uses clear **Modern Standard Arabic**.
  - Never translate word for word.
- Amounts are shown in **TND / د.ت**, with Western digits.
- No hard-coded text: every string goes through i18n. Use the `ux-copy` skill for the microcopy.

---

## 6. The project owner experience: "L'Atelier / الورشة"

The owner's world is themed as a **creative workshop**: warm sand and terracotta accents on top of the navy and emerald brand colors.

### 6.1 Owner home, after login (`/owner`): "Le Souk des idées"
One rich, scrolling home. Each part fades and slides in as you scroll, and each has an anchor so the navbar can jump to it:

1. **Hero:** a short **app description** with live counters (projects launched, TND raised, active investors), and a main **"Launch a project"** button.
2. **Investor Hall of Fame:** a horizontal carousel of the **most known and active investors**.
   - Each card shows initials avatar, name, organization, ticket range and sectors.
   - Active investors get a **pulsing "IN" dot**.
   - Sorted by `fameScore`.
3. **My projects:** a compact strip of the owner's own projects, with status pills, linking to the Atelier.
4. **Similar projects:** a grid of projects in the same sectors, showing **only logo, name and sector** (on purpose, so other owners' details stay private).
5. **Plans:** the 3 subscription cards (6.4). The current plan is highlighted, with an **Upgrade** button.
6. **Contact channels:** WhatsApp, Facebook, Instagram, LinkedIn, email and phone as a dock of icon buttons, plus a floating help button on every page.
7. **Ads (Basic plan only):** tasteful "Sponsored" cards placed between sections. Pro and Pro+ users see none.

### 6.2 Owner profile hub (`/owner/profile`): "L'Atelier"
A **bento-grid dashboard**: a grid of cards of different sizes. On mobile it becomes stacked cards with a sticky section menu. The cards:

| Card | Content |
|---|---|
| **Fekrti Passport** (largest) | A card shaped like an ID card: avatar, name, governorate, "member since", verification badge, **plan badge** (Basic = sand, Pro = emerald, Pro+ = navy with a gold edge) and the average rating in stars. Clicking **Edit** flips the card with an animation to show the **personal info** form, saved through the real API |
| **Platform rules** («Charte Fekrti») | 6 to 8 short illustrated rules. Required **"I accept"** button, which saves `acceptedRulesAt`. Launching a project is blocked until the rules are accepted |
| **My projects** | A board with 3 columns: **Pending** · **Activated** · **Rejected** (rejected projects show the reason and an **Edit & resubmit** button). Plus a big **"Launch a project"** tile |
| **Funded projects** | A "trophy wall" of the projects that **already received investment**: total raised, number of investors, and a mini timeline of investments |
| **Ratings received** | The average rating, a 5-to-1 star histogram, and the latest feedback cards |
| **Interest requests** | Each investor interest shows as a card with **Accept** and **Decline** buttons. **Accept** unlocks the project documents for that investor and opens a conversation. **Decline** sends a polite notification to the investor |
| **Message room** | **Locked** (blurred, with a padlock and the text "Unlocks when an investor shows interest") until at least one interest is accepted. Then it lists the conversations and opens `/messages/:id` |
| **My plan** | The current plan, its benefits, its discount on the launch fee, and an Upgrade button |

### 6.3 Launch a project (`/owner/launch?step=1…5`): "Launch pad"
A full-screen, step-by-step form with a progress track that fills up like a launch countdown. The draft autosaves.

1. **Identity:** a toggle between **CIN** (Tunisian national ID card: front and back) and **Passport**, with an upload area and image preview. Files stay in the browser; nothing is sent to a server.
2. **Company:**
   - **RNE identifiant unique**, with a helper that shows its anatomy: **7 digits + 1 control letter**, for example `0000120H`.
     - Validate only that format on the client.
     - Add this exact comment in the code: `// TODO RNE: real verification against the Registre National des Entreprises API is coming soon`.
     - Include a link to the `/legalisation` page.
   - **Logo** upload, with a live preview on a mock project card.
3. **The project:** name, sector, governorate, pitch, the problem and the solution.
4. **Funding:** amount needed in TND, use of funds, stage, team.
5. **Review & launch:**
   - a summary of everything entered
   - the **launch fee** (a configurable constant, displayed as an example amount) with the plan discount applied: −10%, −20% or −30%
   - the payment button reads "coming soon"

   **Launch** shows a confetti celebration, and the project appears in the **Pending** column.

### 6.4 Subscription plans
Show the plans as 3 cards side by side. On mobile, make them swipeable. **Pro** carries the "Most popular" ribbon.

| | **Basic** | **Pro** | **Pro+** |
|---|---|---|---|
| Discount on project launch | 10% | 20% | 30% |
| Ranking visibility | Can appear in the **Top 50** | Can appear in the **Top 20** | Can appear in the **Top 10** |
| Newsletter email | ✓ | ✓ | ✓ |
| Verified badge | ✗ (not verified) | ✓ | ✓ |
| No ads | ✗ | ✓ | ✓ |
| Special offers | ✗ | ✗ | ✓ |

The same component appears on the public `/pricing` page, on the owner home and in the Atelier.

### 6.5 Legalisation page (`/legalisation`): "Espace RNE"
This page is public. It is linked from the footer, the launch form and the Atelier. Design it as an elegant explainer: a timeline and info cards, not a wall of text.

- **What is the RNE?** The *Registre National des Entreprises* is a public database created by **Law n° 2018-52 of 29 October 2018**. It centralizes information on businesses, people and associations to make economic and financial transactions more transparent. It is managed by the *Centre National du Registre des Entreprises* (CNRE).
- **What it contains:** the commerce register (individuals, companies and commercial entities), the professional register, the associations register, and the register of beneficial owners.
- **The identifiant unique:** the RNE gives each company a unique identifier, required for administrative and tax procedures. Show its anatomy visually: 7 digits + 1 control letter (example `0000120H`, the first 8 characters of a matricule fiscal). Explain why Fekrti asks for it: trust and investor protection.
- **How registration works:** a 3-step timeline:
  1. submit the request, with a CIN or passport for individuals, and the company documents
  2. the RNE checks the identity and the documents
  3. the request is accepted, or rejected with a reason
- **Official link:** a prominent button to https://www.registre-entreprises.tn/rne-public/#/ that opens in a new tab.
- **Banner:** "RNE updates are coming soon on Fekrti" (in 3 languages), with an animated "coming soon" pill.
- Add the disclaimer: "General information only. Refer to the official RNE for your situation."

---

## 7. The investor experience: "Le Radar / الرادار"

The investor's world is themed as a **radar / trading desk**: navy dominant with emerald signals, crisp and data-driven.

### 7.1 Investor home, after login (`/investor`)
1. **Hero:** a short **app description** and a big **smart search bar**.
2. **Filters:** chips and dropdowns for **field/sector**, **name** (text search) and **place** (governorate). Results update instantly, and the filters are saved in the URL (`?sector=&q=&place=`) so they can be shared and the Back button works. On mobile, filters open in a bottom sheet.
3. **Top 10 of the app:**
   - a **podium** for ranks 1 to 3 (gold, silver and bronze accents)
   - an animated list for ranks 4 to 10
   - **"See more"** expands smoothly up to the **Top 50**, loading 10 at a time
   - each project card has:
     - a **♥ Like** toggle with an animated count
     - an **interactive 1-to-5 star rating** (hover preview, keyboard accessible, the investor can change their rating)
     - an "Express interest" button
4. **My favorites:** the projects this investor **liked or rated**, with tabs "Liked" and "Rated", and their own rating shown.
5. **Contact channels:** the same dock as for owners.

### 7.2 Investor profile (`/investor/profile`): "Mon portefeuille"
- **Personal info:** an editable card, saved through the real API.
- **My top 5:** the 5 projects **this investor rated highest**, shown as a ranked shelf.
- **Invested projects:** the portfolio:
  - cards showing amount, date, sector and status
  - totals: number of projects and total invested in TND
  - a sector donut chart (follow the `dataviz` skill)
- **Message room:** a split view listing **every owner they talked to** (avatar, project logo, last message, unread badge). It opens the conversation; on mobile the conversation is full screen.

### 7.3 Project detail (`/investor/projects/:id`)
- Cover image, logo, pitch and a funding progress bar
- Team, and ratings (average + "rate it" stars)
- Like, Express interest and Report buttons
- Documents locked until the owner accepts the interest

---

## 8. Admin (unchanged)
- `/admin`: overview and stats
- `/admin/users`: **real API**, with a "Verify" action
- `/admin/projects/:id`: approve, or reject with a required reason
- `/admin/reports`: handle reports

---

## 9. Routes (complete)

**Public**
- `/` landing
- `/explore` and `/projects/:id`: preview, with details blurred
- `/how-it-works`
- `/pricing`
- `/legalisation`
- `/legal/terms`, `/legal/privacy`, `/legal/risk`
- `/signup`: choose role
- `/signup/owner`, `/signup/investor`
- `/login`
- `/forgot-password`
- `/403`, `*` (404)

**Owner**
- `/owner`: home, "Souk des idées"
- `/owner/profile`: the Atelier
- `/owner/launch?step=1…5`
- `/owner/projects/:id`

**Investor**
- `/investor`: Radar home, with Top 10 / 50, filters and favorites
- `/investor/projects/:id`
- `/investor/profile`: portfolio

**Shared**
- `/messages`, `/messages/:id`
- `/notifications`
- `/settings`: language, password, plan
- `/settings/verification`: identity verification status (Not verified, Pending, Verified). The upload interface is shown only; no file goes to a server

**Admin**
- `/admin`, `/admin/users`, `/admin/users/:id`
- `/admin/projects`, `/admin/projects/:id`
- `/admin/reports`

**Routing rules**

- Each role lands on its own home after login.
- If a protected page was requested, go back to it after login.
- A wrong role goes to `/403`.
- An expired session shows a toast and goes to `/login`.
- A logged-in user who opens `/login` or `/signup` is sent home.

**Mobile bottom navigation (at most 5 items)**

- Owner: Home · Atelier · **＋ Launch** · Messages · Profile
- Investor: Radar · Search · Favorites · Messages · Portfolio

---

## 10. Design system

- Generate and **persist** the design system with `ui-ux-pro-max` and `frontend-design` first, as `design-system/fekrti/MASTER.md`, then follow it everywhere.
- **Brand colors:** deep navy (trust), emerald (growth), plus a Tunisian warm accent (terracotta or sand) for the owner world. Use them only as Tailwind tokens, never raw hex values in components. Text contrast must be at least 4.5:1.
- **Logo:** an SVG wordmark "Fekrti / فكرتي" with a lightbulb-seed icon.
- **Signature details that should make the app memorable:**
  - the flipping Passport card
  - the podium
  - the launch countdown progress
  - the confetti
  - the locked/unlocked message room
  - the investor "IN" pulse
  - the plan badge finishes
- **Quality bar:**
  - mobile first, no horizontal scroll from 320px
  - tap targets of at least 44px
  - visible focus rings
  - modals that trap focus
  - skeleton loaders and empty states with a call to action
  - toasts for feedback
  - form errors shown next to the field
- **Motion:** 150 to 300ms, with exits faster than entrances, and fully disabled under `prefers-reduced-motion`.

---

## 11. Build phases (stop after each one)

1. **Inventory & setup** (Section 0.1 report), `CLAUDE.md`, both apps, Tailwind tokens, persisted design system, i18n with 3 languages and right-to-left, layouts, language switcher, routing.
2. **Backend:**
   - the User model, including `subscriptionPlan` and `acceptedRulesAt`
   - auth, user and admin routes, and the middlewares
   - the seed script and the Thunder Client collection
   - every endpoint tested
3. **Auth UI:** sign up with role choice, log in, protected routes, logout, API errors translated in all 3 languages.
4. **Public pages:** landing, explore preview, how it works, pricing (the shared plans component), **legalisation**, legal pages, 404/403.
5. **Owner:** Souk home, the Atelier bento grid, the Launch pad, project detail, rejected → resubmit.
6. **Investor:** Radar home (Top 10 → 50, like, stars, filters, favorites), project detail, portfolio.
7. **Shared & admin:** message rooms (locked/unlocked logic), notifications, settings, admin panel.
8. **Polish & proof:**
   - `npm run build` passes with no errors
   - walk through every journey in a real browser (`webapp-testing` or Playwright) in FR, EN and AR at 375px, 768px and 1280px
   - run the `accessibility-review`, `design-critique` and `design-taste-frontend` skills and fix what they find
   - run `/ponytail-debt` and add the list of shortcuts to the README
   - run the `deploy-checklist` skill
   - finish the README, covering both setups: everything on localhost, and Netlify plus a hosted backend

---

## 12. Definition of done

- [ ] Sign up and log in work for owners and investors, and users are stored in MySQL. Profile and plan edits are saved.
- [ ] The owner home shows the app description, the Investor Hall of Fame, my projects, similar projects (logo, name and sector only), the plans and the contact channels. Ads appear on Basic only.
- [ ] The Atelier shows the rules (acceptance required), personal info, projects as Pending / Activated / Rejected, funded projects, ratings received, the plan, and the message room, locked until an interest exists.
- [ ] The launch form requires CIN or passport, an RNE identifier in a valid format (with the TODO comment) and a logo, and applies the plan discount.
- [ ] The `/legalisation` page explains the RNE, links to the official site and shows the "updates coming soon" banner.
- [ ] The investor home has the Top 10 with podium, expanding to the Top 50, likes and 1-to-5 star ratings that persist per user, filters by sector, name and place saved in the URL, the liked/rated section, the app description and the contact channels.
- [ ] The investor profile shows personal info, their top 5 rated projects, the invested portfolio with a chart, and a message room listing every owner they talked to.
- [ ] FR, EN and AR are complete. Arabic is right-to-left, with Derja in the interface and Modern Standard Arabic on legal and RNE content.
- [ ] Every page is responsive and accessible. `npm run build` passes, and `netlify.toml` and the redirects are in place.
- [ ] Every data access goes through services, ready to be swapped for API calls.

**Out of scope for now:**
- real payments
- real file storage
- real-time chat
- sending emails
- the live RNE API

Leave a clean extension point for each of them.

**Start now:** do the Section 0.1 inventory, then give me your plan in Plan Mode and wait for my approval.
