import { Router, RequestHandler } from 'express';
import { BookingsController } from './bookings.controller';
import { asyncHandler } from '../../utils/asyncHandler';
import { validate } from '../../middleware/validate';
import { requireAdmin } from '../../middleware/requireAdmin';
import { bookingIdParamSchema, myBookingsQuerySchema } from './bookings.schemas';

export function createBookingsRouter(
  controller: BookingsController,
  authenticate: RequestHandler
): Router {
  const router = Router();

  router.use(authenticate);

  router.get('/me', validate({ query: myBookingsQuerySchema }), asyncHandler(controller.myBookings));
  router.post('/verify', requireAdmin, asyncHandler(controller.verify));
  router.post(
    '/:id/cancel',
    validate({ params: bookingIdParamSchema }),
    asyncHandler(controller.cancel)
  );

  return router;
}
