import { Router } from 'express';
import { AuthController } from './auth.controller';
import { asyncHandler } from '../../utils/asyncHandler';
import { validate } from '../../middleware/validate';
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from './auth.schemas';

export function createAuthRouter(controller: AuthController): Router {
  const router = Router();

  router.post('/register', validate({ body: registerSchema }), asyncHandler(controller.register));
  router.post('/login', validate({ body: loginSchema }), asyncHandler(controller.login));
  router.post('/forgot-password', validate({ body: forgotPasswordSchema }), asyncHandler(controller.forgotPassword));
  router.post('/reset-password', validate({ body: resetPasswordSchema }), asyncHandler(controller.resetPassword));

  return router;
}
