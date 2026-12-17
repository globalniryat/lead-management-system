# Project rules — Lead Management System

Read this file first. Follow it for every change. Source of truth for requirements: `Assignment26.pdf` (kept next to this folder). API contract: `docs/API.md`.

## Stack (latest stable)
- Frontend: Vite + React 19 (functional components, hooks only) + MUI + React Router + Axios. JavaScript, not TypeScript.
- Backend: CodeIgniter 4 REST API, PHP 8.4, `firebase/php-jwt` for auth.
- Database: MySQL-compatible (MariaDB locally; TiDB Cloud / any MySQL 8 in production, TLS via `database.default.encrypt`). Migrations are the source of truth; `database/*.sql` is exported from them.

## Layout
- `backend/` CI4 app. Controllers in `app/Controllers/Api`, filters in `app/Filters`, business rules in `app/Services`, queries in `app/Models`.
- `frontend/src/` — `api/` (Axios calls only), `auth/`, `components/` (reusable), `pages/`, `hooks/`, `theme/`, `utils/`.
- `docs/` API contract and implementation document. `database/` SQL files. `render.yaml` deploys API (Docker) + frontend (static) on Render; `.github/workflows/ci.yml` runs both test suites.

## Rules
1. No hardcoded URLs, secrets, credentials or magic strings. Config comes from `.env` (`.env.example` is committed, `.env` never).
2. Authorization lives in the backend. Every lead query goes through `LeadModel::scopedFor($user)`. The frontend only hides UI.
3. A user requesting another user's lead gets 404 (not 403).
4. Do not over-engineer. No unused code, no speculative abstractions, no comments that restate code. Reuse components and helpers before writing new ones.
5. Validation on both sides. Backend returns `422 {message, errors:{field:msg}}`; the frontend maps `errors` onto form fields.
6. Every page handles loading, empty, error and success states.
7. Mobile first: test at 390px, 820px and 1280px. Tables become card lists on small screens.
8. UI style: Apple-inspired — SF Pro/Inter type with tight tracking, flat near-opaque white surfaces on a soft #f5f5f7 canvas, glass (backdrop blur) only on floating chrome, 12px controls / 20px surfaces / pill buttons, one accent (#0071e3). Tokens live in `src/theme/tokens.js` and `glass.js`; every glass surface needs solid fallbacks for no-blur and reduced-transparency.
9. Every feature ships with tests (PHPUnit feature tests, Vitest component tests). Do not report done while tests fail.
10. Keep the README current when behaviour, setup or env vars change.
11. AI assistance is disclosed in the README. Do not hide it and do not add any author or contributor claims that are not true.

## Commands
- Backend: `cd backend && php spark migrate && php spark db:seed DatabaseSeeder && php spark serve` (port 8080); tests: `composer test`.
- Frontend (Node >= 22.12): `cd frontend && npm run dev` (5173); `npm run lint`, `npm test`, `npm run build`.
