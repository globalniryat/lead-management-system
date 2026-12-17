# Lead Management System: API

REST API built with CodeIgniter 4 (PHP 8.4), MySQL/MariaDB (and MySQL-compatible services such as TiDB) and JWT authentication. The full contract is in [`../docs/API.md`](../docs/API.md).

## Structure

| Path | Purpose |
|---|---|
| `app/Controllers/Api` | Thin controllers: read input, call a service or model, return JSON |
| `app/Filters` | `JwtAuthFilter` (loads the user on every request), `AdminFilter` |
| `app/Services` | Business rules: JWT, lead access, lead validation, CSV/XLSX import (`ImportFileReader`, `LeadImportService`) and export (`LeadExportService`) |
| `app/Models` | All queries. `LeadModel::scopedFor($user)` is the only way leads are read |
| `app/Database` | Migrations (source of truth) and seeders |
| `app/Commands` | `php spark admin:bootstrap` (first admin, used by the Docker entrypoint) |
| `docker/` | Apache and PHP settings used by the `Dockerfile` |
| `tests/Feature` | PHPUnit API tests against a separate test database |

## Run locally

```bash
composer install
cp .env.example .env          # then set database.*.password and jwt.secret (required)
php spark migrate
php spark db:seed DatabaseSeeder
php spark serve               # http://localhost:8080
```

Requires PHP 8.4 with the `intl`, `mysqli`, `zip`, `xmlreader`, `dom` and `mbstring` extensions (`zip` and `xmlreader` are needed for `.xlsx` files).

`DatabaseSeeder` creates the demo accounts, the six default statuses and 25 sample leads. For an empty system seed only `UserSeeder` and `StatusSeeder`. All seeders can be re-run safely.

Demo logins: `admin@example.com` / `Admin@123`, `user@example.com` / `User@1234`, `user2@example.com` / `User@1234`.

Create the two MySQL databases first (`lead_management` and `lead_management_test`) and grant your user access to both. `database/schema.sql` and `database/sample_data.sql` at the repository root are an alternative to migrations and seeders; use one route or the other. `sample_data.sql` sets follow-up dates relative to the day it is imported.

## Tests

```bash
composer test
```

Tests migrate and use `database.tests.*` only; the development database is never touched.

## Import and export (CSV and Excel)

- `POST /api/v1/leads/import` accepts `.csv` or `.xlsx` (max 2 MB, admin only) with the columns `name,country_code,phone,status`. The first worksheet of a workbook is read. The extension and the file content must agree, otherwise the answer is a clean `422`.
- A spreadsheet stores a number typed into a cell as a number and drops leading zeros and a leading `+`. Numeric cells are read as their digits, so `9811100001` works, but format the `country_code` and `phone` columns as **Text** if values start with `0` or `+`.
- The response lists at most 200 row errors (`errors_truncated` tells whether there were more); `total`, `success` and `failed` are always exact.
- `GET /api/v1/leads/export?format=csv|xlsx` streams the result in chunks of 1000 rows through a temporary file, so memory use does not grow with the number of leads. In XLSX files every cell is plain text.

## Configuration

Values come from `.env` or from real environment variables, so a host such as Render needs no `.env` file. For environment variables use underscores instead of dots. Do not mix the two on one machine: a dotted key in `.env` wins over an underscore environment variable.

| `.env` key | Environment variable | Required | Example / notes |
|---|---|---|---|
| `CI_ENVIRONMENT` | `CI_ENVIRONMENT` | yes in production | `production` (the Docker image sets it). Hides error details |
| `app.baseURL` | `app_baseURL` | yes | `https://lms-api.onrender.com/` (trailing slash) |
| `database.default.hostname` | `database_default_hostname` | yes | `gateway01.ap-southeast-1.prod.aws.tidbcloud.com` |
| `database.default.database` | `database_default_database` | yes | `lead_management` |
| `database.default.username` | `database_default_username` | yes | |
| `database.default.password` | `database_default_password` | yes | |
| `database.default.port` | `database_default_port` | no | `3306` default; `4000` for TiDB Cloud |
| `database.default.encrypt` | `database_default_encrypt` | yes for TiDB Cloud | `true` connects over TLS and verifies the server certificate. Default `false` |
| `database.default.sslCa` | `database_default_sslCa` | when `encrypt` is true | Path of a CA bundle. The Docker image sets `/etc/ssl/certs/ca-certificates.crt`. The app refuses to start if `encrypt` is true and this is empty |
| `database.tests.*` | `database_tests_*` | tests only | Same keys for the test database |
| `jwt.secret` | `jwt_secret` | **yes** | At least 32 random characters, for example `php -r "echo bin2hex(random_bytes(32));"`. `.env.example` leaves it empty and the API refuses to issue or accept tokens while it is empty or shorter than 32 characters |
| `jwt.ttl` | `jwt_ttl` | no | Token lifetime in seconds, default 28800 |
| `cors.allowedOrigins` | `cors_allowedOrigins` | yes | Comma separated frontend origins. Must equal the browser's `Origin` exactly: scheme and host, **no trailing slash** (`https://lms.example.com`, not `https://lms.example.com/`) |
| `app.proxyIPs` | `app_proxyIPs` | recommended behind a proxy | Comma separated IPs or CIDR ranges of the reverse proxies, see below. Empty by default: the connecting address is used |
| | `PORT` | no | Docker only. Port Apache listens on; Render sets it, default 10000 |
| | `ADMIN_EMAIL`, `ADMIN_PASSWORD` | recommended | Docker only. Both set: on start the first admin is created if no admin exists. The password must be 8-72 characters. Setting only one of them stops the container |
| | `ADMIN_NAME` | no | Docker only. Display name of that admin, default `Administrator` |
| | `RUN_SEEDERS` | no | Docker only. `true` loads the demo accounts and sample leads. **Refused when `CI_ENVIRONMENT=production`** (the container exits) unless `ALLOW_DEMO_SEED=true` |
| | `ALLOW_DEMO_SEED` | no | Docker only. `true` allows `RUN_SEEDERS` in production. Only for a throwaway demo: the demo logins are public |

Login attempts are limited to 10 per minute for each IP and email, and 60 per 5 minutes for each IP (HTTP 429).

### Reverse proxy and the client IP (`app.proxyIPs`)

Login throttling needs the real client address. Behind a proxy the TCP peer is the proxy, so every user would share one limit. When the peer is listed in `app.proxyIPs`, the app reads `X-Forwarded-For` from the right, skips every address that is itself in `app.proxyIPs`, and uses the first remaining one. Addresses are only trusted when they are vouched for by a listed proxy, so a client cannot fake its IP by sending its own header.

On Render the proxy addresses are not fixed, but they are private: the container only receives traffic from Render's internal network. Set

```
app_proxyIPs=10.0.0.0/8,172.16.0.0/12,192.168.0.0/16
```

and verify it after deploying (this could not be tested here): send 11 wrong logins for one email from one network, then one wrong login for the same email from a different network (for example a phone on mobile data). The first network gets `429` on the 11th attempt; the second must still get `401`. If it gets `429` too, every request is seen as coming from one address: the real client is not being picked up, so check what Render puts in `X-Forwarded-For` (for example public edge addresses on the right) and add those ranges to `app_proxyIPs`. Never use `0.0.0.0/0`: that would trust any client.

## Database notes (MySQL 8, MariaDB, TiDB)

- Migrations and `database/schema.sql` use only portable DDL: InnoDB tables, `utf8mb4` / `utf8mb4_unicode_ci`, `INT UNSIGNED` keys, `ENUM`, `DATETIME`, named secondary and unique indexes and foreign keys. Nothing is MariaDB-only. `schema.sql` is a `SHOW CREATE TABLE` export from MariaDB, so integer columns carry display widths such as `int(10)`; MySQL 8 accepts them with a deprecation warning and TiDB accepts them silently.
- TiDB Cloud needs TLS (`database.default.encrypt=true`) and port 4000. Foreign keys are enforced by current TiDB versions.
- TiDB `AUTO_INCREMENT` values are unique but not guaranteed to be increasing across several TiDB servers. The dashboard picks the "latest update" of a lead by the highest update id; if strict ordering matters on a multi-node cluster, create the tables with `AUTO_ID_CACHE 1`.
- Duplicate-phone handling relies on the unique key `uq_leads_phone` and MySQL error 1062, which TiDB reports the same way.
- The TiDB connection settings could not be tested from this repository (no TiDB account and no Docker here).

## Deploy with Docker (Render)

`Dockerfile` is a multi-stage build: a Composer stage installs production dependencies, the runtime stage is `php:8.4-apache-bookworm` with `intl`, `mysqli`, `zip` and OPcache, the production `php.ini` and `opcache.validate_timestamps=0`. Apache serves `public/` on `$PORT`; the front-controller rewrite and the `Authorization` header pass-through are configured in `docker/apache.conf` with `AllowOverride None`, so the image does not depend on `public/.htaccess` being honoured. A `HEALTHCHECK` calls `GET /api/v1/health`.

On start `docker-entrypoint.sh` waits for the database (up to 10 tries, 3 seconds apart) while running `php spark migrate`, then runs `php spark admin:bootstrap` if `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set. That command creates the six default statuses (only when there are none) and the first admin (only when no admin exists), so it is safe to leave configured; statuses an admin later deletes or renames are not recreated.

Create a Web Service from this folder with the Docker runtime and set at least: `app_baseURL`, `database_default_*` (plus `database_default_encrypt=true` for TiDB Cloud), `jwt_secret`, `cors_allowedOrigins`, `app_proxyIPs`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`. Render has no free MySQL, so use an external MySQL-compatible database.

The Dockerfile has not been built in this environment (Docker is not installed here); its steps were checked by reading and its entrypoint logic by running the script against stubs.

> **Warning: `RUN_SEEDERS=true` loads the demo accounts (`admin@example.com` / `Admin@123` and others) and sample leads.** The container refuses it in production unless `ALLOW_DEMO_SEED=true`. Use that only for a throwaway demo and never on a public deployment.
