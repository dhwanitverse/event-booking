# Test Report

**Run Date**: 2026-12-11  
**Environment**: Windows, Node.js v22.15.0 (PostgreSQL not running locally in this environment; backend unit tests and frontend component tests executed).

## Backend Unit Tests (`npx vitest run tests/unit`)
- `tests/unit/sanity.test.ts`: 1 passed
- `tests/unit/auth.service.test.ts`: 3 passed
- `tests/unit/events.service.test.ts`: 7 passed
- `tests/unit/bookings.service.test.ts`: 3 passed
- **Total**: **4 test files passed, 14 tests passed**

> Note: `tests/concurrency/booking.concurrency.test.ts` requires a running PostgreSQL instance (`docker compose up -d`) and was not executed in this environment because Docker/PostgreSQL are not installed locally.

## Frontend Tests (`npm test`)
- `src/tests/auth.test.tsx`: 3 passed
- `src/tests/booking.test.tsx`: 3 passed
- **Total**: **2 test files passed, 6 tests passed**
- **Typecheck (`tsc -b --noEmit`)**: Passed (0 errors)
- **Production Build (`vite build`)**: Passed
