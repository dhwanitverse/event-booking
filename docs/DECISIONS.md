# Architecture & Design Decisions

This document records explicit decisions made for aspects of the Event Ticket Booking System that were unspecified or open to interpretation.

| # | Area | Decision | Rationale |
|---|------|----------|-----------|
| 1 | Event Category | Fixed enum: `CONCERT`, `CONFERENCE`, `SPORTS`, `THEATRE`. API accepts case-insensitive strings (e.g., `"concert"`). | Matches assessment examples while providing strong type safety and clean filtering. |
| 2 | Money Representation | Stored as `Decimal(10, 2)` in PostgreSQL via Prisma; API returns prices as 2-decimal strings (e.g., `"49.99"`). | Prevents floating-point rounding errors in financial calculations. |
| 3 | Authentication | JWT with 1h expiry, no refresh token. Payload contains `sub` and `role`. Middleware reloads user from DB. | Keeps auth stateless and simple while ensuring revoked/deleted users cannot act. |
| 4 | Protected Routes | All `/api/events*` and `/api/bookings*` endpoints require authentication. Only `/api/auth/register`, `/api/auth/login`, and `/api/health` are public. | Matches assessment specification; frontend prompts login before browsing events. |
| 5 | Frontend Token Storage | Stored in `localStorage` + `AuthContext`. | Simple SPA persistence; XSS tradeoff documented in `README.md`. |
| 6 | Event Creation Date | `dateTime` must be in the future when creating an event. | Prevents creating already-expired events. |
| 7 | Event Search | Searches upcoming events (`dateTime > now`) by default. | Aligns with dashboard showing upcoming events. |
| 8 | Event Deletion | Blocked with `409 Conflict` (`"Event has bookings and cannot be deleted"`) if any bookings exist. | Preserves booking history and financial audit trail. |
| 9 | Event Details Endpoint | `GET /api/events/:id` (protected) provided for frontend detail view. | Supports dedicated event detail/booking modal without loading full list. |
| 10 | Booking Cancellation | Only the user who created the booking can cancel it (no admin override). Others receive `403 Forbidden` (`"You can only cancel your own bookings"`). | Enforces strict ownership rule from assessment. |
| 11 | Admin Booking | Admins can also book tickets for events. | Admins are authenticated users and may attend events. |
