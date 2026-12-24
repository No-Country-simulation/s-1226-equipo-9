import { rateLimit } from 'express-rate-limit';

import { env } from '../config/env.js';

const FIFTEEN_MINUTES = 15 * 60 * 1000;
const ONE_HOUR = 60 * 60 * 1000;

export const createRateLimiter = (windowMs: number, limit: number) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,

    handler: (_req, res) => {
      res.status(429).json({
        error: {
          code: 'TOO_MANY_REQUESTS',
          message: 'Demasiadas solicitudes. Intente nuevamente más tarde.',
        },
      });
    },
  });

export const apiLimiter = createRateLimiter(
  FIFTEEN_MINUTES,
  env.rateLimitApiMax
);

export const loginLimiter = createRateLimiter(
  FIFTEEN_MINUTES,
  env.rateLimitLoginMax
);

export const registerLimiter = createRateLimiter(
  ONE_HOUR,
  env.rateLimitRegisterMax
);

export const forgotPasswordLimiter = createRateLimiter(
  FIFTEEN_MINUTES,
  env.rateLimitForgotMax
);

export const resetPasswordLimiter = createRateLimiter(
  FIFTEEN_MINUTES,
  env.rateLimitResetMax
);
