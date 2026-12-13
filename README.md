<div align="center">

<!-- Replace with a 1280x640 banner of your hero ticket: docs/assets/banner.png -->
<img src="docs/assets/banner.png" alt="Venuza: discover, experience, remember" width="100%" />

<br />

# 🎟️ Venuza

**Event booking that cannot sell the same seat twice.**

A full-stack ticketing platform built test-first, with atomic MongoDB transactions and concurrency-safe booking.

<br />

[**Live demo**](YOUR_LIVE_URL) &nbsp;·&nbsp; [**API docs**](docs/API.md) &nbsp;·&nbsp; [**Design decisions**](docs/DECISIONS.md) &nbsp;·&nbsp; [**Test report**](docs/TEST_REPORT.md)

<br />

![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)

![Express](https://img.shields.io/badge/Express-4.x-000000?style=flat-square&logo=express)
![Prisma](https://img.shields.io/badge/Prisma-5.22-2D3748?style=flat-square&logo=prisma)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-3.x-06B6D4?style=flat-square&logo=tailwindcss)
![Vitest](https://img.shields.io/badge/Vitest-2.x-6E9F18?style=flat-square&logo=vitest)
![Tests](https://img.shields.io/badge/tests-22%20passing-brightgreen?style=flat-square)

</div>

<br />

```text
╭──────────────────────────────────────────────┬──────────────╮
│  ☆  V E N U Z A   P R E S E N T S  ☆         ┆  VNZ-2027-01 │
│                                              ┆  ▌▌▐▌▌▐▐▌▌▐  │
│  Discover. Experience. Remember.             ┆              │
│                                              ┆  Seats  ▓▓▓░ │
│  [ Browse ]  [ Book ]  [ Cancel ]  [ .ics ]  ┆  Admit  1    │
╰──────────────────────────────────────────────┴──────────────╯
```

## ⚡ At a glance

| | |
|---|---|
| **The problem** | When many people book the last seats at the same moment, naive apps oversell. |
| **The approach** | Conditional atomic updates inside Prisma transactions, with automatic retry on MongoDB write conflicts. |
| **The proof** | Concurrency tests written first (RED), then the implementation (GREEN). |
| **The result** | 22 automated tests passing across backend and frontend. |

<br />

## 📸 Screenshots

<!-- Add real screenshots to docs/assets/ and keep the same file names. -->

| Discover | Book |
|:---:|:---:|
| <img src="docs/assets/events.png" alt="Event discovery page" /> | <img src="docs/assets/booking.png" alt="Booking flow" /> |

| My tickets | Admin dashboard |
|:---:|:---:|
| <img src="docs/assets/tickets.png" alt="Ticket wallet" /> | <img src="docs/assets/admin.png" alt="Admin dashboard" /> |

<br />

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

### 🔎 For attendees
- **Discover** upcoming events with pagination and sorting
- **Search** by name, venue, category, date range and price range
- **Book** tickets with atomic seat reservation
- **Cancel** safely, with seats restored exactly once
- **Download** printable e-tickets and `.ics` calendar files

</td>
<td width="50%" valign="top">

### 🛠️ For organizers
- **Create, update and delete** events
- **Manage** available seats
- **Role-based access** keeps admin tools away from regular users
- **Secure sessions** with JWT and bcrypt-hashed passwords

</td>
</tr>
</table>

<br />

## 🧠 How it prevents overbooking

The hard part of ticketing is not showing events. It is making sure two people can never take the same last seat.

```mermaid
sequenceDiagram
    autonumber
    participant A as User A
    participant B as User B
    participant S as Booking service
    participant DB as MongoDB

    A->>S: Book 2 seats (2 left)
    B->>S: Book 2 seats (2 left)
    S->>DB: Transaction: decrement seats WHERE seats ≥ 2
    DB-->>S: Success for A
    S->>DB: Transaction: decrement seats WHERE seats ≥ 2
    DB-->>S: No match (0 left)
    S-->>B: 409 Not enough seats
    S-->>A: 201 Booking confirmed
```

| Technique | Why it matters |
|---|---|
| **Prisma `$transaction`** | The seat change and the booking record succeed or fail together. |
| **Conditional atomic update** | The database itself refuses to go below zero, so no check-then-write gap. |
| **`P2034` retry logic** | Write conflicts under heavy concurrency are retried instead of surfacing as random failures. |
| **Idempotent cancellation** | Cancelling twice cannot restore seats twice. |

<br />

## 🧪 Built test-first

Each feature started as a failing test, then became the smallest implementation that made it pass.

```text
RED    →  write a failing test (including concurrent booking scenarios)
GREEN  →  implement the service / repository / controller
REFACTOR → clean up with the tests as a safety net
```

| Suite | Tooling | Files | Tests | Status |
|---|---|:---:|:---:|:---:|
| Backend | Vitest + Supertest | 5 | 16 / 16 | ✅ |
| Frontend | Vitest + React Testing Library | 2 | 6 / 6 | ✅ |

<sub>Results reflect the latest documented run. Re-run the suites to verify the current code.</sub>

<br />

## 🏗️ Architecture

```mermaid
flowchart LR
    subgraph Client["Frontend · React 18 + Vite"]
        UI[Pages & components] --> RR[React Router]
        UI --> AX[Axios client]
    end

    subgraph Server["Backend · Node 20 + Express"]
        CT[Controllers] --> SV[Services<br/>business rules]
        SV --> RP[Repositories]
        RP --> PR[Prisma ORM]
    end

    AX -->|REST + JWT| CT
    PR --> DB[(MongoDB Atlas)]
```

The backend is layered so each part has one job:

| Layer | Responsibility |
|---|---|
| **Controllers** | HTTP in and out, request validation with Zod |
| **Services** | Business rules: booking, cancellation, authorization |
| **Repositories** | The only place that talks to the database |

<br />

## 🔒 Security

| Area | Implementation |
|---|---|
| Passwords | bcrypt, cost factor 12. `passwordHash` is never returned by the API. |
| Sessions | JWT with 1-hour expiry, sent as a Bearer token |
| Authorization | Role-based access for users and administrators |
| Input | Zod validation on every incoming request |
| Transport | Helmet security headers and CORS configuration |
| Abuse | Express rate limiting |

> **Known trade-off:** the JWT is kept in `localStorage` in this SPA. That is simple, but it is exposed to XSS. For production, move it to an `httpOnly` cookie with CSRF protection.

<br />

## 🛠️ Tech stack

| | Backend | Frontend |
|---|---|---|
| **Language** | TypeScript | TypeScript |
| **Framework** | Node.js 20, Express 4 | React 18, Vite |
| **Data / state** | Prisma 5.22, MongoDB Atlas | Axios, React Hook Form |
| **Validation** | Zod | Zod |
| **Styling** | none | Tailwind CSS, React Router v6 |
| **Security** | Helmet, CORS, rate limit | none |
| **Testing** | Vitest, Supertest | Vitest, React Testing Library |
| **Logging** | Morgan | none |

<br />

## 🚀 Quick start

**You need:** Node.js 20+, npm, Git and a MongoDB Atlas connection string.

```bash
# 1. Clone
git clone YOUR_GITHUB_REPOSITORY_URL
cd event-booking
```

<details open>
<summary><b>Backend</b> → http://localhost:4000</summary>

```bash
cd backend
cp .env.example .env        # then fill in the values below
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev
```

```env
DATABASE_URL=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
PORT=4000
```

</details>

<details open>
<summary><b>Frontend</b> → http://localhost:5173</summary>

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

</details>

<details>
<summary><b>Run the tests</b></summary>

```bash
# Backend unit tests
cd backend && npx vitest run tests/unit

# Full backend suite
cd backend && npm test

# Frontend
cd frontend && npm test
```

</details>

<!-- Add demo accounts here so reviewers never get stuck:
| Role | Email | Password |
|---|---|---|
| User  | user@example.com  | ********** |
| Admin | admin@example.com | ********** |
-->

<br />

## 📚 Documentation

| Document | What's inside |
|---|---|
| [API documentation](docs/API.md) | Endpoints, requests and responses |
| [Architecture & decisions](docs/DECISIONS.md) | Why things are built this way |
| [Requirements traceability](docs/REQUIREMENTS_TRACEABILITY.md) | Each requirement mapped to its implementation |
| [Test report](docs/TEST_REPORT.md) | Coverage and results |

<br />

## 🤖 AI-assisted development

Built with **Google Antigravity** as a development assistant, with every change reviewed and tested by hand.

| AI helped with | I verified and owned |
|---|---|
| Monorepo scaffolding and service/repository layers | Architecture and layering decisions |
| Writing failing tests first (RED) | That the tests describe real booking scenarios |
| Implementing services and controllers (GREEN) | Concurrency behavior under parallel requests |
| Moving Prisma from PostgreSQL to MongoDB Atlas | Schema and data correctness after the migration |
| React and Tailwind components | UI, accessibility and responsiveness |

**What manual testing caught:** MongoDB write conflicts during concurrent bookings, which led to the `P2034` retry logic, and numeric `Float` issues in the seed data.

AI-assisted commits carry this attribution:

```text
Co-authored-by: Google Antigravity <AI@users.noreply.github.com>
```

<br />

## 🎯 What this project demonstrates

- Full-stack TypeScript development, from database to UI
- REST API design with layered architecture
- Transactions and concurrency-safe business logic
- Authentication, authorization and input validation
- Test-driven development with unit and integration tests
- Honest documentation of trade-offs and limits

<br />

<div align="center">

### 🎟️ Venuza
*Discover. Experience. Remember.*

Built with care and a focus on software craftsmanship.

</div>
