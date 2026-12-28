import { z } from 'zod';

export const careEventCategorySchema = z.enum([
  'VACCINE',
  'DEWORMING',
  'VET_FOLLOW_UP',
  'APPOINTMENT',
  'NUTRITION',
]);

const dateLike = z
  .string()
  .trim()
  .min(1)
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: 'Fecha inválida. Use ISO 8601 o YYYY-MM-DD',
  });

export const eventsQuerySchema = z.object({
  petId: z.string().uuid().optional(),
  category: careEventCategorySchema.optional(),
  from: dateLike.optional(),
  to: dateLike.optional(),
  timezone: z.string().trim().min(1).max(100).optional(),
});

export const alertsQuerySchema = z.object({
  petId: z.string().uuid().optional(),
  category: careEventCategorySchema.optional(),
  days: z.coerce.number().int().min(1).max(90).optional(),
  overdueLookbackDays: z.coerce.number().int().min(1).max(90).optional(),
  timezone: z.string().trim().min(1).max(100).optional(),
  limit: z.coerce.number().int().min(1).max(500).optional(),
});

export type AlertsQuery = z.infer<typeof alertsQuerySchema>;
export type EventsQuery = z.infer<typeof eventsQuerySchema>;