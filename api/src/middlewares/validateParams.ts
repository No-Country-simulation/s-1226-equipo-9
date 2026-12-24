import type { RequestHandler } from 'express';
import { z } from 'zod';

import { AppError } from '../errors/AppError.js';

const uuidSchema = z.uuid();

export const validateUuidParams = (...paramNames: string[]): RequestHandler => {
  return (req, _res, next) => {
    const details = paramNames.flatMap((name) => {
      const result = uuidSchema.safeParse(req.params[name]);

      return result.success
        ? []
        : [
            {
              field: name,
              message: 'Debe ser un UUID válido',
            },
          ];
    });

    if (details.length > 0) {
      next(
        new AppError(400, 'VALIDATION_ERROR', 'Parámetros inválidos', details)
      );

      return;
    }

    next();
  };
};
