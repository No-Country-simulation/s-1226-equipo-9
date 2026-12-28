import { z } from 'zod';

import { visitReasonSchema } from '../health-records/health-records.validator.js';

export const appointmentStatusSchema = z.enum([
  'PENDING',
  'COMPLETED',
  'CANCELLED',
  'RESCHEDULED',
]);

const dateTimeSchema = z.iso
  .datetime({ offset: true })
  .refine(
    (value) => Number.isFinite(Date.parse(value)),
    'Fecha y hora inválidas'
  );

const futureDateTimeSchema = dateTimeSchema.refine(
  (value) => Date.parse(value) > Date.now(),
  'La fecha del turno debe ser futura'
);

export const createAppointmentSchema = z
  .object({
    petId: z.uuid(),

    professionalId: z.uuid().nullable().optional(),

    title: z.string().trim().min(1).max(150),

    scheduledAt: futureDateTimeSchema,

    notes: z.string().trim().max(1000).nullable().optional(),
  })
  .strict();

export const updateAppointmentSchema = createAppointmentSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo para actualizar',
  });

const boundSchema = z.union([z.iso.date(), dateTimeSchema]);

export const parseDateBound = (value: string, end = false): Date => {
  return new Date(
    value.length === 10
      ? value + (end ? 'T23:59:59.999Z' : 'T00:00:00.000Z')
      : value
  );
};

export const listAppointmentsQuerySchema = z
  .object({
    petId: z.uuid().optional(),
    status: appointmentStatusSchema.optional(),
    from: boundSchema.optional(),
    to: boundSchema.optional(),
  })
  .strict()
  .refine(
    ({ from, to }) =>
      !from ||
      !to ||
      parseDateBound(from).getTime() <= parseDateBound(to, true).getTime(),
    {
      path: ['to'],
      message: 'to debe ser mayor o igual a from',
    }
  );

const healthRecordSchema = z
  .object({
    title: z.string().trim().min(1).max(150).optional(),

    visitReason: visitReasonSchema.optional(),

    appliedDate: z.iso.date().optional(),

    notes: z.string().trim().max(1000).nullable().optional(),
  })
  .strict();

export const updateAppointmentStatusSchema = z
  .object({
    status: appointmentStatusSchema,

    scheduledAt: futureDateTimeSchema.optional(),

    createHealthRecord: z.boolean().optional(),

    healthRecord: healthRecordSchema.optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if ((data.status === 'RESCHEDULED') !== (data.scheduledAt !== undefined)) {
      ctx.addIssue({
        code: 'custom',
        path: ['scheduledAt'],
        message: 'scheduledAt es obligatorio únicamente al reprogramar',
      });
    }

    if (data.createHealthRecord && data.status !== 'COMPLETED') {
      ctx.addIssue({
        code: 'custom',
        path: ['createHealthRecord'],
        message: 'Solo se puede crear un registro médico al completar el turno',
      });
    }

    if (
      data.healthRecord &&
      (data.status !== 'COMPLETED' || data.createHealthRecord !== true)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['healthRecord'],
        message:
          'Debe confirmar createHealthRecord para enviar un registro médico',
      });
    }
  });
