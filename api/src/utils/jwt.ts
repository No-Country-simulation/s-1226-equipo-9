import jwt, { type SignOptions } from 'jsonwebtoken';

import { env } from '../config/env.js';

export const signAuthToken = (userId: string): string => {
  return jwt.sign({ sub: userId }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  });
};
