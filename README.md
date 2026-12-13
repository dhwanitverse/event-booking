# VENUZA
### Your next experience starts here.

<p align="center">
  <img src="https://img.shields.io/badge/STATUS-UNDER_DEVELOPMENT-8B5CF6?style=for-the-badge" />
  <img src="https://img.shields.io/badge/FULL_STACK-PROJECT-18181B?style=for-the-badge" />
  <img src="https://img.shields.io/badge/BUILT_WITH-TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
</p>

<p align="center">
  <strong>Discover events. Secure your seats. Make memories.</strong>
  <br />
  A modern event discovery and ticket booking platform engineered for seamless reservations and reliable booking operations.
</p>

<p align="center">
  <a href="#-overview">Overview</a> •
  <a href="#-features">Features</a> •
  <a href="#-technology">Technology</a> •
  <a href="#-installation">Installation</a> •
  <a href="#-testing">Testing</a>
</p>

---

## 01 / THE EXPERIENCE

Venuza brings event discovery and ticket booking into one platform.

Explore upcoming events, find experiences that match your interests, reserve tickets, and manage your bookings through a clean and intuitive interface.

But Venuza is not just about the interface. Its backend is designed around reliable booking operations, database transactions, concurrency handling, and automated testing.

---

## 02 / PRODUCT PREVIEW

> Add your actual project screenshots below.

| Discover Events | Event Details |
|---|---|
| ![Homepage](screenshots/homepage.png) | ![Event Details](screenshots/event-details.png) |
| Explore events and search for experiences. | View event information and available seats. |

| Ticket Booking | Admin Dashboard |
|---|---|
| ![Booking](screenshots/booking.png) | ![Dashboard](screenshots/admin-dashboard.png) |
| Manage reservations and tickets. | Manage events and seat availability. |

---

## 03 / WHAT MAKES VENUZA DIFFERENT

### Discover
Find events through an organized discovery experience.

- Upcoming event listings
- Pagination
- Multi-field search
- Category and venue filters
- Date and price filters
- Sorting options

### Book
A reliable booking workflow built to handle real-world reservation scenarios.

- Atomic seat reservation
- Availability validation
- Booking confirmation
- Cancellation support
- Automatic seat restoration
- Protection against overbooking

### Manage
A dedicated experience for users and administrators.

- Personal booking history
- Printable e-tickets
- Calendar export
- Event management
- Seat management
- Role-based permissions

---

## 04 / ENGINEERING UNDER THE HOOD

Venuza focuses on more than frontend functionality.

| Engineering Area | Implementation |
|---|---|
| Architecture | Layered service and repository architecture |
| Authentication | JWT + bcrypt |
| Authorization | Role-Based Access Control |
| Validation | Zod |
| Database | MongoDB Atlas |
| ORM | Prisma |
| Transactions | Prisma `$transaction` |
| Concurrency | Conditional atomic updates + `P2034` retry |
| Testing | Test-Driven Development |
| API Security | Helmet + CORS + Rate Limiting |

### The Booking Challenge

One of the most important engineering challenges is handling multiple users trying to reserve the same available seats.

Venuza uses transactional booking operations and conditional updates to protect seat availability.

```text
User requests tickets
        |
        v
Validate event and seats
        |
        v
Start database transaction
        |
        v
Check available seats
        |
        v
Atomic seat update
        |
        v
Create booking record
        |
        v
Commit transaction
        |
        v
Booking confirmed
```

Write conflicts are handled with retry logic where applicable.

---

## 05 / TECHNOLOGY

### Frontend

<p>
<img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black" />
<img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript" />
<img src="https://img.shields.io/badge/Vite-5.x-646CFF?style=flat-square&logo=vite" />
<img src="https://img.shields.io/badge/Tailwind_CSS-3.x-06B6D4?style=flat-square&logo=tailwindcss" />
<img src="https://img.shields.io/badge/Axios-API-5A29E4?style=flat-square" />
</p>

### Backend

<p>
<img src="https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=nodedotjs" />
<img src="https://img.shields.io/badge/Express-4.x-000000?style=flat-square&logo=express" />
<img src="https://img.shields.io/badge/Prisma-5.22-2D3748?style=flat-square&logo=prisma" />
<img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb" />
<img src="https://img.shields.io/badge/Zod-Validation-3068B7?style=flat-square" />
</p>

### Testing & Quality

<p>
<img src="https://img.shields.io/badge/Vitest-2.x-6E9F18?style=flat-square&logo=vitest" />
<img src="https://img.shields.io/badge/Supertest-API_Testing-333333?style=flat-square" />
<img src="https://img.shields.io/badge/React_Testing_Library-Frontend-E33332?style=flat-square&logo=testinglibrary" />
</p>

---

## 06 / PROJECT STRUCTURE

```text
event-booking/
│
├── backend/
│   ├── prisma/
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── middleware/
│   │   └── validators/
│   └── tests/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── routes/
│   └── tests/
│
├── docs/
│   ├── API.md
│   ├── DECISIONS.md
│   ├── REQUIREMENTS_TRACEABILITY.md
│   └── TEST_REPORT.md
│
└── README.md
```

*Directory names are illustrative; adjust them to match the actual repository.*

---

## 07 / GETTING STARTED

### Requirements

- Node.js 20+
- npm
- MongoDB Atlas account

### Clone the project

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd event-booking
```

### Backend

```bash
cd backend
npm install
```

Create `.env` from `.env.example` and configure:

```env
DATABASE_URL=your_mongodb_connection_string
JWT_SECRET=your_secure_secret
PORT=4000
```

Run:

```bash
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev
```

Backend: `http://localhost:4000`

### Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

---

## 08 / TESTING & VERIFICATION

Quality is part of the development process.

### Test commands

```bash
# Backend unit tests
cd backend
npx vitest run tests/unit

# Backend complete test suite
npm test

# Frontend tests
cd frontend
npm test
```

### Previously reported test results

| Suite | Files | Passed |
|---|---:|---:|
| Backend | 5 | 16/16 |
| Frontend | 2 | 6/6 |

These are the previously recorded results, not a guarantee of the current repository's test status.

---

## 09 / DOCUMENTATION

Explore the technical documentation:

- [API Reference](docs/API.md)
- [Architecture Decisions](docs/DECISIONS.md)
- [Requirements Traceability](docs/REQUIREMENTS_TRACEABILITY.md)
- [Test Report](docs/TEST_REPORT.md)

---

## 10 / AI-ASSISTED DEVELOPMENT

**Development Assistant:** Google Antigravity

AI-assisted development was used for:

- Project scaffolding and architecture.
- Test scaffolding and TDD iterations.
- Backend services and repositories.
- MongoDB and Prisma integration.
- Concurrency handling.
- React component development and UI styling.

AI accelerated implementation, while testing and verification were used to identify and resolve implementation issues.

---

## 11 / PROJECT VISION

Venuza aims to demonstrate how a modern booking platform can combine:

- A polished user experience.
- Maintainable full-stack architecture.
- Reliable database operations.
- Secure authentication.
- Automated testing.
- Practical software engineering principles.

---

<p align="center">
  <h2>VENUZA</h2>
  <strong>Discover. Experience. Remember.</strong>
  <br /><br />
  Made with purpose. Built with engineering.
</p>
