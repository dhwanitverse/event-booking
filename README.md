<div align="center">

# 🎟️ VENUZA — Event Ticket Booking System

**A full-stack Event Ticket Booking System built with strict TDD, atomic MongoDB transactions, and a modern React + Tailwind CSS interface.**

[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-5.22-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Vitest-2.x-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)

</div>

---

## ✨ Key Features

| Area | Capabilities |
| :--- | :--- |
| **🔐 Authentication & RBAC** | User registration & login, JWT (`1h` expiry), `bcrypt` (cost `12`), and role-based access control (`USER` / `ADMIN`). |
| **📅 Event Discovery** | Paginated upcoming events, multi-criteria search (name, venue, category, date range, price range, sorting), and dedicated event detail pages. |
| **⚡ Atomic Booking & Cancellation** | Prisma `$transaction` with conditional atomic updates and `P2034` write-conflict retry prevents overbooking and double seat restoration under concurrent requests. |
| **🎫 My Bookings & E-Tickets** | Booking history with `canCancel` status, confirmation dialog, `.ics` calendar export, and printable e-ticket stub. |
| **🛠️ Admin Dashboard** | Create, update, delete (blocked if bookings exist), and atomically add seats to events. |

---

## 🧱 Tech Stack

- **Backend**: Node.js 20, Express, TypeScript, Prisma ORM, MongoDB Atlas, Zod, Helmet, CORS, Express Rate Limit, Morgan, Vitest, Supertest
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Router v6, Axios, React Hook Form + Zod, Vitest, React Testing Library

---

## 🚀 Getting Started

### Prerequisites
- **Node.js 20+** and `npm`
- **MongoDB Atlas** cluster (or a MongoDB replica set for Prisma transactions)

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
> Backend runs on `http://localhost:4000`

### 2. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
> Frontend runs on `http://localhost:5173`

---

## 🧪 Running Tests

```bash
# Backend unit tests
cd backend && npx vitest run tests/unit

# Backend full suite (unit + MongoDB concurrency tests)
cd backend && npm test

# Frontend unit & component tests
cd frontend && npm test
```

### Latest Verified Test Results
| Suite | Files | Tests | Status |
| :--- | :---: | :---: | :---: |
| **Backend** (`vitest run`) | 5 | 16 / 16 | ✅ Passed |
| **Frontend** (`vitest run`) | 2 | 6 / 6 | ✅ Passed |

---

## 📚 Documentation

- [API Documentation](docs/API.md)
- [Architecture & Design Decisions](docs/DECISIONS.md)
- [Requirements Traceability](docs/REQUIREMENTS_TRACEABILITY.md)
- [Test Report](docs/TEST_REPORT.md)

---

## 🔒 Security Notes

- Passwords are hashed with `bcrypt` (cost `12`); `passwordHash` is never returned in API responses.
- JWTs are stored in `localStorage` in the SPA for simplicity (mitigated by React escaping and Helmet headers).
- All `/api/events*` and `/api/bookings*` routes require a valid Bearer token.

---

## 🤖 My AI Usage

- **Tools Used**: Google Antigravity
- **How AI Was Used**:
  - Scaffolding the monorepo structure and SOLID service/repository layers.
  - Writing failing unit and concurrency tests first (**RED**), then implementing services, repositories, and controllers (**GREEN**).
  - Migrating Prisma from PostgreSQL to MongoDB Atlas with `P2034` write-conflict retry handling.
  - Building and styling the React + Tailwind CSS frontend components.
- **Co-authorship**: All AI-assisted commits include `Co-authored-by: Google Antigravity <AI@users.noreply.github.com>`.
- **Reflection**: Using AI accelerated boilerplate generation, test scaffolding, and UI iteration, while manual verification and test runs caught edge cases such as MongoDB `P2034` write conflicts under concurrent bookings and numeric `Float` seeding.
