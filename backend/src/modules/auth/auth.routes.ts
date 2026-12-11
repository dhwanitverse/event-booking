import { Router } from 'express';
import { AuthController } from './auth.controller';
import { asyncHandler } from '../../utils/asyncHandler';
import { validate } from '../../middleware/validate';
import { loginSchema, registerSchema } from './auth.schemas';

export function createAuthRouter(controller: AuthController): Router {
  const router = Router();

  router.post('/register', validate({ body: registerSchema }), asyncHandler(controller.register));
  router.post('/login', validate({ body: loginSchema }), asyncHandler(controller.login));

  return router;
}
