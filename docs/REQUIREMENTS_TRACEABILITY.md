# Requirements Traceability Matrix

Maps every assessment requirement to its implementing code and verifying tests.

| Requirement | Implementation | Test(s) | Status |
|-------------|----------------|---------|--------|
| `POST /api/auth/register` | `backend/src/modules/auth/` | `backend/tests/integration/auth.test.ts` | Pending |
| `POST /api/auth/login` | `backend/src/modules/auth/` | `backend/tests/integration/auth.test.ts` | Pending |
| `POST /api/events` (Admin) | `backend/src/modules/events/` | `backend/tests/integration/events.test.ts` | Pending |
| `GET /api/events` (Upcoming, paginated) | `backend/src/modules/events/` | `backend/tests/integration/events.test.ts` | Pending |
| `GET /api/events/search` | `backend/src/modules/events/` | `backend/tests/integration/events.test.ts` | Pending |
| `GET /api/events/:id` | `backend/src/modules/events/` | `backend/tests/integration/events.test.ts` | Pending |
| `PUT /api/events/:id` (Admin) | `backend/src/modules/events/` | `backend/tests/integration/events.test.ts` | Pending |
| `DELETE /api/events/:id` (Admin) | `backend/src/modules/events/` | `backend/tests/integration/events.test.ts` | Pending |
| `POST /api/events/:id/book` | `backend/src/modules/bookings/` | `backend/tests/integration/bookings.test.ts` | Pending |
| `POST /api/events/:id/add-seats` (Admin) | `backend/src/modules/events/` | `backend/tests/integration/events.test.ts` | Pending |
| `GET /api/bookings/me` | `backend/src/modules/bookings/` | `backend/tests/integration/bookings.test.ts` | Pending |
| `POST /api/bookings/:id/cancel` | `backend/src/modules/bookings/` | `backend/tests/integration/bookings.test.ts` | Pending |
| `GET /api/health` | `backend/src/app.ts` | `backend/tests/integration/health.test.ts` | Pending |
| Concurrency: no overbooking | `backend/src/modules/bookings/bookings.repository.ts` | `backend/tests/concurrency/booking.concurrency.test.ts` | Pending |
| Concurrency: no double cancel/restore | `backend/src/modules/bookings/bookings.repository.ts` | `backend/tests/concurrency/booking.concurrency.test.ts` | Pending |
| Frontend SPA (Auth, Dashboard, Search, Book, My Bookings, Admin) | `frontend/src/` | `frontend/src/tests/` | Pending |
