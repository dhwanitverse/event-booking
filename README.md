<div align="center">

```text
 ╔═══════════════════════════════════════════════════════════════╗
 ║  ✦  V E N U Z A   P R E S E N T S  ✦        ┆   VNZ-2027-01   ║
 ║                                             ┆                 ║
 ║   🎟️  D I S C O V E R .                      ┆  ▌▐▌▌▐▐▌▐▌▌▐▌   ║
 ║   ✨  E X P E R I E N C E .                  ┆  ▌▐▌▌▐▐▌▐▌▌▐▌   ║
 ║   💜  R E M E M B E R .                      ┆                 ║
 ║                                             ┆  🟩🟩🟩🟩🟩🟩⬛⬛  ║
 ╚═══════════════════════════════════════════════════════════════╝
```

# 🎟️ V E N U Z A

### 💚 Event booking that cannot sell the same seat twice 💜

<sub>A full-stack ticketing platform built test-first, with atomic MongoDB transactions and concurrency-safe booking.</sub>

<br />

🚀 [**Live Demo**](YOUR_LIVE_URL) &nbsp;│&nbsp; 📘 [**API Docs**](docs/API.md) &nbsp;│&nbsp; 🧭 [**Decisions**](docs/DECISIONS.md) &nbsp;│&nbsp; 🧪 [**Test Report**](docs/TEST_REPORT.md)

<br />

🟩 `Node.js 20` &nbsp; 🟦 `TypeScript 5` &nbsp; 🟦 `React 18` &nbsp; 🟩 `MongoDB Atlas` &nbsp; 🟦 `Tailwind CSS 3`

⬛ `Express 4` &nbsp; ⬛ `Prisma 5.22` &nbsp; 🟩 `Vitest 2` &nbsp; 🟪 `JWT + bcrypt` &nbsp; 🟥 `Test-first` &nbsp; 🟩 `22 tests passing`

</div>

<br />

## 🟢 At a glance

| | |
|:--|:--|
| 🔴 **The problem** | When many people book the last seats at once, naive apps oversell. |
| 🟣 **The approach** | Conditional atomic updates inside Prisma transactions, with automatic retry on MongoDB write conflicts. |
| 🟡 **The proof** | Concurrency tests written first (RED), then the implementation (GREEN). |
| 🟢 **The result** | 22 automated tests passing across backend and frontend. |

<br />

## 🎯 Features

<table>
<tr>
<td width="50%" valign="top">

### 💚 For attendees
- 🔎 **Discover** events with pagination and sorting
- 🎯 **Search** by name, venue, category, date and price
- ⚡ **Book** with atomic seat reservation
- 🔄 **Cancel** safely, seats restored exactly once
- 🎫 **Download** printable e-tickets
- 📅 **Export** to your calendar as `.ics`

</td>
<td width="50%" valign="top">

### 💜 For organizers
- ➕ **Create** events
- ✏️ **Update** details and available seats
- 🗑️ **Delete** events
- 🛡️ **Role-based access** keeps admin tools private
- 🔐 **Secure sessions** with JWT and bcrypt

</td>
</tr>
</table>

<br />

## ⚡ How it prevents overbooking

> [!IMPORTANT]
> The hard part of ticketing is not showing events. It is making sure two people can never take the same last seat.

```mermaid
sequenceDiagram
    autonumber
    participant A as 💚 User A
    participant B as 💗 User B
    participant S as 💜 Booking service
    participant DB as 🟦 MongoDB

    A->>S: Book 2 seats (2 left)
    B->>S: Book 2 seats (2 left)
    S->>DB: Transaction: decrement WHERE seats ≥ 2
    DB-->>S: ✅ Success for A
    S->>DB: Transaction: decrement WHERE seats ≥ 2
    DB-->>S: ❌ No match (0 left)
    S-->>A: 201 Booking confirmed
    S-->>B: 409 Not enough seats
```

| 🧩 Technique | 💡 Why it matters |
|:--|:--|
| **Prisma `$transaction`** | Seat change and booking record succeed or fail together. |
| **Conditional atomic update** | The database refuses to go below zero, so there is no check-then-write gap. |
| **`P2034` retry logic** | Write conflicts under heavy load are retried instead of failing at random. |
| **Idempotent cancellation** | Cancelling twice cannot restore seats twice. |

<br />

## 🧪 Built test-first

```mermaid
flowchart LR
    R["🔴 RED<br/>write a failing test"] --> G["🟢 GREEN<br/>smallest code that passes"]
    G --> F["🟣 REFACTOR<br/>clean up safely"]
    F --> R

    classDef red fill:#ff5d8f,stroke:#ff5d8f,color:#1a0a0e,font-weight:bold
    classDef green fill:#b6f542,stroke:#b6f542,color:#0b1204,font-weight:bold
    classDef purple fill:#8b7cff,stroke:#8b7cff,color:#120e2a,font-weight:bold
    class R red
    class G green
    class F purple
```

| Suite | Tooling | Files | Tests | Status |
|:--|:--|:--:|:--:|:--:|
| 🟦 Backend | Vitest + Supertest | 5 | 16 / 16 | ✅ |
| 🟪 Frontend | Vitest + React Testing Library | 2 | 6 / 6 | ✅ |

```text
Backend   🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩  100%
Frontend  🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩  100%
```

<sub>Results reflect the latest documented run. Re-run the suites to verify the current code.</sub>

<br />

## 🏗️ Architecture

```mermaid
flowchart LR
    subgraph Client["💜 Frontend · React 18 + Vite"]
        UI["Pages and components"] --> RR["React Router"]
        UI --> AX["Axios client"]
    end

    subgraph Server["💚 Backend · Node 20 + Express"]
        CT["Controllers<br/>HTTP + Zod"] --> SV["Services<br/>business rules"]
        SV --> RP["Repositories<br/>data access"]
        RP --> PR["Prisma ORM"]
    end

    AX -- "REST + JWT" --> CT
    PR --> DB[("🟩 MongoDB Atlas")]

    classDef client fill:#8b7cff,stroke:#6a5be0,color:#120e2a
    classDef server fill:#b6f542,stroke:#8fc72d,color:#0b1204
    classDef db fill:#3ddc97,stroke:#25b878,color:#05150e
    class UI,RR,AX client
    class CT,SV,RP,PR server
    class DB db
```

| Layer | Job |
|:--|:--|
| 🟢 **Controllers** | HTTP in and out, request validation with Zod |
| 🟣 **Services** | Business rules: booking, cancellation, authorization |
| 🔵 **Repositories** | The only place that talks to the database |

<br />

## 🔒 Security

| 🛡️ Area | ✅ Implementation |
|:--|:--|
| 🔑 Passwords | bcrypt, cost factor 12. `passwordHash` is never returned by the API. |
| 🎫 Sessions | JWT with 1-hour expiry, sent as a Bearer token |
| 👮 Authorization | Role-based access for users and administrators |
| 🧼 Input | Zod validation on every incoming request |
| 🧱 Transport | Helmet security headers and CORS configuration |
| 🚦 Abuse | Express rate limiting |

> [!WARNING]
> **Known trade-off:** the JWT is stored in `localStorage` in this SPA. It is simple, but exposed to XSS. For production, move it to an `httpOnly` cookie with CSRF protection.

<br />

## 🛠️ Tech stack

| | 🟩 Backend | 🟪 Frontend |
|:--|:--|:--|
| **Language** | TypeScript | TypeScript |
| **Framework** | Node.js 20, Express 4 | React 18, Vite |
| **Data / state** | Prisma 5.22, MongoDB Atlas | Axios, React Hook Form |
| **Validation** | Zod | Zod |
| **Styling / routing** | n/a | Tailwind CSS, React Router v6 |
| **Security** | Helmet, CORS, rate limit | n/a |
| **Testing** | Vitest, Supertest | Vitest, React Testing Library |
| **Logging** | Morgan | n/a |

<br />

## 🚀 Quick start

> [!NOTE]
> You need Node.js 20+, npm, Git and a MongoDB Atlas connection string.

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd event-booking
```

<details open>
<summary><b>💚 Backend</b> &nbsp;→&nbsp; http://localhost:4000</summary>

```bash
cd backend
cp .env.example .env        # fill in the values below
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
<summary><b>💜 Frontend</b> &nbsp;→&nbsp; http://localhost:5173</summary>

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

</details>

<details>
<summary><b>🧪 Run the tests</b></summary>

```bash
# Backend unit tests
cd backend && npx vitest run tests/unit

# Full backend suite
cd backend && npm test

# Frontend
cd frontend && npm test
```

</details>

<!-- Add demo accounts so reviewers never get stuck:
| Role | Email | Password |
|:--|:--|:--|
| 💚 User  | user@example.com  | ********** |
| 💜 Admin | admin@example.com | ********** |
-->

<br />

## 📚 Documentation

| 📄 Document | What's inside |
|:--|:--|
| [📘 API documentation](docs/API.md) | Endpoints, requests and responses |
| [🧭 Architecture & decisions](docs/DECISIONS.md) | Why things are built this way |
| [🔗 Requirements traceability](docs/REQUIREMENTS_TRACEABILITY.md) | Each requirement mapped to its implementation |
| [🧪 Test report](docs/TEST_REPORT.md) | Coverage and results |

<br />

## 🤖 AI-assisted development

Built with **Google Antigravity** as a development assistant. Every change was reviewed and tested by hand.

| ⚡ AI helped with | 🧠 I verified and owned |
|:--|:--|
| Monorepo scaffolding and service/repository layers | Architecture and layering decisions |
| Writing failing tests first (RED) | That tests describe real booking scenarios |
| Implementing services and controllers (GREEN) | Behavior under parallel requests |
| Moving Prisma from PostgreSQL to MongoDB Atlas | Schema and data correctness afterwards |
| React and Tailwind components | UI, accessibility and responsiveness |

> [!TIP]
> **What manual testing caught:** MongoDB write conflicts during concurrent bookings (which led to the `P2034` retry logic) and numeric `Float` issues in the seed data.

AI-assisted commits carry this attribution:

```text
Co-authored-by: Google Antigravity <AI@users.noreply.github.com>
```

<br />

## 🎯 What this project demonstrates

- 🟢 Full-stack TypeScript, from database to UI
- 🟣 REST API design with a layered architecture
- 🟡 Transactions and concurrency-safe business logic
- 🔴 Authentication, authorization and input validation
- 🔵 Test-driven development with unit and integration tests
- 🟠 Honest documentation of trade-offs and limits

<br />

<div align="center">

```text
 ╔═════════════════════════════════════════╗
 ║   🎟️  V E N U Z A                       ║
 ║   Discover. Experience. Remember.       ║
 ╚═════════════════════════════════════════╝
```

Built with 💚 and a focus on software craftsmanship.

</div>
