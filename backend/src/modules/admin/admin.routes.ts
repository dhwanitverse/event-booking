import { Router, RequestHandler } from 'express';
import { AdminController } from './admin.controller';
import { requireAdmin } from '../../middleware/requireAdmin';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  adminAnalyticsQuerySchema,
  adminBookingsQuerySchema,
  adminEventsQuerySchema,
  adminUsersQuerySchema,
  changePasswordSchema,
  idParamSchema,
} from './admin.schemas';

export function createAdminRouter(
  controller: AdminController,
  authenticate: RequestHandler
): Router {
  const router = Router();

  router.use(authenticate, requireAdmin);

  router.get('/dashboard', asyncHandler(controller.dashboard));
  router.get(
    '/analytics',
    validate({ query: adminAnalyticsQuerySchema }),
    asyncHandler(controller.analytics)
  );
  router.get(
    '/events',
    validate({ query: adminEventsQuerySchema }),
    asyncHandler(controller.events)
  );
  router.get(
    '/bookings',
    validate({ query: adminBookingsQuerySchema }),
    asyncHandler(controller.bookings)
  );
  router.get(
    '/bookings/:id',
    validate({ params: idParamSchema }),
    asyncHandler(controller.bookingById)
  );
  router.get(
    '/users',
    validate({ query: adminUsersQuerySchema }),
    asyncHandler(controller.users)
  );
  router.get(
    '/users/:id',
    validate({ params: idParamSchema }),
    asyncHandler(controller.userById)
  );
  router.post(
    '/settings/change-password',
    validate({ body: changePasswordSchema }),
    asyncHandler(controller.changePassword)
  );

  return router;
}
