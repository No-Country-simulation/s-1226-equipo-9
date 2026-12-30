import { z } from 'zod';
import { getTodayDateOnly } from '@/utils/formatters';
import {
  ATTACHMENT_MAX_BYTES,
  ATTACHMENT_TYPES,
} from '../constants/healthRecord.constants';

export const healthRecordSchema = z
  .object({
    type: z.enum(['VACCINE', 'DEWORMING', 'VET_VISIT']),
    title: z
      .string()
      .trim()
      .min(1, 'Este campo es obligatorio')
      .max(150, 'No puede superar los 150 caracteres'),
    visitReason: z
      .enum(['GENERAL', 'FOLLOW_UP', 'SURGERY', 'URGENCY'])
      .or(z.literal('')),
    dosage: z
      .string()
      .trim()
      .max(150, 'La dosis no puede superar los 150 caracteres'),
    // Las fechas YYYY-MM-DD se pueden comparar como texto.
    appliedDate: z
      .string()
      .min(1, 'Este campo es obligatorio')
      .refine((date) => date <= getTodayDateOnly(), {
        message: 'La fecha no puede ser futura',
      }),
    nextDueDate: z.string(),
    notes: z
      .string()
      .trim()
      .max(1000, 'Las notas no pueden superar los 1000 caracteres'),
    attachment: z
      .instanceof(File)
      .refine((file) => ATTACHMENT_TYPES.includes(file.type), {
        message: 'Formato no válido. Usa PDF, JPG o PNG.',
      })
      .refine((file) => file.size <= ATTACHMENT_MAX_BYTES, {
        message: 'El archivo supera el límite de 10 MB.',
      })
      .nullable(),
    removeAttachment: z.boolean(),
  })
  .superRefine((values, ctx) => {
    if (values.type === 'VET_VISIT' && !values.visitReason) {
      ctx.addIssue({
        code: 'custom',
        path: ['visitReason'],
        message: 'Selecciona el motivo de consulta',
      });
    }
    if (values.nextDueDate && values.nextDueDate < values.appliedDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['nextDueDate'],
        message: 'No puede ser anterior a la fecha de realización',
      });
    }
  });

export type HealthRecordFormValues = z.infer<typeof healthRecordSchema>;
