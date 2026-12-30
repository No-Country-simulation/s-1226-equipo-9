import { z } from 'zod';

export const dashboardQuerySchema = z.object({
  timezone: z.string().trim().min(1).max(100).optional(),
  days: z.coerce.number().int().min(1).max(90).optional(),
  overdueLookbackDays: z.coerce.number().int().min(1).max(90).optional(),
  limit: z.coerce.number().int().min(1).max(500).optional(),
});

export type DashboardQuery = z.infer<typeof dashboardQuerySchema>;