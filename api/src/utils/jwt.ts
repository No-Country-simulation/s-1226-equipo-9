import jwt, { type SignOptions } from 'jsonwebtoken';

import { env } from '../config/env.js';

export interface AuthTokenPayload {
  userId: string;
  tokenVersion: number;
}

export const signAuthToken = (userId: string, tokenVersion: number): string => {
  if (!Number.isInteger(tokenVersion) || tokenVersion < 0) {
    throw new Error('Versión de token inválida');
  }

  return jwt.sign({ sub: userId, tokenVersion }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  });
};

export const verifyAuthToken = (token: string): AuthTokenPayload => {
  const payload = jwt.verify(token, env.jwtSecret, {
    algorithms: ['HS256'],
  });

  if (
    typeof payload === 'string' ||
    typeof payload.sub !== 'string' ||
    !payload.sub ||
    typeof payload.exp !== 'number' ||
    !Number.isFinite(payload.exp) ||
    typeof payload.tokenVersion !== 'number' ||
    !Number.isInteger(payload.tokenVersion) ||
    payload.tokenVersion < 0
  ) {
    throw new Error('Token inválido');
  }

  return {
    userId: payload.sub,
    tokenVersion: payload.tokenVersion,
  };
};
