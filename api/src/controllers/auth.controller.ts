import type { RequestHandler } from 'express';

import { registerUser } from '../services/auth.service.js';
import type { RegisterInput } from '../validators/auth.validator.js';

export const register: RequestHandler = async (req, res) => {
  const result = await registerUser(req.body as RegisterInput);

  res.status(201).json(result);
};
