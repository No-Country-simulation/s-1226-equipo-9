import type { Request, RequestHandler } from 'express';

import { prisma } from '../config/database.js';
import { AppError } from '../errors/AppError.js';
import { verifyAuthToken, type AuthTokenPayload } from '../utils/jwt.js';

const BEARER_PATTERN = /^Bearer\s+(\S+)$/i;

const INVALID_TOKEN_ERROR = () =>
  new AppError(401, 'INVALID_TOKEN', 'Token inválido o expirado');

export const requireAuthenticatedUserId = (req: Request): string => {
  if (!req.userId) {
    throw new AppError(
      401,
      'AUTH_TOKEN_REQUIRED',
      'Token de autenticación requerido'
    );
  }

  return req.userId;
};

export const authenticate: RequestHandler = async (req, _res, next) => {
  const authorization = req.headers.authorization?.trim();

  if (!authorization) {
    next(
      new AppError(
        401,
        'AUTH_TOKEN_REQUIRED',
        'Token de autenticación requerido'
      )
    );
    return;
  }

  const match = BEARER_PATTERN.exec(authorization);

  if (!match) {
    next(
      new AppError(
        401,
        'INVALID_AUTH_FORMAT',
        'Formato de autenticación inválido. Use Bearer <token>'
      )
    );
    return;
  }

  let tokenPayload: AuthTokenPayload;

  try {
    tokenPayload = verifyAuthToken(match[1]);
  } catch {
    next(INVALID_TOKEN_ERROR());
    return;
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: tokenPayload.userId },
      select: { tokenVersion: true },
    });

    if (!user || user.tokenVersion !== tokenPayload.tokenVersion) {
      next(INVALID_TOKEN_ERROR());
      return;
    }

    req.userId = tokenPayload.userId;
    next();
  } catch (error) {
    next(error);
  }
};
