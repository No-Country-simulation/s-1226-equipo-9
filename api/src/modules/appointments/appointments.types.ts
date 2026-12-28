import type { z } from 'zod';

import type { Prisma } from '../../generated/prisma/client.js';

import type {
  createAppointmentSchema,
  updateAppointmentSchema,
  updateAppointmentStatusSchema,
  listAppointmentsQuerySchema,
} from './appointments.validation.js';

export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;

export type UpdateAppointmentInput = z.infer<typeof updateAppointmentSchema>;

export type UpdateAppointmentStatusInput = z.infer<
  typeof updateAppointmentStatusSchema
>;

export type ListAppointmentsQuery = z.infer<typeof listAppointmentsQuerySchema>;

export const professionalSummarySelect = {
  name: true,
  type: true,
  phone: true,
  address: true,
} satisfies Prisma.ProfessionalSelect;

export const appointmentInclude = {
  pet: {
    select: {
      id: true,
      name: true,
    },
  },

  professional: {
    select: professionalSummarySelect,
  },

  healthRecord: true,
} satisfies Prisma.AppointmentInclude;

export type AppointmentWithRelations = Prisma.AppointmentGetPayload<{
  include: typeof appointmentInclude;
}>;
