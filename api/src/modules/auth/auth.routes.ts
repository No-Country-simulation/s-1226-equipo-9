import { Router } from 'express';

import { login, register } from './auth.controller.js';
import { validateBody } from '../../middlewares/validateBody.js';
import { loginSchema, registerSchema } from './auth.validation.js';
import { resetPasswordHandler } from './auth.controller.js';
import { resetPasswordSchema } from './auth.validation.js';

const authRouter = Router();

authRouter.post('/register', validateBody(registerSchema), register);
authRouter.post('/login', validateBody(loginSchema), login);
authRouter.post(
  '/reset-password',
  validateBody(resetPasswordSchema),
  resetPasswordHandler
);

export default authRouter;
