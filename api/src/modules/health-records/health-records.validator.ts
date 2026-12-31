import { z } from 'zod';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const healthRecordTypeSchema = z.enum([
  'VACCINE',
  'DEWORMING',
  'VET_VISIT',
]);

export const visitReasonSchema = z.enum([
  'GENERAL',
  'FOLLOW_UP',
  'SURGERY',
  'URGENCY',
]);

const dateSchema = z
  .string()
  .regex(DATE_REGEX, 'Formato de fecha inválido (YYYY-MM-DD)');

const baseFields = {
  title: z.string().trim().min(1, 'El título es obligatorio').max(150),
  dosage: z
    .union([z.string().trim().min(1).max(150), z.null()])
    .optional()
    .transform((v) => (v === undefined ? null : v)),
  appliedDate: dateSchema,
  nextDueDate: z
    .union([dateSchema, z.null()])
    .optional()
    .transform((v) => (v === undefined ? null : v)),
  notes: z
    .union([z.string().trim().max(1000), z.null()])
    .optional()
    .transform((v) => (v === undefined ? null : v)),
  attachmentUrl: z.null().optional(),
};

const validateConditionalVisitReason = (
  data: { type: string; visitReason?: string | null },
  ctx: z.RefinementCtx
) => {
  if (data.type === 'VET_VISIT') {
    if (!data.visitReason) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['visitReason'],
        message: 'visitReason es obligatorio cuando type es VET_VISIT',
      });
    }
  } else {
    if (data.visitReason !== undefined && data.visitReason !== null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['visitReason'],
        message:
          'visitReason debe ser null u omitirse para VACCINE o DEWORMING',
      });
    }
  }
};

export const createHealthRecordSchema = z
  .object({
    type: healthRecordTypeSchema,
    visitReason: visitReasonSchema.nullable().optional().default(null),
    ...baseFields,
  })
  .superRefine(validateConditionalVisitReason);

export const updateHealthRecordFieldsSchema = z.object({
  type: healthRecordTypeSchema.optional(),
  visitReason: visitReasonSchema.nullable().optional(),
  title: baseFields.title.optional(),
  dosage: z.string().trim().min(1).max(150).nullable().optional(),
  appliedDate: dateSchema.optional(),
  nextDueDate: dateSchema.nullable().optional(),
  notes: z.string().trim().max(1000).nullable().optional(),
  attachmentUrl: baseFields.attachmentUrl,
});

export const updateHealthRecordSchema = updateHealthRecordFieldsSchema.refine(
  (data) => Object.keys(data).length > 0,
  {
    message: 'Debe enviar al menos un campo para actualizar',
  }
);

const queryDateSchema = z.iso.date({
  error: 'Formato de fecha inválido (YYYY-MM-DD)',
});

export const listHealthRecordsQuerySchema = z
  .object({
    type: healthRecordTypeSchema.optional(),
    from: queryDateSchema.optional(),
    to: queryDateSchema.optional(),
    nextDueFrom: queryDateSchema.optional(),
    nextDueTo: queryDateSchema.optional(),
  })
  .refine(
    ({ from, to }) => !from || !to || from <= to,
    {
      path: ['to'],
      message: 'to debe ser mayor o igual a from',
    }
  )
  .refine(
    ({ nextDueFrom, nextDueTo }) =>
      !nextDueFrom || !nextDueTo || nextDueFrom <= nextDueTo,
    {
      path: ['nextDueTo'],
      message: 'nextDueTo debe ser mayor o igual a nextDueFrom',
    }
  );

export type CreateHealthRecordInput = z.infer<typeof createHealthRecordSchema>;
export type UpdateHealthRecordInput = z.infer<typeof updateHealthRecordSchema>;
export type ListHealthRecordsQuery = z.infer<
  typeof listHealthRecordsQuerySchema
>;
export type HealthRecordType = z.infer<typeof healthRecordTypeSchema>;
export type VisitReason = z.infer<typeof visitReasonSchema>;
