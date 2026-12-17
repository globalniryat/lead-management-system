# Lead Management System

A responsive lead management app with role-based access: **React + MUI** frontend, **CodeIgniter 4** REST API, **MySQL** database.

> **AI assistance disclosure:** this project was built with the help of an AI coding assistant (Anthropic's Claude), including the code, tests and documentation. It was reviewed and tested before submission.

## Features

- **Landing page:** a simple public real-estate home page at `/` with a link to the CRM sign-in at `/login` (staff land on `/dashboard` after signing in). Content lives in `frontend/src/pages/landing/content.js`.
- **Roles:** Admin and User. Users only ever see, edit and delete their own leads. This is enforced in the API on every request, not just in the UI. Another user's lead returns 404.
- **Dashboard:** total leads, count per status, upcoming follow-ups, recently updated leads (scoped to the logged-in user; admins see everything).
- **Leads:** create, view, edit, delete; duplicate prevention on country code + phone; creator and timestamps shown.
- **Follow-up history:** add a status, message and optional next interaction date to a lead. History is append-only (no edit or delete).
- **Search, filter, pagination:** search by name or phone, filter by status, combine both, reset, server-side pagination with metadata.
- **Admin only:** CSV or Excel (.xlsx) import with row-level errors, CSV or Excel export that respects the current filters, user management (add, edit, activate/deactivate) and status management (add, edit, activate/deactivate, delete when unused).
- **UI:** modern, Apple-inspired design; works on desktop, tablet and mobile; loading, empty, error and success states throughout.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, MUI, React Router, Axios |
| Backend | CodeIgniter 4 (PHP 8.4), JWT (`firebase/php-jwt`) |
| Database | MySQL 8 (MariaDB 10.6+ and TiDB also work) |
| Tests | PHPUnit (API), Vitest + Testing Library (UI) |

## Project structure

```
backend/    CodeIgniter 4 API (see backend/README.md)
frontend/   React app (see frontend/README.md)
database/   schema.sql and sample_data.sql
docs/       API.md (endpoint contract), IMPLEMENTATION.pdf, screenshots
render.yaml Render Blueprint (deploys the API and the frontend)
.github/    CI workflow (backend and frontend tests)
```

## Prerequisites

- Node.js 22.12 or newer and npm
- PHP 8.4 with the `intl`, `mbstring`, `mysqli`, `curl`, `openssl`, `zip`, `dom` and `xmlreader` extensions
- Composer 2
- MySQL 8 (or MariaDB) running locally
- Git

## Installation and run

### 1. Database

Create a database and a user (adjust names and password):

```sql
CREATE DATABASE lead_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE lead_management_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'lms'@'localhost' IDENTIFIED BY 'choose_a_password';
GRANT ALL ON lead_management.* TO 'lms'@'localhost';
GRANT ALL ON lead_management_test.* TO 'lms'@'localhost';
```

### 2. Backend

```bash
cd backend
composer install
cp .env.example .env        # Windows: copy .env.example .env
```

Edit `backend/.env`: set the database user and password, and set `jwt.secret` to a long random string:

```bash
php -r "echo bin2hex(random_bytes(32));"
```

Then create the tables and demo data, and start the API (http://localhost:8080):

```bash
php spark migrate
php spark db:seed DatabaseSeeder
php spark serve --port 8080
```

Prefer SQL files? `database/schema.sql` creates the tables and statuses, and `database/sample_data.sql` adds demo users, leads and follow-ups. Use either the migrations or the SQL files, not both.

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run dev                 # http://localhost:5173
```

## Environment variables

**Backend (`backend/.env`)**: full table, including the production (underscore) names, in [backend/README.md](backend/README.md)

| Key | Purpose |
|---|---|
| `database.default.*` | Database host, name, user, password, port, and `encrypt` / `sslCa` for TLS (required by hosted TiDB) |
| `jwt.secret` | Required. At least 32 random characters. The API will not start issuing tokens without it |
| `jwt.ttl` | Token lifetime in seconds (default 28800) |
| `cors.allowedOrigins` | Comma-separated frontend origins, e.g. `http://localhost:5173` |
| `app.proxyIPs` | Trusted reverse-proxy ranges, needed behind Render so login throttling sees the real client IP |

**Frontend (`frontend/.env`)**

| Key | Purpose |
|---|---|
| `VITE_API_URL` | Required. API base URL, e.g. `http://localhost:8080/api/v1`. The production build fails if it is empty |
| `VITE_APP_NAME` / `VITE_APP_SHORT_NAME` | App name and short name shown in the UI |
| `VITE_COMPANY_NAME` | Company name on the public landing page (default `Landmark Realty`) |
| `VITE_CONTACT_EMAIL` | Optional; shows contact email links on the landing page |

The landing page text and property cards are sample content for demonstration (`frontend/src/pages/landing/content.js`).

## Demo credentials (local testing only)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `Admin@123` |
| User | `user@example.com` | `User@1234` |
| User | `user2@example.com` | `User@1234` |

Log in as both users to see the ownership rules: each user only sees their own leads, while the admin sees all of them.

## Import and export format

Import accepts `.csv` or `.xlsx` (first sheet, max 2 MB). Header row required: `name,country_code,phone,status`. The status must be an active status name (for example `New`). Country code may be written `91` or `+91`. Valid rows are saved; invalid or duplicate rows are listed with their row number, field and reason (the first 200 are shown). In Excel, format the phone and country-code columns as **Text** if values start with `0` or `+`. The import page offers a CSV template download.

Export (admin) downloads the current search and status filter as CSV or Excel from the Export menu on the leads page. CSV cells that could be read as formulas are neutralised.

## Tests

```bash
cd backend && composer test                       # API tests (uses lead_management_test)
cd frontend && npm run lint && npm test && npm run build
```

## Deployment (Render + TiDB Cloud, free tiers)

Everything runs on **Render**, defined in [`render.yaml`](render.yaml): a Docker web service for the API (`lms-api`) and a static site for the frontend (`lms-web`). The MySQL-compatible database is **TiDB Cloud Starter** (free, no card, TLS required), because Render has no free MySQL.

1. **Push this repo to GitHub.** Render deploys from Git.
2. **Database:** create a free TiDB Cloud Starter cluster. In its SQL editor run `CREATE DATABASE lead_management;`. From the cluster's *Connect* dialog note the host, port (4000), user and password.
3. **Render:** *New > Blueprint*, pick the repo. Render reads `render.yaml` and asks for the values marked `sync: false`:
   - `lms-api`: `database_default_hostname`, `database_default_database` (`lead_management`), `database_default_username`, `database_default_password`, `app_baseURL` (`https://lms-api.onrender.com/`, use the real service URL shown in the dashboard), `cors_allowedOrigins` (the frontend URL, e.g. `https://lms-web.onrender.com`, no trailing slash), and `ADMIN_EMAIL` / `ADMIN_PASSWORD` for the first admin account (8-72 characters).
   - `lms-web`: `VITE_API_URL` = `https://lms-api.onrender.com/api/v1`.
   - Service names must be unique on Render; if `lms-api` or `lms-web` are taken, Render appends a suffix. Use the real URLs, and update the `connect-src` host in the static site's CSP header if you use a custom API domain.
4. **First start:** the API container migrates the database and creates the first admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD` plus the default statuses. Demo data is not loaded in production (`RUN_SEEDERS` is refused unless `ALLOW_DEMO_SEED=true`).
5. **Verify:** open `https://<lms-api>/api/v1/health`, then sign in on the frontend URL.

Notes:
- Render's free web service sleeps after 15 minutes idle; the first request afterwards takes about a minute. Wake it before a demo.
- `jwt_secret` is generated by Render. `app_proxyIPs` is preset to the private ranges; see [backend/README.md](backend/README.md) for how to check that login throttling sees real client IPs.
- The Docker image and the TiDB TLS connection could not be tested in the development environment (no Docker, no TiDB account), so check the first deploy's logs.
- The same Blueprint also works on any host that runs a Docker container and serves static files; only `render.yaml` is Render specific.

## Security notes

- Role and ownership checks live in the API (`LeadModel::scopedFor`), the UI only hides actions.
- Passwords are hashed with bcrypt; deactivated users are rejected on their next request; login is rate limited.
- The login token is kept in `localStorage`, so the frontend ships a strict Content Security Policy and renders all server text as plain text.
- Phone uniqueness is global (country code + phone), as the assignment requires, so a duplicate error can reveal that a number exists under another user.
