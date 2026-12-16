import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

import { AppError } from '../errors/AppError.js';

export const validateBody = <T>(schema: ZodType<T>): RequestHandler => {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      }));

      next(new AppError(400, 'VALIDATION_ERROR', 'Datos inválidos', details));
      return;
    }

    req.body = result.data;
    next();
  };
};
