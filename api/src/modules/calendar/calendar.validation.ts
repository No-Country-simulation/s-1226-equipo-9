import { z } from 'zod';

export const calendarQuerySchema = z
  .object({
    startDate: z.iso.date(),
    endDate: z.iso.date(),
    petId: z.uuid().optional(),
    type: z.enum(['MEDICAL', 'VETERINARY', 'NUTRITION']).optional(),
    timezone: z.string().trim().min(1).max(100).optional(),
  })
  .refine((data) => data.startDate <= data.endDate, {
    message: 'La fecha de inicio no puede ser posterior a la fecha de fin',
    path: ['endDate'],
  });

export type CalendarQuery = z.infer<typeof calendarQuerySchema>;
