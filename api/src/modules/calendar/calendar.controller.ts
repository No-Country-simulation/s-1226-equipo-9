import type { RequestHandler } from 'express';

import { requireAuthenticatedUserId } from '../../middlewares/authenticate.js';
import { AppError } from '../../errors/AppError.js';
import { calendarQuerySchema } from './calendar.validation.js';
import * as calendarService from './calendar.service.js';

export const getCalendar: RequestHandler = async (req, res) => {
  const result = calendarQuerySchema.safeParse(req.query);

  if (!result.success) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'Parámetros inválidos',
      result.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'query',
        message: issue.message,
      }))
    );
  }

  const userId = requireAuthenticatedUserId(req);

  const events = await calendarService.getCalendar(userId, result.data);

  res.status(200).json(events);
};
