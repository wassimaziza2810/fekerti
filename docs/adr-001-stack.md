# ADR-001: Stack and data boundary

**Status:** accepted · **Date:** 2026-11-26

## Context
Fekrti must ship a complete, polished product experience (owner, investor, admin) while only users and auth
are backed by a real database. Payments, file storage, real-time chat, email and the RNE API are out of scope
but must be easy to add.

## Decision
- **Frontend:** React + Vite (JavaScript), React Router 6, Tailwind 3 (logical properties for RTL),
  framer-motion, react-i18next (fr/en/ar), react-hook-form, axios, lucide-react. Hosted on Netlify (SPA redirect).
- **Backend:** Express + Sequelize + MySQL 8 (dialect from `.env`, so PostgreSQL works too). bcrypt + JWT,
  express-validator, helmet, cors, express-rate-limit. Runs on localhost; Render/Railway ready.
- **Data boundary:** `User` is real (MySQL). Projects, investors, ratings, likes, interests, messages and
  notifications are dummy data served through `client/src/services/*`, with user actions in localStorage
  keyed by user id. Each service function has the same signature an API call would have.
- **Errors:** the API returns stable codes, translated on the client.

## Consequences
- Swapping a dummy service for a real endpoint changes one file, no page changes.
- Dummy actions are per browser, not shared between users (e.g. an investor's interest is visible to the
  owner only on the same browser). Documented under "Known shortcuts" in the README.
- JWT in localStorage is simple but XSS-sensitive; upgrade path: httpOnly cookie + CSRF token.
