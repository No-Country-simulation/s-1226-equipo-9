import { Router } from 'express';

import {
  login,
  register,
  forgotPasswordHandler,
  resetPasswordHandler,
} from './auth.controller.js';

import { validateBody } from '../../middlewares/validateBody.js';

import {
  loginLimiter,
  registerLimiter,
  forgotPasswordLimiter,
  resetPasswordLimiter,
} from '../../middlewares/rateLimit.js';

import {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from './auth.validation.js';

const authRouter = Router();

authRouter.post(
  '/register',
  registerLimiter,
  validateBody(registerSchema),
  register
);

authRouter.post('/login', loginLimiter, validateBody(loginSchema), login);

authRouter.post(
  '/forgot-password',
  forgotPasswordLimiter,
  validateBody(forgotPasswordSchema),
  forgotPasswordHandler
);

authRouter.post(
  '/reset-password',
  resetPasswordLimiter,
  validateBody(resetPasswordSchema),
  resetPasswordHandler
);

export default authRouter;
