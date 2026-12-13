 <div align="center">

# 🎟️ V E N U Z A

### DISCOVER. EXPERIENCE. REMEMBER.

**A better way to discover events. A smarter way to book tickets.**

VENUZA is a full-stack event ticket booking platform built with React, TypeScript, Node.js and MongoDB Atlas. It combines a modern event discovery experience with concurrency-safe ticket reservations and a powerful SaaS administration portal.

<br/>

[🚀 Live Demo](YOUR_LIVE_DEMO_URL) · [📘 API Docs](docs/API.md) · [🏗️ Architecture](docs/DECISIONS.md) · [🧪 Test Report](docs/TEST_REPORT.md)

<br/>

![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)

![Express](https://img.shields.io/badge/Express-4-000000?style=for-the-badge&logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-5.22-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-29_Tests-B6F542?style=for-the-badge&logo=vitest&logoColor=black)

<br/>

**22+** Core Technologies & Integrations · **29** Documented Passing Tests · **2** Dedicated Portals

</div>

---

# 01. INTRODUCING VENUZA

VENUZA is designed to make event discovery, ticket booking, and event management simple and reliable.

But ticket booking has a problem that ordinary CRUD applications often ignore:

**What happens when two users try to purchase the last available seats at the same time?**

VENUZA addresses this using atomic database updates, Prisma transactions, and automatic retry handling.

### The VENUZA Difference

| Challenge | VENUZA Solution |
|---|---|
| Double booking | Atomic seat reservation |
| Database write conflicts | P2034 retry handling |
| Duplicate cancellations | Idempotent cancellation |
| Unauthorized administration | Server-side RBAC |
| Invalid requests | Zod validation |
| Platform management | Dedicated Admin Control Center |

---

# 02. PLATFORM EXPERIENCE

VENUZA is organized into two dedicated experiences.

## 🎟️ Customer Portal

Everything users need to discover and book events.

- Discover events through a modern event listing experience.
- Search by event name, venue, category, date, and price.
- Pagination and sorting.
- Book tickets with concurrency-safe seat reservation.
- Cancel bookings safely.
- Download printable e-tickets.
- Export events to calendars using `.ics`.

## ⚡ Admin Control Center

A dedicated SaaS administration portal for managing the complete event booking ecosystem.

The Admin Control Center is organized around seven operational modules.

### 01 — Overview Dashboard

`/admin`

A central workspace providing an overview of platform performance.

- Total events.
- Total bookings.
- Registered users.
- Total revenue.
- Booking activity charts.
- Event category distribution.
- Upcoming events.
- Recent platform activity.

### 02 — Event Management

`/admin/events`

Manage events from a centralized workspace.

- Search events.
- Filter by category and status.
- Sort and paginate event listings.
- Create and edit events.
- Manage seat availability.
- Add seats atomically.
- Delete events while respecting booking restrictions.

### 03 — Event Creation & Editing

`/admin/events/create`

`/admin/events/:id/edit`

Manage event information through validated forms.

- Create new events.
- Edit event information.
- Validate submitted information using Zod.
- Manage event seat capacity.
- Maintain atomic seat updates.

### 04 — Booking Management

`/admin/bookings`

A centralized booking management workspace.

- Search by booking ID or customer.
- Filter bookings by status.
- Sort and paginate records.
- Inspect booking details.
- Review booking information.

### 05 — User Management

`/admin/users`

Manage registered platform accounts.

- Search registered users.
- Filter users by role.
- Paginate user records.
- View privacy-safe account information.

### 06 — Analytics & Insights

`/admin/analytics`

Understand business performance through analytics.

- Revenue trends.
- Booking performance.
- Category-wise performance.
- Popular event analysis.
- Cancellation trends.
- Date-range filters: `7d`, `30d`, `90d`, and `All`.

### 07 — Admin Settings

`/admin/settings`

Manage administrator account preferences.

- View admin profile information.
- Update account details where supported.
- Change password securely.

---

# 03. THE ENGINEERING CHALLENGE

## Preventing Double Booking

Imagine an event has only two seats remaining.

Two customers try to book both seats simultaneously.

A basic application might check availability first and update the database later. This creates a race condition.

VENUZA uses conditional atomic database updates to prevent this problem.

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
    DB-->>S: Success - 2 seats reserved

    S->>DB: Atomic conditional update
    DB-->>S: Failed - 0 seats available

    S-->>A: 201 Booking Confirmed
    S-->>B: 409 Not Enough Seats
```

### Reliability Techniques

| Technique | Purpose |
|---|---|
| Prisma `$transaction` | Booking and seat changes succeed or fail together |
| Conditional Atomic Update | Prevents seat counts from going below zero |
| P2034 Retry Handling | Retries conflicting database transactions |
| Idempotent Cancellation | Prevents restoring seats multiple times |

---

# 04. SYSTEM ARCHITECTURE

VENUZA follows a layered backend architecture to separate HTTP handling, business rules, and database operations.

```mermaid
flowchart TB
    subgraph CLIENT["FRONTEND - REACT 18"]
        UI["Pages & Components"]
        ROUTER["React Router"]
        AXIOS["Axios API Client"]
        UI --> ROUTER
        UI --> AXIOS
    end

    subgraph SERVER["BACKEND - NODE.JS + EXPRESS"]
        CTRL["Controllers"]
        SERVICE["Business Services"]
        REPO["Repositories"]
        ORM["Prisma ORM"]

        CTRL --> SERVICE
        SERVICE --> REPO
        REPO --> ORM
    end

    AXIOS -->|"REST API + JWT"| CTRL
    ORM --> DB[("MongoDB Atlas")]

    style CLIENT fill:#201936,stroke:#8b7cff,color:#ffffff
    style SERVER fill:#152719,stroke:#b6f542,color:#ffffff
    style DB fill:#103e30,stroke:#3ddc97,color:#ffffff
```

### Architecture Responsibilities

| Layer | Responsibility |
|---|---|
| Controllers | HTTP requests, responses, and validation |
| Services | Booking, cancellation, analytics, and authorization |
| Repositories | Database communication |
| Prisma | Database access and transactions |
| MongoDB Atlas | Persistent application data |

---

# 05. TEST-DRIVEN DEVELOPMENT

VENUZA follows the RED → GREEN → REFACTOR development cycle.

```mermaid
flowchart LR
    R["🔴 RED<br/>Write failing tests"]
    G["🟢 GREEN<br/>Implement solution"]
    F["🟣 REFACTOR<br/>Improve code"]

    R --> G
    G --> F
    F --> R
```

### Automated Test Results

| Test Suite | Testing Tools | Results |
|---|---|---|
| Backend | Vitest + Supertest | 23/23 PASS |
| Frontend | Vitest + React Testing Library | 6/6 PASS |
| **Total** | **Automated Tests** | **29/29 PASS** |

<sub>These are the latest documented results. Re-run the suites to verify the current code.</sub>

---

# 06. SECURITY & ACCESS CONTROL

Security is an important part of both the customer and administrator experiences.

| Security Area | Implementation |
|---|---|
| Password Protection | bcrypt hashing, cost factor 12 |
| Authentication | JWT with one-hour expiry |
| Authorization | USER / ADMIN role-based access |
| Admin Protection | Server-side `requireAdmin` |
| Input Validation | Zod |
| HTTP Security | Helmet |
| Cross-Origin Requests | CORS |
| Abuse Prevention | Express rate limiting |

**Known limitation:** The current SPA stores JWT tokens in `localStorage`, which creates XSS exposure risks. A production deployment should consider secure `httpOnly` cookies with appropriate CSRF protection.

---

# 07. TECHNOLOGY STACK

| Category | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Backend | Node.js 20, Express 4 |
| Database | MongoDB Atlas |
| ORM | Prisma 5.22 |
| Styling | Tailwind CSS 3 |
| Routing | React Router v6 |
| API Client | Axios |
| Forms | React Hook Form |
| Validation | Zod |
| Authentication | JWT, bcrypt |
| Security | Helmet, CORS, Express Rate Limit |
| Testing | Vitest, Supertest, React Testing Library |
| Logging | Morgan |

---

# 08. PROJECT STRUCTURE

```text
event-booking/
│
├── backend/
│   ├── prisma/
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── validators/
│   ├── tests/
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── admin/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── routes/
│   └── package.json
│
├── docs/
│   ├── API.md
│   ├── DECISIONS.md
│   ├── REQUIREMENTS_TRACEABILITY.md
│   └── TEST_REPORT.md
│
└── README.md
```

<sub>Illustrative project structure; actual folders may differ from this overview.</sub>

---

# 09. GETTING STARTED

### Prerequisites

- Node.js 20+
- npm
- Git
- MongoDB Atlas account

### Step 1 — Clone the repository

```bash
git clone https://github.com/dhwanitverse/event-booking.git
cd event-booking
```

### Step 2 — Configure the backend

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

Generate Prisma Client and initialize the database:

```bash
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev
```

Backend:

`http://localhost:4000`

### Step 3 — Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend:

`http://localhost:5173`

### Step 4 — Run the tests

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

**Security note:** The seeded development admin account uses `admin@example.com` with the default password `ChangeMe123`. Change the password immediately and never use these credentials in a public deployment.

---

# 10. DOCUMENTATION

| Resource | Description |
|---|---|
| [API Documentation](docs/API.md) | Endpoints, requests, and responses |
| [Architecture Decisions](docs/DECISIONS.md) | Technical architecture and decisions |
| [Requirements Traceability](docs/REQUIREMENTS_TRACEABILITY.md) | Requirements mapped to implementation |
| [Test Report](docs/TEST_REPORT.md) | Automated test results |

---

# 11. AI-ASSISTED DEVELOPMENT

Google Antigravity was used as a development assistant throughout the project.

AI assisted with implementation, while project requirements, architectural decisions, testing, and code review were reviewed by hand.

| AI Assistance | My Responsibility |
|---|---|
| Project scaffolding | Architecture decisions |
| Service and repository implementation | Business logic verification |
| Admin Dashboard implementation | Security and functionality review |
| Test implementation | Test scenario verification |
| Database migration | Data correctness |
| React components | UI and responsive design review |

The project also involved investigating MongoDB transaction conflicts and numeric data issues during manual testing.

---

# 12. WHAT VENUZA DEMONSTRATES

- Full-stack development using TypeScript.
- REST API development and layered architecture.
- MongoDB transactions and concurrency-safe operations.
- Authentication and role-based authorization.
- SaaS-style administrative dashboard development.
- Business analytics and data visualization.
- Test-driven development.
- Technical documentation and engineering decisions.

---

<div align="center">

# 🎟️ V E N U Z A

### DISCOVER. EXPERIENCE. REMEMBER.

**More than a booking platform. An experience management system.**

Built with 💜 and a focus on software craftsmanship.

[⬆ Back to Top](#-v-e-n-u-z-a)

</div>
