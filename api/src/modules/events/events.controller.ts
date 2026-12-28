import type { RequestHandler } from 'express';

import { AppError } from '../../errors/AppError.js';
import { getCareEvents } from './events.service.js';
import { getCareAlerts } from './alerts.service.js';
import { alertsQuerySchema, eventsQuerySchema } from './events.validator.js';

export const listEventsHandler: RequestHandler = async (req, res) => {
  const userId = req.userId!;

  const parsed = eventsQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'Parámetros de consulta inválidos',
      parsed.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'query',
        message: issue.message,
      }))
    );
  }

  const events = await getCareEvents(userId, parsed.data);
  res.status(200).json(events);
};

export const listAlertsHandler: RequestHandler = async (req, res) => {
  const userId = req.userId!;

  const parsed = alertsQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'Parámetros de consulta inválidos',
      parsed.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'query',
        message: issue.message,
      }))
    );
  }

  const alerts = await getCareAlerts(userId, parsed.data);
  res.status(200).json(alerts);
};