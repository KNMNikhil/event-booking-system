# Architecture

## Overview

```mermaid
flowchart LR
  B[Browser: React SPA] -->|static files| V[Vercel CDN]
  B -->|/api/*| F[Vercel function: Express]
  F --> P[(Neon PostgreSQL)]
  S[packages/shared: schemas and types] -.-> B
  S -.-> F
```

One Vercel project serves both, so the browser talks to a single origin and needs no CORS setup.

## API layers

`routes` validate input, `services` hold the business rules, `repositories` hold the SQL.
`createApp({ db, clock, config })` receives its dependencies, so tests run the real app against a
real database with a controllable clock.

Visitors read events through `/api/public/events`, a separate read-only router over the same
service that always behaves as a normal user. The protected routes are unchanged.

## Data model

```mermaid
erDiagram
  users ||--o{ bookings : makes
  events ||--o{ bookings : receives
  users { uuid id  text email  text password_hash  enum role }
  events { uuid id  text code  text venue  enum category  timestamptz starts_at  int ticket_price_paise  int seats_available }
  bookings { uuid id  int tickets  int unit_price_paise  int total_price_paise  enum status }
```

The database enforces the invariants too: unique event codes and emails, non-negative seats,
at least one ticket per booking, and `total = unit price × tickets`.

## Decisions

**Atomic booking.** Seats are taken with a single conditional update inside a transaction:

```sql
UPDATE events SET seats_available = seats_available - :tickets
WHERE id = :event AND seats_available >= :tickets AND starts_at > :now
```

Two concurrent requests cannot both take the last seat, because the second update waits for the
first and then re-checks the condition. No application lock is needed. If no row changes, the
service reads the event again to report the right error.

**Money in integer paise.** Avoids floating-point errors. The API speaks rupees.

**Injected clock.** "Has the event started?" is tested at exact instants.

**Seats are not editable through `PUT`.** Overwriting the count could erase a concurrent booking;
use `add-seats`.

**Deletion.** An upcoming event with confirmed bookings cannot be deleted, so nobody silently loses
a ticket.

**PostgreSQL.** The data is relational and booking needs transactions and constraints. SQLite has
no persistent disk on Vercel, and MongoDB would make these guarantees more work.

**Embedded PostgreSQL for local use.** PGlite runs the same SQL without installing a server. CI
also runs against PostgreSQL 17 to cover real connection concurrency.

## Security

bcrypt password hashes, signed expiring tokens, admin checks on the server, strict input schemas,
a 10 kb body limit, rate-limited login and registration, security headers on the API and a
Content-Security-Policy on the web app.
