import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

import { AppError } from '../../errors/AppError.js';
import { requireAuthenticatedUserId } from '../../middlewares/authenticate.js';
import * as notificationsService from './notifications.service.js';
import {
  notificationsQuerySchema,
  notificationTimezoneQuerySchema,
} from './notifications.validation.js';

const parseQuery = <T>(schema: ZodType<T>, query: unknown): T => {
  const result = schema.safeParse(query);

  if (!result.success) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'Parámetros de consulta inválidos',
      result.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'query',
        message: issue.message,
      }))
    );
  }

  return result.data;
};

export const getNotifications: RequestHandler = async (req, res) => {
  const userId = requireAuthenticatedUserId(req);

  const query = parseQuery(notificationsQuerySchema, req.query);

  const result = await notificationsService.getNotifications(userId, query);

  res.status(200).json(result);
};

export const getUnreadCount: RequestHandler = async (req, res) => {
  const userId = requireAuthenticatedUserId(req);

  const query = parseQuery(notificationTimezoneQuerySchema, req.query);

  const result = await notificationsService.getUnreadCount(
    userId,
    query.timezone
  );

  res.status(200).json(result);
};

export const markNotificationAsRead: RequestHandler = async (req, res) => {
  const userId = requireAuthenticatedUserId(req);
  const notificationId = req.params.id;

  if (typeof notificationId !== 'string') {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'Identificador de notificación inválido'
    );
  }

  const notification = await notificationsService.markNotificationAsRead(
    userId,
    notificationId
  );

  res.status(200).json(notification);
};

export const markAllNotificationsAsRead: RequestHandler = async (req, res) => {
  const userId = requireAuthenticatedUserId(req);

  const query = parseQuery(notificationTimezoneQuerySchema, req.query);

  const result = await notificationsService.markAllNotificationsAsRead(
    userId,
    query.timezone
  );

  res.status(200).json(result);
};
