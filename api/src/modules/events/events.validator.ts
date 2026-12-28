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

export type EventsQuery = z.infer<typeof eventsQuerySchema>;