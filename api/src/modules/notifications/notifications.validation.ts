import { z } from 'zod';
import { careEventCategorySchema } from '../events/events.validator.js';

const timezoneSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .refine(
    (value) => {
      try {
        new Intl.DateTimeFormat('en-US', {
          timeZone: value,
        });

        return true;
      } catch {
        return false;
      }
    },
    { message: 'Zona horaria inválida' }
  )
  .default('UTC');

export const notificationTimezoneQuerySchema = z
  .object({
    timezone: timezoneSchema,
  })
  .strict();

export const notificationsQuerySchema = notificationTimezoneQuerySchema
  .extend({
    petId: z.uuid().optional(),
    type: careEventCategorySchema.optional(),
    alertStatus: z.enum(['UPCOMING', 'OVERDUE']).optional(),
    read: z.enum(['true', 'false']).optional(),
    page: z.coerce.number().int().min(1).max(10000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict();
