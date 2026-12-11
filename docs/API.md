# API Documentation

Base URL: `/api`

All responses follow:
- Success: `{ "data": ..., "meta"?: { "page": 1, "limit": 12, "total": 20, "totalPages": 2 } }`
- Error: `{ "error": { "code": "ERROR_CODE", "message": "Human readable message", "details"?: ... } }`

## Health
### `GET /api/health` (Public)
Returns `{ "data": { "status": "ok" } }` after verifying PostgreSQL connectivity.

## Authentication
### `POST /api/auth/register` (Public)
Body: `{ "name": "Alice", "email": "alice@example.com", "password": "Password1" }`
- `201 Created`: `{ "data": { "user": { "id", "name", "email", "role": "USER" }, "token": "..." } }`
- `409 Conflict`: Email already registered
- `422 Unprocessable Entity`: Validation error

### `POST /api/auth/login` (Public)
Body: `{ "email": "alice@example.com", "password": "Password1" }`
- `200 OK`: `{ "data": { "user": { ... }, "token": "..." } }`
- `401 Unauthorized`: `"Invalid email or password"`

## Events (Protected — Bearer JWT required)
### `GET /api/events`
Query: `page` (default 1), `limit` (default 12, max 50). Returns upcoming events ordered by `dateTime` ascending.

### `GET /api/events/search`
Query (all optional, combined with AND): `name`, `venue`, `category` (`CONCERT|CONFERENCE|SPORTS|THEATRE`), `startDate`, `endDate`, `minPrice`, `maxPrice`, `page`, `limit`, `sort` (`dateTime_asc|dateTime_desc|price_asc|price_desc`).

### `GET /api/events/:id`
Returns single event details. `404` if not found.

### `POST /api/events` (Admin only)
Body: `{ "eventCode": "CONC-01", "name": "...", "venue": "...", "category": "CONCERT", "dateTime": "2027-01-01T19:00:00Z", "ticketPrice": 49.99, "seatsAvailable": 100, "description"?: "..." }`
- `201 Created` / `409 Conflict` (duplicate `eventCode`).

### `PUT /api/events/:id` (Admin only)
Partial update of event fields. `409` if changing `eventCode` to one used by another event.

### `DELETE /api/events/:id` (Admin only)
- `204 No Content` / `409 Conflict` if event has bookings.

### `POST /api/events/:id/add-seats` (Admin only)
Body: `{ "seats": 25 }`. Atomically increments `seatsAvailable` and `totalSeats`.

### `POST /api/events/:id/book` (Authenticated user)
Body: `{ "tickets": 2 }`.
- `201 Created`: `{ "data": { "id", "tickets", "unitPrice", "totalPrice", "bookedAt", "status": "CONFIRMED", "event": { ... } } }`
- `409 Conflict`: Insufficient seats or event already started.

## Bookings (Protected — Bearer JWT required)
### `GET /api/bookings/me`
Query: optional `status` (`CONFIRMED|CANCELLED`). Returns user's bookings newest first, with `canCancel` boolean.

### `POST /api/bookings/:id/cancel`
Only the user who created the booking can cancel it before `event.dateTime`.
- `200 OK`: `{ "data": { ..., "status": "CANCELLED", "cancelledAt": "..." } }`
- `403 Forbidden`: Booking belongs to another user
- `409 Conflict`: Already cancelled or event already started
