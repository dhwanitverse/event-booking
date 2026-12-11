# EventPass — Event Ticket Booking System

A full-stack Event Ticket Booking System built with **Node.js 20, Express, TypeScript, Prisma, PostgreSQL 15+, React 18, Tailwind CSS, and Vite**, following strict Test-Driven Development (TDD) and SOLID architecture.

## Features
- **Authentication & RBAC**: User registration, login, JWT (1h expiry), bcrypt (cost 12), role-based access (`USER` / `ADMIN`).
- **Event Management (Admin)**: Create, update, delete (blocked if bookings exist), and atomically add seats to events.
- **Event Discovery**: Paginated upcoming events, multi-criteria search (name, venue, category, date range, price range, sorting).
- **Atomic Ticket Booking & Cancellation**: Prisma `$transaction` with conditional atomic updates prevents overbooking and double seat restoration under concurrent requests.
- **My Bookings**: View booking history with `canCancel` status and confirmation dialog.

## Tech Stack
- **Backend**: Node.js 20, Express, TypeScript, Prisma ORM, PostgreSQL 15+, Zod, Helmet, CORS, Express Rate Limit, Morgan, Vitest, Supertest.
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Router v6, Axios, React Hook Form + Zod, Vitest + React Testing Library.

## Prerequisites
- Node.js 20+ and npm
- PostgreSQL 15+ (via Docker Compose or local installation)

## Local Setup

### 1. Start PostgreSQL
```bash
docker compose up -d
```
*(Or create `event_booking` and `event_booking_test` databases in your local PostgreSQL instance.)*

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
npm run dev
```
Backend runs on `http://localhost:4000`.

### 3. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

## Running Tests
```bash
# Backend unit tests
cd backend && npx vitest run tests/unit

# Backend full suite (requires PostgreSQL running for integration/concurrency)
cd backend && npm test

# Frontend unit & component tests
cd frontend && npm test
```

## Documentation
- [API Documentation](docs/API.md)
- [Architecture & Design Decisions](docs/DECISIONS.md)
- [Requirements Traceability](docs/REQUIREMENTS_TRACEABILITY.md)
- [Test Report](docs/TEST_REPORT.md)

## Security Notes
- Passwords are hashed with `bcrypt` (cost 12); `passwordHash` is never returned in API responses.
- JWTs are stored in `localStorage` in the SPA for simplicity (tradeoff: susceptible to XSS if untrusted scripts run; mitigated by React escaping and Helmet headers).
- All `/api/events*` and `/api/bookings*` routes require a valid Bearer token.

## My AI Usage
- **Tools Used**: Google Antigravity.
- **How AI Was Used**: Scaffolding monorepo structure, writing failing unit/integration/concurrency tests first (RED), implementing services/repositories/controllers (GREEN), and building React components.
- **Co-authorship**: All AI-assisted commits include `Co-authored-by: Google Antigravity <AI@users.noreply.github.com>`.
- **Reflection (CANDIDATE TO REVIEW AND REWRITE IN OWN WORDS)**:
  - *Candidate should review and rewrite this section in their own words before submission, describing what worked well, what AI mistakes were caught, and what was verified manually.*
