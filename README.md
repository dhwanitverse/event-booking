# 🎟️ VENUZA
### Discover. Experience. Remember.

<p align="center">
  <strong>A Full-Stack Event Ticket Booking Platform</strong>
  <br />
  Discover events, book tickets, manage reservations, and enjoy a seamless event-booking experience.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Express-4.x-black?style=flat-square&logo=express" />
  <img src="https://img.shields.io/badge/Prisma-5.22-2D3748?style=flat-square&logo=prisma" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.x-06B6D4?style=flat-square&logo=tailwindcss" />
  <img src="https://img.shields.io/badge/Vitest-2.x-6E9F18?style=flat-square&logo=vitest" />
</p>

---

## 📌 About Venuza

Venuza is a full-stack event ticket booking platform designed to make discovering and booking events simple.

The platform provides event discovery, advanced search, secure authentication, ticket reservations, booking management, and administrative controls.

Beyond the user interface, Venuza focuses on backend reliability through **Test-Driven Development (TDD), atomic MongoDB transactions, and concurrency-safe booking operations.**

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 Authentication | User registration, login, JWT authentication, bcrypt password hashing and role-based access control. |
| 🔎 Event Discovery | Browse upcoming events with pagination, search, filters and sorting. |
| 🎯 Advanced Search | Search by event name, venue, category, date range and price range. |
| ⚡ Atomic Booking | Transaction-based booking operations designed to prevent overbooking. |
| 🔄 Booking Cancellation | Safe cancellation with atomic seat restoration and concurrency handling. |
| 🎫 E-Tickets | View booking history, printable tickets and booking confirmation details. |
| 📅 Calendar Export | Export event details to your calendar using `.ics` files. |
| 🛠️ Admin Dashboard | Create, update and delete events, and manage available seats. |

---

## 🧠 Engineering Highlights

Venuza is not just a CRUD-based booking application. It includes backend engineering practices designed to handle real booking scenarios.

### 1. Atomic Booking System
- Uses Prisma `$transaction` for booking operations.
- Uses conditional atomic database updates.
- Prevents booking more seats than are available.
- Handles concurrent write conflicts using `P2034` retry logic.
- Prevents double seat restoration during cancellation.

### 2. Test-Driven Development
- Follows the RED → GREEN development cycle.
- Writes failing tests before implementing functionality.
- Uses Vitest for unit and integration testing.
- Uses Supertest for backend API testing.
- Uses React Testing Library for frontend components.

### 3. Security
- Password hashing using bcrypt with cost factor 12.
- JWT-based authentication with a 1-hour expiry.
- Role-based authorization for users and administrators.
- Zod request validation.
- Helmet security headers.
- Express rate limiting.

---

## 🛠️ Technology Stack

### Backend

| Technology | Purpose |
|---|---|
| Node.js 20 | JavaScript runtime |
| Express 4 | REST API framework |
| TypeScript | Type-safe development |
| Prisma ORM 5.22 | Database access |
| MongoDB Atlas | Database |
| Zod | Request validation |
| Helmet | HTTP security headers |
| CORS | Cross-origin configuration |
| Express Rate Limit | API rate limiting |
| Morgan | HTTP request logging |
| Vitest | Backend testing |
| Supertest | API testing |

### Frontend

| Technology | Purpose |
|---|---|
| React 18 | User interface |
| TypeScript | Type safety |
| Vite | Development and build tool |
| Tailwind CSS | UI styling |
| React Router v6 | Client-side routing |
| Axios | API communication |
| React Hook Form | Form management |
| Zod | Form validation |
| Vitest | Frontend testing |
| React Testing Library | Component testing |

---

## 🏗️ Application Architecture

```text
                 VENUZA
                   |
          +--------+--------+
          |                 |
       FRONTEND           BACKEND
          |                 |
     React + Vite       Node.js + Express
          |                 |
     React Router      Controllers
          |                 |
     Axios API         Services
          |                 |
          |              Repositories
          |                 |
          |              Prisma ORM
          |                 |
          +-----------------+
                    |
               MongoDB Atlas
```

The backend follows a layered architecture to separate API handling, business logic and database operations.

---

## 🚀 Getting Started

Follow these instructions to run Venuza locally.

### Prerequisites

Make sure you have:

- Node.js 20 or later
- npm
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd event-booking
```

Replace the repository URL with your actual GitHub repository URL.

### 2. Backend Setup

```bash
cd backend
```

Create your environment file:

```bash
cp .env.example .env
```

Configure your environment variables:

```env
DATABASE_URL=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
PORT=4000
```

Install dependencies and start the backend:

```bash
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev
```

Backend URL:

`http://localhost:4000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Create your environment file:

```bash
cp .env.example .env
```

Install dependencies:

```bash
npm install
npm run dev
```

Frontend URL:

`http://localhost:5173`

---

## 🧪 Testing

Venuza uses automated tests to verify application functionality and booking reliability.

### Run Backend Tests

Unit tests:

```bash
cd backend
npx vitest run tests/unit
```

Complete backend test suite:

```bash
cd backend
npm test
```

### Run Frontend Tests

```bash
cd frontend
npm test
```

### Latest Verified Test Results

| Test Suite | Test Files | Tests Passed | Status |
|---|:---:|:---:|:---:|
| Backend | 5 | 16/16 | ✅ Passed |
| Frontend | 2 | 6/6 | ✅ Passed |

<sub>Results shown above reflect the latest test run documented for this project. Re-run the suites to verify the current codebase.</sub>

---

## 📚 Project Documentation

Detailed technical documentation is available in the `docs` directory.

| Document | Description |
|---|---|
| [API Documentation](docs/API.md) | API endpoints, requests and responses |
| [Architecture & Design Decisions](docs/DECISIONS.md) | Architecture and engineering decisions |
| [Requirements Traceability](docs/REQUIREMENTS_TRACEABILITY.md) | Requirements and implementation mapping |
| [Test Report](docs/TEST_REPORT.md) | Test coverage and results |

---

## 🔒 Security Considerations

- Passwords are hashed using bcrypt with cost factor 12.
- `passwordHash` is never returned in API responses.
- JWT authentication uses a 1-hour expiry.
- Protected event and booking APIs require valid Bearer tokens.
- Zod validates incoming request data.
- Helmet provides additional HTTP security headers.
- Express Rate Limit helps protect APIs against excessive requests.

**Current implementation note:** JWTs are stored in browser `localStorage` for this SPA implementation. This has XSS-related security trade-offs and should be reviewed before production deployment.

---

## 🤖 AI-Assisted Development

**AI Tool:** Google Antigravity

AI was used as a development assistant during the implementation of Venuza.

### How AI Was Used

- Scaffolding the monorepo structure and SOLID service/repository layers.
- Writing failing unit and concurrency tests first (RED phase).
- Implementing services, repositories and controllers (GREEN phase).
- Migrating Prisma from PostgreSQL to MongoDB Atlas.
- Implementing `P2034` write-conflict retry handling.
- Developing React and Tailwind CSS frontend components.
- Supporting UI improvements and development iterations.

### Development Reflection

AI accelerated repetitive development tasks, boilerplate generation and test scaffolding. Manual verification and test execution helped identify edge cases, including MongoDB write conflicts during concurrent bookings and numeric `Float` seeding issues.

AI-assisted commits include the following co-author attribution:

```text
Co-authored-by: Google Antigravity <AI@users.noreply.github.com>
```

---

## 🎯 Project Goals

Venuza demonstrates practical implementation of:

- Full-stack web development.
- REST API design.
- Database modelling and transactions.
- Authentication and authorization.
- Test-Driven Development.
- Concurrency-safe booking logic.
- Component-based frontend development.
- Secure application development.

---

<p align="center">
  <strong>🎟️ VENUZA</strong>
  <br />
  Discover. Experience. Remember.
  <br /><br />
  Built with ❤️ and a focus on software craftsmanship.
</p>
