import type { RequestHandler } from 'express';

import { AppError } from '../../errors/AppError.js';
import { getDashboardSummary } from './dashboard.service.js';
import { dashboardQuerySchema } from './dashboard.validator.js';

export const getDashboardSummaryHandler: RequestHandler = async (req, res) => {
  const userId = req.userId!;

  const parsed = dashboardQuerySchema.safeParse(req.query);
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

  const summary = await getDashboardSummary(userId, parsed.data);
  res.status(200).json(summary);
};