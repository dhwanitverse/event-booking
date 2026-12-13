import { Router, RequestHandler } from 'express';
import { EventsController } from './events.controller';
import { asyncHandler } from '../../utils/asyncHandler';
import { validate } from '../../middleware/validate';
import { requireAdmin } from '../../middleware/requireAdmin';
import {
  addSeatsSchema,
  createEventSchema,
  eventIdParamSchema,
  listEventsQuerySchema,
  searchEventsQuerySchema,
  updateEventSchema,
} from './events.schemas';

export function createEventsRouter(
  controller: EventsController,
  authenticate: RequestHandler,
  bookHandler: RequestHandler
): Router {
  const router = Router();

  // Public event discovery routes
  // Register /search BEFORE /:id so "search" is not treated as an event id
  router.get('/search', validate({ query: searchEventsQuerySchema }), asyncHandler(controller.search));
  router.get('/', validate({ query: listEventsQuerySchema }), asyncHandler(controller.list));
  router.get('/:id', validate({ params: eventIdParamSchema }), asyncHandler(controller.getById));

  // Protected routes below require authentication
  router.use(authenticate);

  router.post(
    '/',
    requireAdmin,
    validate({ body: createEventSchema }),
    asyncHandler(controller.create)
  );
  router.put(
    '/:id',
    requireAdmin,
    validate({ params: eventIdParamSchema, body: updateEventSchema }),
    asyncHandler(controller.update)
  );
  router.delete(
    '/:id',
    requireAdmin,
    validate({ params: eventIdParamSchema }),
    asyncHandler(controller.remove)
  );
  router.post(
    '/:id/add-seats',
    requireAdmin,
    validate({ params: eventIdParamSchema, body: addSeatsSchema }),
    asyncHandler(controller.addSeats)
  );

  router.post('/:id/book', bookHandler);

  return router;
}
