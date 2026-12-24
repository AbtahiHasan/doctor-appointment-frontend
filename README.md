# Doctor Appointment — Frontend

Next.js 16 (App Router) frontend for the doctor appointment platform. It talks to
the Express API in [`../backend`](../backend) and gives each role its own
dashboard.

## The problem

Patients cannot reliably see a doctor's real availability, so booking means
phone calls and guesswork. This app lets patients browse verified doctors, book a
live slot and pay online, while doctors and admins manage the marketplace from
dedicated dashboards.

## Roles

| Role | Dashboard |
| --- | --- |
| **Patient** | `/dashboard` — find doctors, book and pay, appointment history, notifications, profile |
| **Doctor** | `/doctor` — profile, consultation fee, weekly availability, slots, appointment requests |
| **Admin** | `/admin` — stats, doctor approvals, specializations, doctors, appointments, payments, users |

## Features

- Public landing page, doctor directory with server-side search / filter / sort /
  pagination, and doctor detail pages.
- Email/password and Google login, registration, protected role dashboards.
- Booking flow with slot selection and SSLCommerz checkout; booking success page.
- Patient appointment history with appointment and payment status, cancel and
  delete actions.
- Doctor dashboard to edit profile, set availability, generate slots, and
  confirm / reject / complete appointments.
- Admin dashboard with a live stats grid, **full CRUD for specializations** and
  **doctors**, an appointment table with payment status and delete, and a
  paginated **payments** view with status, date range, search and sort.
- Responsive UI with skeletons, empty states, retryable error states, toasts and
  accessible dialogs.
- Client-side validation with Zod + React Hook Form mirroring the server rules.

## Stack

- Next.js 16 (App Router, `proxy.ts`), React 19, TypeScript
- Tailwind CSS v4, shadcn-style components built on Base UI
- TanStack Query for server state
- React Hook Form + Zod
- Lucide icons
- ImgBB for avatar uploads

## Setup

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev      # http://localhost:3000
```

The backend must be running (default `http://localhost:5000`). Start it first:

```bash
cd ../backend && npm run dev
```

Scripts:

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | Lint |

## Environment variables

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend base URL, e.g. `http://localhost:5000/api` |
| `NEXT_PUBLIC_IMGBB_API_KEY` | ImgBB API key for avatar uploads |

## Demo logins

One seeded account per role (from `backend/prisma/seed.ts`):

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@gmail.com` | `Admin@123` |
| Doctor | `doctor@gmail.com` | `Doctor@123` |
| Patient | `patient@gmail.com` | `Patient@123` |

## Live links

> Replace these placeholders with the deployed URLs before submitting.

- Frontend: `<ADD_LIVE_FRONTEND_URL>`
- Backend API: `<ADD_LIVE_BACKEND_URL>/api`

## Project structure

```
src/
  app/
    (auth)/login, register
    (patient)/dashboard/...
    (doctor)/doctor/...
    (admin)/admin/...
    doctors/, specializations/, about/, how-it-works/
  components/
    admin/, patient/, doctor/, ui/
  hooks/         # TanStack Query hooks per domain
  lib/           # API client, schemas, formatting, server auth
  proxy.ts       # route gate + login redirect-back
```

## Design decisions

### Token storage

Authentication uses **httpOnly cookies** issued by the backend, not
`localStorage`. The browser attaches them automatically on credentialed
requests, and no JavaScript (including third-party scripts) can read the token.
This removes the classic XSS token-theft vector that comes with
`localStorage`. The client never decodes the JWT for role checks: it calls
`/auth/me` and lets the server decide. The trade-off is that every API call must
send `credentials: "include"` and the backend CORS origin must match exactly.

### Route protection and redirect-back

`src/proxy.ts` (Next 16's replacement for middleware) gates `/dashboard`,
`/doctor` and `/admin`. When the access cookie is missing it redirects to
`/login?next=<path>`, and the login form sends the user back to that path after
signing in. Because a cookie can be present but expired, the role layouts also
re-verify with `/auth/me` and re-login with the same `?next=` path.

### Server state

All data fetching goes through TanStack Query hooks in `src/hooks/`. Queries use
paginated response parsing, keep previous data while paging, and invalidate the
right keys after mutations so tables and stats stay in sync.

### Payments

The frontend only initiates checkout and renders the result. It never marks a
payment as paid; the backend verifies every SSLCommerz callback server-side.
