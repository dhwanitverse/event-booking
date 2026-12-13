# VENUZA — Event Ticket Booking System

A full-stack Event Ticket Booking System built with **Node.js 20, Express, TypeScript, Prisma ORM, MongoDB Atlas, React 18, Tailwind CSS, and Vite**, following Test-Driven Development (TDD) and SOLID architecture.

## Features
- **Authentication & RBAC**: User registration, login, JWT (1h expiry), bcrypt (cost 12), and role-based access (`USER` / `ADMIN`).
- **Event Management (Admin)**: Create, update, delete (blocked if bookings exist), and atomically add seats to events.
- **Event Discovery**: Paginated upcoming events, multi-criteria search (name, venue, category, date range, price range, sorting), and detailed event pages.
- **Atomic Ticket Booking & Cancellation**: Prisma `$transaction` with conditional atomic updates and `P2034` write-conflict retry prevents overbooking and double seat restoration under concurrent requests.
- **My Bookings & E-Tickets**: View booking history with `canCancel` status, confirmation dialog, `.ics` calendar export, and printable e-ticket stub.

## Tech Stack
- **Backend**: Node.js 20, Express, TypeScript, Prisma ORM, MongoDB Atlas, Zod, Helmet, CORS, Express Rate Limit, Morgan, Vitest, Supertest.
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Router v6, Axios, React Hook Form + Zod, Vitest, React Testing Library.

## Prerequisites
- Node.js 20+ and npm
- MongoDB Atlas cluster (or a MongoDB replica set for Prisma transactions)

## Local Setup

### 1. Backend Setup
```bash
cd backend
cp .env.example .env
# Set DATABASE_URL in .env to your MongoDB Atlas connection string
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev
```
Backend runs on `http://localhost:4000`.

### 2. Frontend Setup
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

# Backend full suite (unit + MongoDB concurrency tests)
cd backend && npm test

# Frontend unit & component tests
cd frontend && npm test
```

Latest verified test results:
- **Backend**: 5 test files passed, 16/16 tests passed (unit + concurrency).
- **Frontend**: 2 test files passed, 6/6 tests passed.

## Documentation
- [API Documentation](docs/API.md)
- [Architecture & Design Decisions](docs/DECISIONS.md)
- [Requirements Traceability](docs/REQUIREMENTS_TRACEABILITY.md)
- [Test Report](docs/TEST_REPORT.md)

## Security Notes
- Passwords are hashed with `bcrypt` (cost 12); `passwordHash` is never returned in API responses.
- JWTs are stored in `localStorage` in the SPA for simplicity (mitigated by React escaping and Helmet headers).
- All `/api/events*` and `/api/bookings*` routes require a valid Bearer token.

## My AI Usage
- **Tools Used**: Google Antigravity.
- **How AI Was Used**: Scaffolding the monorepo structure, writing failing unit and concurrency tests first (RED), implementing services/repositories/controllers (GREEN), migrating Prisma from PostgreSQL to MongoDB Atlas with write-conflict retry handling, and building the React + Tailwind frontend.
- **Co-authorship**: AI-assisted commits include `Co-authored-by: Google Antigravity <AI@users.noreply.github.com>`.
- **Reflection**: Using AI accelerated boilerplate generation, test scaffolding, and UI iteration, while manual verification and test runs caught edge cases such as MongoDB `P2034` write conflicts under concurrent bookings and numeric `Float` seeding.
