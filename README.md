 <div align="center">

# 🎟️ VENUZA

### DISCOVER. EXPERIENCE. REMEMBER.

**Not just tickets. Experiences worth remembering.**

A modern, full-stack event ticket booking platform built with React, TypeScript, Node.js and MongoDB Atlas — featuring concurrency-safe seat reservations, secure authentication, and test-driven development.

<br/>

[🚀 Live Demo](YOUR_LIVE_DEMO_URL) · [📘 API Docs](docs/API.md) · [🏗️ Architecture](docs/DECISIONS.md) · [🧪 Test Report](docs/TEST_REPORT.md)

<br/>

![Node](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)

![Tests](https://img.shields.io/badge/Tests-22%20Passing-B6F542?style=for-the-badge)
![License](https://img.shields.io/badge/Status-Development-8B7CFF?style=for-the-badge)

</div>

---

## ✦ About VENUZA

VENUZA is an event ticket booking platform designed to make discovering and booking events simple, secure, and reliable.

Unlike basic booking applications, VENUZA focuses on one important backend challenge:

**What happens when multiple users try to book the last available seats at the same time?**

VENUZA solves this using atomic database updates, Prisma transactions, and automatic retry handling to prevent duplicate reservations and overbooking.

### Why VENUZA?

| Challenge | Our solution |
|---|---|
| Multiple users booking the same seats | Atomic seat reservation |
| Booking failures during transactions | Automatic conflict retry |
| Duplicate cancellation requests | Idempotent cancellation |
| Unauthorized admin access | Role-based authorization |
| Invalid API requests | Zod validation |

---

## ✦ Features

### 🎟️ For Event Attendees

- Browse and discover available events.
- Search events by name, venue, category, date, and price.
- Pagination and sorting.
- Book tickets with concurrency-safe seat reservation.
- Cancel bookings safely.
- Download printable e-tickets.
- Export events to calendar using `.ics`.

### ⚡ For Administrators

- Create and publish events.
- Update event details and seat availability.
- Delete events.
- Manage event information.
- Protected administrative routes.
- Role-based access control.

### 🔐 Security & Reliability

- JWT-based authentication.
- bcrypt password hashing.
- Zod request validation.
- Helmet security headers.
- CORS configuration.
- Express rate limiting.
- Transaction-safe booking operations.

---

## ✦ The Engineering Behind VENUZA

### Preventing Double Booking

The biggest challenge in a ticket booking system is handling simultaneous requests.

Imagine there are only **2 seats remaining**.

Two users attempt to book both seats at almost exactly the same time.

A normal application might allow both requests to pass an availability check before either updates the database.

That creates an overbooking problem.

VENUZA handles this at the database level.

```mermaid
sequenceDiagram
    autonumber
    participant A as User A
    participant B as User B
    participant S as Booking Service
    participant DB as MongoDB

    A->>S: Request 2 seats
    B->>S: Request 2 seats

    S->>DB: Atomic conditional update
    DB-->>S: Success (2 seats reserved)

    S->>DB: Atomic conditional update
    DB-->>S: Failed (0 seats available)

    S-->>A: 201 Booking Confirmed
    S-->>B: 409 Not Enough Seats
```

**Technologies used:**

| Technique | Purpose |
|---|---|
| Prisma Transactions | Booking and seat updates succeed or fail together |
| Conditional Atomic Updates | Prevent seat counts from becoming negative |
| P2034 Retry Handling | Retry conflicting database transactions |
| Idempotent Cancellation | Prevent seats from being restored twice |

---

## ✦ Test-Driven Development

VENUZA was developed using the RED → GREEN → REFACTOR approach.

```mermaid
flowchart LR
    A["🔴 RED<br/>Write failing test"] --> B["🟢 GREEN<br/>Make test pass"]
    B --> C["🟣 REFACTOR<br/>Improve code"]
    C --> A
```

### Test Results

| Test Suite | Framework | Tests | Result |
|---|---|---:|---|
| Backend | Vitest + Supertest | 16/16 | ✅ PASS |
| Frontend | Vitest + React Testing Library | 6/6 | ✅ PASS |
| **Total** | | **22/22** | **100%** |

> Test results represent the latest documented run. Run the suites again to verify the current code.

---

## ✦ System Architecture

VENUZA follows a layered architecture to keep business logic, HTTP handling, and database operations separate.

```mermaid
flowchart TB
    A["💻 React Frontend"] --> B["Axios + REST API"]
    B --> C["Express Controllers"]
    C --> D["Business Services"]
    D --> E["Repositories"]
    E --> F["Prisma ORM"]
    F --> G[("MongoDB Atlas")]

    style A fill:#8b7cff,color:#fff
    style B fill:#8b7cff,color:#fff
    style C fill:#b6f542,color:#111
    style D fill:#b6f542,color:#111
    style E fill:#b6f542,color:#111
    style F fill:#b6f542,color:#111
    style G fill:#3ddc97,color:#111
```

| Layer | Responsibility |
|---|---|
| Controllers | HTTP requests, responses, and validation |
| Services | Booking rules, cancellations, and authorization |
| Repositories | Database communication |
| Prisma | Database access and transactions |
| MongoDB | Persistent application data |

---

## ✦ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Backend | Node.js 20, Express 4 |
| Database | MongoDB Atlas |
| ORM | Prisma 5.22 |
| Styling | Tailwind CSS 3 |
| Routing | React Router v6 |
| State & API | Axios, React Hook Form |
| Validation | Zod |
| Authentication | JWT, bcrypt |
| Security | Helmet, CORS, Express Rate Limit |
| Testing | Vitest, Supertest, React Testing Library |
| Logging | Morgan |

---

## ✦ Security

| Security Area | Implementation |
|---|---|
| Password Protection | bcrypt hashing, cost factor 12 |
| Authentication | JWT with one-hour expiry |
| Authorization | Role-based access control |
| Input Validation | Zod |
| HTTP Security | Helmet |
| Cross-Origin Requests | CORS |
| Abuse Prevention | Express rate limiting |

**Known limitation:** The current SPA stores JWT tokens in localStorage. This introduces XSS exposure risks. A production deployment should consider secure httpOnly cookies with appropriate CSRF protection.

---

## ✦ Getting Started

### Prerequisites

- Node.js 20+
- npm
- Git
- MongoDB Atlas account

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd event-booking
```

### 2. Setup the backend

```bash
cd backend
npm install
```

Create a `.env` file:

```env
DATABASE_URL=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
PORT=4000
```

Run the backend:

```bash
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev
```

Backend: `http://localhost:4000`

### 3. Setup the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

### 4. Run Tests

Backend:

```bash
cd backend
npm test
```

Frontend:

```bash
cd frontend
npm test
```

---

## ✦ Project Documentation

| Document | Description |
|---|---|
| [API Documentation](docs/API.md) | API endpoints and request/response details |
| [Architecture Decisions](docs/DECISIONS.md) | Technical decisions and architecture |
| [Requirements Traceability](docs/REQUIREMENTS_TRACEABILITY.md) | Requirements mapped to implementation |
| [Test Report](docs/TEST_REPORT.md) | Automated testing results |

---

## ✦ AI-Assisted Development

Google Antigravity was used as a development assistant throughout the project.

AI helped with implementation, while architecture decisions, feature requirements, testing, and code review were reviewed by hand.

| AI Assistance | My Responsibility |
|---|---|
| Project scaffolding | Architecture decisions |
| Service and repository implementation | Business logic verification |
| Test implementation | Testing real booking scenarios |
| Database migration | Data correctness |
| React components | UI and functionality review |

The project also involved investigating MongoDB transaction conflicts and numeric data issues during manual testing.

---

## ✦ What VENUZA Demonstrates

- Full-stack development using TypeScript.
- REST API design and layered architecture.
- Database transactions and concurrency handling.
- Secure authentication and authorization.
- Test-driven development.
- Real-world problem solving.
- Technical documentation and engineering decisions.

---

<div align="center">

## 🎟️ VENUZA

### Discover. Experience. Remember.

**Built with 💜 and a passion for better software.**

*Making every booking count.*

</div>
