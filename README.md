# CUE: theatre and live event tickets

A full-stack ticket booking system built for Incubyte's TDD Kata. Visitors browse upcoming theatre,
concert, conference, sports and comedy events; signed-in users book and cancel tickets; admins
manage events and seats.

**Live demo:** https://event-booking-system-assessment.vercel.app

| Demo account | Email              | Password         |
| ------------ | ------------------ | ---------------- |
| User         | `demo@example.com` | `Demo-user-2026` |

The **Admin panel** link in the footer offers a public demo admin in one click
(`admin-demo@example.com` / `Demo-admin-2026`), so anyone can try managing events.

**Use demo account** in the sign-in window fills these in. The local admin login is in
[.env.example](.env.example); a deployed site uses its own.

## Screenshots

| Home                                       | Filters and events                                                     |
| ------------------------------------------ | ---------------------------------------------------------------------- |
| ![Home page](docs/screenshots/01-home.png) | ![Filters and event cards](docs/screenshots/02-filters-and-events.png) |

| Sign up                                            | Log in                                           |
| -------------------------------------------------- | ------------------------------------------------ |
| ![Sign-up window](docs/screenshots/03-sign-up.png) | ![Log-in window](docs/screenshots/05-log-in.png) |

| Curated rows                                     | Movies section                            |
| ------------------------------------------------ | ----------------------------------------- |
| ![Curated rows](docs/screenshots/14-curated.png) | ![Movies](docs/screenshots/15-movies.png) |

| Event detail                                          |
| ----------------------------------------------------- |
| ![Event detail](docs/screenshots/06-event-detail.png) |

| Booking confirmed                                                  |
| ------------------------------------------------------------------ |
| ![Booking confirmation](docs/screenshots/13-booking-confirmed.png) |

| Booking                                                 | E-ticket                                      |
| ------------------------------------------------------- | --------------------------------------------- |
| ![Booking dialog](docs/screenshots/07-book-tickets.png) | ![E-ticket](docs/screenshots/08-e-ticket.png) |

| My bookings                                         | Admin console                                   |
| --------------------------------------------------- | ----------------------------------------------- |
| ![My bookings](docs/screenshots/09-my-bookings.png) | ![Admin console](docs/screenshots/11-admin.png) |

<details>
<summary>Phone layout and the add-event form</summary>

<img src="docs/screenshots/10-mobile.png" alt="Home page on a phone" width="300">

![Add event form](docs/screenshots/12-admin-add-event.png)
</details>

## Features

- Browse without an account; register and sign in from a window over the page (JWT, user and admin roles).
- A two-row navbar with a city picker and sections for movies, theatre, concerts, comedy, sports,
  dining and conferences, plus curated rows on the home page.
- A looping, auto-advancing featured slideshow with a pause button.
- One search box for any term, and filters for venue, a scrollable date strip and a price slider.
- A dark, black-and-white interface with photography in colour.
- Book a chosen number of tickets. The button is disabled for sold-out and started events.
- My Bookings with upcoming, past and cancelled tabs, cancellation, and the same printable ticket
  that was torn off when booking. Admins manage events and do not book.
- A booking told as a little receipt printer: the ticket feeds out of the card, and tearing or
  tapping it brings it to the centre, ready to print (less motion for visitors who ask for it).
- A separate admin panel, where signing in as admin lands: add, edit and delete events, add seats,
  and sort them by section and city.

## Tech stack

| Layer    | Choice                                                                                  |
| -------- | --------------------------------------------------------------------------------------- |
| API      | Node 24, TypeScript, Express 5, zod, Drizzle ORM                                        |
| Database | PostgreSQL (Neon in production; embedded PGlite or Docker locally)                      |
| Web      | React 19, Vite, Tailwind CSS 4, React Router, TanStack Query, React Hook Form, Radix UI |
| Testing  | Vitest, Supertest, Testing Library, MSW, Playwright, axe                                |
| Delivery | Vercel, GitHub Actions                                                                  |

The API and web app share their validation rules and types through `packages/shared`.
Design decisions are explained in [docs/architecture.md](docs/architecture.md).

## Run it locally

You need Node 24. No database install is required: if `DATABASE_URL` is empty, the API uses an
embedded PostgreSQL ([PGlite](https://pglite.dev)) stored on disk in `.data/`.

```bash
git clone https://github.com/KNMNikhil/event-booking-system.git
cd event-booking-system
npm ci
cp .env.example .env
```

**Backend** (http://localhost:4000):

```bash
npm run db:seed
npm run dev -w apps/api
```

**Frontend** (http://localhost:5173), in a second terminal:

```bash
npm run dev -w apps/web
```

`npm run dev` starts both at once. `npm run db:seed -- --reset` restores the demo data.

To use a PostgreSQL server instead, run `docker compose up -d db` and set
`DATABASE_URL=postgres://ebs:ebs@localhost:5432/ebs` in `.env`. The embedded database allows one
process at a time, so stop the API before seeding it.

## API

All `/api/events` and `/api/bookings` routes need `Authorization: Bearer <token>`. Visitors who are
not signed in use two read-only routes under `/api/public/events`, so the protected routes stay as
the assessment specifies them.

`q` backs the single search box: every word must match the name, venue, description, code, kind of
event (including words like "theater", "gig" or "match") or the date in India time.

| Method | Path                        | Who    | Purpose                                                                                                    |
| ------ | --------------------------- | ------ | ---------------------------------------------------------------------------------------------------------- |
| POST   | `/api/auth/register`        | anyone | Create an account                                                                                          |
| POST   | `/api/auth/login`           | anyone | Get a token                                                                                                |
| GET    | `/api/events`               | user   | Upcoming events                                                                                            |
| GET    | `/api/events/search`        | user   | `q` (any term), `name`, `venue`, `city`, `category`, `from`, `to`, `minPrice`, `maxPrice`, `page`, `limit` |
| GET    | `/api/events/:id`           | user   | One event                                                                                                  |
| POST   | `/api/events`               | admin  | Add an event                                                                                               |
| PUT    | `/api/events/:id`           | admin  | Update details (not the seat count)                                                                        |
| DELETE | `/api/events/:id`           | admin  | Delete an event                                                                                            |
| POST   | `/api/events/:id/add-seats` | admin  | `{ "seats": 10 }`                                                                                          |
| POST   | `/api/events/:id/book`      | user   | `{ "tickets": 2 }`                                                                                         |
| GET    | `/api/bookings/me`          | user   | Your bookings                                                                                              |
| POST   | `/api/bookings/:id/cancel`  | owner  | Cancel and return the seats                                                                                |
| GET    | `/api/health`               | anyone | Service and database status                                                                                |

Errors have one shape:

```json
{ "error": { "code": "INSUFFICIENT_SEATS", "message": "..." } }
```

## Business rules

| Rule                                                        | Response when broken            |
| ----------------------------------------------------------- | ------------------------------- |
| Event codes are unique, ignoring case and spaces            | 409 `EVENT_CODE_TAKEN`          |
| Tickets are a whole number of at least 1                    | 400 `INVALID_TICKET_COUNT`      |
| You cannot book more seats than remain, even concurrently   | 409 `INSUFFICIENT_SEATS`        |
| Started or past events cannot be booked                     | 409 `EVENT_ALREADY_STARTED`     |
| Only the owner can cancel a booking                         | 403 `NOT_BOOKING_OWNER`         |
| A booking is cancelled once                                 | 409 `BOOKING_ALREADY_CANCELLED` |
| No cancellation after the event starts                      | 409 `EVENT_ALREADY_STARTED`     |
| An upcoming event with confirmed bookings cannot be deleted | 409 `EVENT_HAS_ACTIVE_BOOKINGS` |

A failed booking never changes the seat count, and a booking keeps the price paid even if the
event's price changes later.

## Tests

```bash
npm test
npm run test:coverage
npm run test:e2e
npm run test:report
```

The latest results and coverage are in [docs/test-report/SUMMARY.md](docs/test-report/SUMMARY.md).
The browser tests use your installed Google Chrome and a throwaway database. The concurrency test
runs against a real PostgreSQL server in CI (`TEST_DATABASE_URL`) and against PGlite locally.

### Test-driven development

Features were built as pairs of commits: a failing test marked `[red]`, then the smallest change
that passes it marked `[green]`. `git log --oneline --reverse` shows the sequence. The browser
tests, the concurrency check and the later visual changes were written after the code.

## Deploy to Vercel

1. Import the repository into Vercel.
2. Add a Neon Postgres database from the Vercel Marketplace (this sets `DATABASE_URL`).
3. Add these environment variables for Production:

   | Name                                    | Value                        |
   | --------------------------------------- | ---------------------------- |
   | `JWT_SECRET`                            | 32 or more random characters |
   | `ADMIN_EMAIL`, `ADMIN_PASSWORD`         | the admin account            |
   | `DEMO_USER_EMAIL`, `DEMO_USER_PASSWORD` | the demo account above       |

4. Deploy. The build applies migrations and seeds the accounts and demo events.
5. Check it: `npm run smoke -- https://your-app.vercel.app`

## Known limitations and next steps

- The login rate limit is kept in memory, so each serverless instance counts separately.
- The token lives in `localStorage`; a strict Content-Security-Policy reduces the risk.
  Short-lived tokens with `httpOnly` refresh cookies would be the next step.
- Tickets are general admission. A theatre seat map is the next feature.
- No payments, idempotency keys, waitlist or generated API documentation.
- Photographs are from Unsplash, used under the [Unsplash licence](https://unsplash.com/license) and
  served by the site itself (`scripts/fetch-photos.js` saves them).
- Events, venues and tickets are invented; the ticket barcode is not scanned anywhere.

## My AI Usage

### Tools

- **Claude Code** with **Claude Opus 5.5**: the first plan.
- **Claude Code** with **Claude Sonnet 5.5**: the refined plan, code, tests, debugging and these
  documents.

The raw, unedited session history is in [prompts/](prompts/). Every AI-assisted commit carries a
`Co-authored-by:` trailer, enforced by a commit hook.

### How it was used

| Area     | What the AI did                                                          | What I decided                                                                |
| -------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Planning | Turned the assessment into screens, API, schema and a two-day schedule   | Theatre as the showcase, seat map only as a stretch goal                      |
| Design   | Proposed colours, type and the ticket layout                             | Supplied the District and ticket references; asked for muted, minimal colours |
| Code     | Wrote the failing tests from the business rules, then the implementation | Required tests to pass before anything is pushed                              |
| Delivery | Wrote hooks, CI, scripts and documentation                               | Run pushes and deployment myself; commits are under my name                   |

### How the output was checked

Type checking, linting, unit, integration, component and browser tests, coverage gates and an
automated accessibility scan. The AI also walked through the running app in a browser.

### Reflection

- **Where it helped:** turning each business rule into a test before writing code, and covering a
  full stack within two days.
- **Where it went wrong:** a commit linter rejected two test commits and their files slipped into
  the following `[green]` commits. Later, a scripted edit failed halfway and several commits were
  labelled `[green]` while nine tests failed. Both times the local, unpushed history was rebuilt,
  and later commits went through a script that ran the tests and refused a label that did not
  match the result.
- **What only showed up on screen:** a button label wrapping on phones, identical-looking posters
  and a screenshot taken before a dialog had closed all passed the automated tests. Looking at the
  app was still necessary.
