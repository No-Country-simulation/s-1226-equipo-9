import { Router } from 'express';

import { register } from '../controllers/auth.controller.js';
import { validateBody } from '../middlewares/validateBody.js';
import { registerSchema } from '../validators/auth.validator.js';

const authRouter = Router();

authRouter.post('/register', validateBody(registerSchema), register);

export default authRouter;
