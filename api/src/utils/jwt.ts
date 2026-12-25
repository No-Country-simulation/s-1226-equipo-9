import jwt, { type SignOptions } from 'jsonwebtoken';

import { env } from '../config/env.js';

export const signAuthToken = (userId: string): string => {
  return jwt.sign({ sub: userId }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  });
};

export const verifyAuthToken = (token: string): string => {
  const payload = jwt.verify(token, env.jwtSecret, {
    algorithms: ['HS256'],
  });

  if (
    typeof payload === 'string' ||
    typeof payload.sub !== 'string' ||
    !payload.sub ||
    typeof payload.exp !== 'number' ||
    !Number.isFinite(payload.exp)
  ) {
    throw new Error('Token inválido');
  }

  return payload.sub;
};
