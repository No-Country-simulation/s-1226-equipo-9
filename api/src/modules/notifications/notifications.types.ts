import type { z } from 'zod';

import type {
  notificationsQuerySchema,
  notificationTimezoneQuerySchema,
} from './notifications.validation.js';

export type NotificationsQuery = z.infer<typeof notificationsQuerySchema>;

export type NotificationTimezoneQuery = z.infer<
  typeof notificationTimezoneQuerySchema
>;

export interface NotificationPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface UnreadCountResponse {
  unreadCount: number;
}

export interface ReadAllResponse {
  updatedCount: number;
}
