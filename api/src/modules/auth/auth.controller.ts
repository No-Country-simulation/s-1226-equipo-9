import type { RequestHandler } from 'express';

import { loginUser, registerUser } from './auth.service.js';
import type { LoginInput, RegisterInput, ForgotPasswordBody, ResetPasswordBody } from './auth.validation.js';
import { requestPasswordReset, resetPassword } from './password-reset.service.js';

export const register: RequestHandler = async (req, res) => {
  const result = await registerUser(req.body as RegisterInput);

  res.status(201).json(result);
};

export const login: RequestHandler = async (req, res) => {
  const result = await loginUser(req.body as LoginInput);

  res.status(200).json(result);
};

export const forgotPasswordHandler: RequestHandler = async (req, res, next) => {
  try {
    await requestPasswordReset(req.body as ForgotPasswordBody);

    res.status(200).json({
      message:
        'Si el correo está registrado, recibirás instrucciones para restablecer tu contraseña.',
    });
  } catch (error) {
    next(error);
  }
};

export const resetPasswordHandler: RequestHandler = async (req, res, next) => {
  try {
    await resetPassword(req.body as ResetPasswordBody);

    res.status(200).json({
      message: 'La contraseña se restableció correctamente',
    });
  } catch (error) {
    next(error);
  }
};
