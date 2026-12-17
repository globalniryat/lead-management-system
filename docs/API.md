# API contract — `/api/v1`

JSON in, JSON out. Auth: `Authorization: Bearer <jwt>` on everything except `POST /auth/login` and `GET /health`.
Dates: `created_at`/`updated_at` are `YYYY-MM-DD HH:MM:SS` (UTC); `next_interaction_date` is `YYYY-MM-DD`. All dates are UTC; a `next_interaction_date` is accepted from yesterday (UTC) onwards, a one-day tolerance so users west of UTC can choose their local today.
Malformed query parameters never cause a server error: `page` and `per_page` that are not positive integers fall back to 1 and 10 (`page` is capped at 100000, `per_page` at 100), a non-text `search` (such as `search[]=a`) is ignored, and ids too large to exist return 404.

## Conventions
- Success: `{ "data": ... }`; lists add `"meta": { "current_page", "per_page", "total", "total_pages" }`.
- Validation failure: `422 { "message": "Validation failed", "errors": { "field": "message" } }`.
- Other errors: `{ "message": "..." }` with 401 (missing/invalid token, inactive user), 403 (role not allowed), 404 (not found **or not yours**), 409 (conflict, e.g. status in use).
- Role and ownership are enforced in the backend on every request.
- Routing: a known path called with a method it does not support (for example `DELETE /dashboard`) returns `404 { "message": "Not found" }`, not 405. `OPTIONS` on any path under `/api/v1` is answered `204` for CORS preflight.

## Objects
```
User    { id, name, email, role: "admin"|"user", is_active: true|false, created_at, updated_at }
Status  { id, name, sort_order, is_active, created_at, updated_at }
Lead    { id, name, country_code: "+91", phone: "9876543210", status_id, status_name,
          created_by, created_by_name, created_at, updated_at }
Update  { id, lead_id, status_id, status_name, message, next_interaction_date|null,
          created_by, created_by_name, created_at }
```
`country_code` is normalised to `+` followed by 1-4 digits (input `91` or `+91` both become `+91`; whitespace is removed). `phone` is stored as digits only, 6-15 digits: spaces, dashes, dots and parentheses (`[\s\-().]`) are stripped before validation, so `(981) 110-0001` is stored as `9811100001`; any other character is a validation error.

## Auth
| Endpoint | Body | Response |
|---|---|---|
| `GET /health` | — | public, `{ data: { status: "ok" } }` |
| `POST /auth/login` | `{ email, password }` | `{ data: { token, user } }`; 401 `Invalid email or password`; 403 `Account is deactivated`; 429 when throttled (10 attempts per minute per IP and email, 60 per 5 minutes per IP) |
| `GET /auth/me` | — | `{ data: User }` |

## Dashboard — `GET /dashboard`
Scoped: admin sees all leads, user sees own.
```
{ data: {
  total_leads,
  status_counts: [ { status_id, status_name, count } ],      // every active status (zero included) plus any inactive status that still has leads (count > 0)
  upcoming_followups: [ { lead_id, lead_name, next_interaction_date, status_name } ], // next 10, date >= yesterday UTC, ascending
  recent_leads: [ Lead ]                                      // last 5 by updated_at desc
} }
```
`sum(status_counts[].count) == total_leads` always holds: deactivating a status never hides the leads that use it. Inactive statuses without leads are not listed.

## Leads
| Endpoint | Access | Notes |
|---|---|---|
| `GET /leads?search=&status_id=&page=1&per_page=10` | auth, scoped | `search` matches name via LIKE, and also phone (digits, with or without country code) when the term consists only of digits, `+`, spaces, dashes and parentheses with at least 2 digits (so `Imp 2` matches names only); `per_page` max 100; newest first |
| `POST /leads` | auth | body `{ name, country_code, phone, status_id }`; `created_by` from token; 422 for duplicate `country_code+phone` (`errors.phone`, also when a concurrent request wins the race) and for inactive/unknown status |
| `GET /leads/{id}` | owner/admin | returns Lead |
| `PUT /leads/{id}` | owner/admin | same body as POST; duplicate check ignores itself; the lead's current `status_id` is accepted even if that status is now inactive, only a changed status must be active |
| `DELETE /leads/{id}` | owner/admin | cascades updates; `{ data: { id } }` |
| `GET /leads/export?search=&status_id=&format=csv` | admin | download of every lead matching the filters (not paginated; read in chunks of 1000, so large exports do not exhaust memory). `format` is `csv` (default; `text/csv; charset=utf-8`, UTF-8 with BOM) or `xlsx` (`application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`); any other value, including an empty one, is `422 { errors: { format } }`. Filename `leads-YYYYMMDD-HHMMSS.csv|xlsx` (UTC) in `Content-Disposition`. Columns: `id,name,country_code,phone,status,created_by,created_at,updated_at`. CSV: free-text cells (`name`, `status`, `created_by`) starting with `= + - @` are prefixed with `'`; `country_code`, `phone`, ids and dates are never altered. XLSX: every cell is a text cell (never a formula or a number), so values appear exactly as stored and phone numbers keep leading zeros. Both formats import back cleanly |
| `POST /leads/import` | admin | multipart field `file`: a `.csv` or `.xlsx` file, max 2 MB. The extension and the content must agree: a renamed file, a corrupt or password-protected workbook and an empty file are `422 { errors: { file } }`. Header row required: `name,country_code,phone,status` (any order, case-insensitive, extra columns ignored). XLSX: the first sheet is read; numeric cells are accepted (a phone stored as a number is read as its digits), but a spreadsheet drops leading zeros and a leading `+` from numbers, so format `country_code` and `phone` columns as text. Response `{ data: { total, success, failed, errors: [ { row, field, message } ], errors_truncated } }`. `row` is the 1-based spreadsheet row number (header = row 1; blank rows are skipped but counted). `errors` lists at most the first 200 problems; `errors_truncated` is `true` when more existed, while `total`, `success` and `failed` always count every row. Valid rows are saved even if others fail, all inside one transaction. Duplicate detection: a phone repeated in the file, or already in the database (also when a concurrent request takes it), becomes a row error on `phone`. CSV files that are not valid UTF-8 are read as Windows-1252 |

Admin-only routes return 403 for role `user`.

## Lead updates (history, append-only)
| Endpoint | Access | Notes |
|---|---|---|
| `GET /leads/{id}/updates` | owner/admin | newest first |
| `POST /leads/{id}/updates` | owner/admin | body `{ status_id, message, next_interaction_date? }`; also sets the lead's status; `message` required (max 2000); date must be a valid date, not before yesterday UTC; the lead's current `status_id` is accepted even if that status is now inactive, a different status must be active |

No PUT/DELETE exists for updates.

## Statuses
| Endpoint | Access | Notes |
|---|---|---|
| `GET /statuses` | auth | active statuses only, ordered by `sort_order` |
| `GET /admin/statuses` | admin | all statuses |
| `POST /admin/statuses` | admin | `{ name, sort_order?, is_active? }`, name unique |
| `PUT /admin/statuses/{id}` | admin | same fields; deactivating is allowed even when leads use it |
| `DELETE /admin/statuses/{id}` | admin | 409 `Status is in use; deactivate it instead` when any lead or update references it |

Seeded: New, Contacted, Interested, Follow-up, Converted, Not Interested.

## Users (admin)
| Endpoint | Notes |
|---|---|
| `GET /admin/users?page=&per_page=` | paginated, also returns `lead_count` per user |
| `POST /admin/users` | `{ name, email, password (min 8), role }`, email unique |
| `PUT /admin/users/{id}` | `{ name, email, role, password? }` (password only changed when provided) |
| `PATCH /admin/users/{id}/status` | `{ is_active }`; an admin cannot deactivate or demote themself (422) |

Passwords are never returned. Inactive users cannot log in and existing tokens are rejected (401).

## Seed credentials (local only)
- Admin: `admin@example.com` / `Admin@123`
- Users: `user@example.com` / `User@1234`, `user2@example.com` / `User@1234`
