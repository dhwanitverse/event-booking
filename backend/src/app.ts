import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { PrismaClient } from '@prisma/client';

import { AuthRepository } from './modules/auth/auth.repository';
import { AuthService } from './modules/auth/auth.service';
import { AuthController } from './modules/auth/auth.controller';
import { createAuthRouter } from './modules/auth/auth.routes';

import { EventsRepository } from './modules/events/events.repository';
import { EventsService } from './modules/events/events.service';
import { EventsController } from './modules/events/events.controller';
import { createEventsRouter } from './modules/events/events.routes';

import { BookingsRepository } from './modules/bookings/bookings.repository';
import { BookingsService } from './modules/bookings/bookings.service';
import { BookingsController } from './modules/bookings/bookings.controller';
import { createBookingsRouter } from './modules/bookings/bookings.routes';
import { AdminRepository } from './modules/admin/admin.repository';
import { AdminService } from './modules/admin/admin.service';
import { AdminController } from './modules/admin/admin.controller';
import { createAdminRouter } from './modules/admin/admin.routes';
import { bookTicketsBodySchema } from './modules/bookings/bookings.schemas';
import { eventIdParamSchema } from './modules/events/events.schemas';

import { createAuthenticate } from './middleware/authenticate';
import { validate } from './middleware/validate';
import { errorHandler } from './middleware/errorHandler';
import { notFound } from './middleware/notFound';
import { asyncHandler } from './utils/asyncHandler';

export interface AppConfig {
  prisma: PrismaClient;
  jwtSecret: string;
  jwtExpiresIn: string;
  bcryptCost: number;
  frontendUrl: string;
  nodeEnv: string;
}

export function createApp(config: AppConfig) {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: config.frontendUrl,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '10kb' }));

  if (config.nodeEnv !== 'test') {
    app.use(morgan('combined'));
  }

  const authRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: config.nodeEnv === 'production' ? 20 : 1000,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many authentication attempts, please try again later',
      },
    },
  });

  app.get('/api/health', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      await config.prisma.$runCommandRaw({ ping: 1 });
      res.status(200).json({ data: { status: 'ok' } });
    } catch (err) {
      next(err);
    }
  });

  const authenticate = createAuthenticate(config.prisma, config.jwtSecret);

  const authRepo = new AuthRepository(config.prisma);
  const authService = new AuthService(authRepo, {
    jwtSecret: config.jwtSecret,
    jwtExpiresIn: config.jwtExpiresIn,
    bcryptCost: config.bcryptCost,
  });
  const authController = new AuthController(authService);
  app.use('/api/auth', authRateLimiter, createAuthRouter(authController));

  const bookingsRepo = new BookingsRepository(config.prisma);
  const bookingsService = new BookingsService(bookingsRepo);
  const bookingsController = new BookingsController(bookingsService);

  const eventsRepo = new EventsRepository(config.prisma);
  const eventsService = new EventsService(eventsRepo);
  const eventsController = new EventsController(eventsService);

  const bookHandler = [
    validate({ params: eventIdParamSchema, body: bookTicketsBodySchema }),
    asyncHandler(bookingsController.book),
  ];

  app.use('/api/events', createEventsRouter(eventsController, authenticate, bookHandler as any));
  app.use('/api/bookings', createBookingsRouter(bookingsController, authenticate));

  const adminRepo = new AdminRepository(config.prisma);
  const adminService = new AdminService(adminRepo, config.bcryptCost);
  const adminController = new AdminController(adminService);
  app.use('/api/admin', createAdminRouter(adminController, authenticate));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
