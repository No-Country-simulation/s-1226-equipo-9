import type { RequestHandler } from 'express';

import { loginUser, registerUser } from './auth.service.js';
import type { LoginInput, RegisterInput } from './auth.validation.js';

export const register: RequestHandler = async (req, res) => {
  const result = await registerUser(req.body as RegisterInput);

  res.status(201).json(result);
};

export const login: RequestHandler = async (req, res) => {
  const result = await loginUser(req.body as LoginInput);

  res.status(200).json(result);
};
