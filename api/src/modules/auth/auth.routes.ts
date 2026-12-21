import { Router } from 'express';

import {
  login,
  register,
  forgotPasswordHandler,
  resetPasswordHandler,
} from './auth.controller.js';
import { validateBody } from '../../middlewares/validateBody.js';
import {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from './auth.validation.js';

const authRouter = Router();

authRouter.post('/register', validateBody(registerSchema), register);
authRouter.post('/login', validateBody(loginSchema), login);

authRouter.post(
  '/forgot-password',
  validateBody(forgotPasswordSchema),
  forgotPasswordHandler
);

authRouter.post(
  '/reset-password',
  validateBody(resetPasswordSchema),
  resetPasswordHandler
);

export default authRouter;
