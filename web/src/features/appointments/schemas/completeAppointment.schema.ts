import { z } from 'zod';
import { toDateInputValue } from '@/utils/formatters';

const completeAppointmentObject = z.object({
  /** Empieza vacío: crear la visita requiere una elección explícita. */
  saveVisit: z.enum(['YES', 'NO', '']),
  title: z.string().trim(),
  visitReason: z.enum(['GENERAL', 'FOLLOW_UP', 'SURGERY', 'URGENCY']),
  appliedDate: z.string(),
  notes: z.string().trim(),
});
export type CompleteAppointmentFormValues = z.infer<
  typeof completeAppointmentObject
>;

type FieldErrors = Partial<
  Record<keyof CompleteAppointmentFormValues, string | false>
>;

const getVisitErrors = ({
  title,
  appliedDate,
  notes,
}: CompleteAppointmentFormValues): FieldErrors => ({
  title:
    (!title && 'Este campo es obligatorio') ||
    (title.length > 150 && 'No puede superar los 150 caracteres'),
  // Las fechas YYYY-MM-DD se pueden comparar como texto.
  appliedDate:
    (!appliedDate && 'Selecciona una fecha') ||
    (appliedDate > toDateInputValue(new Date()) &&
      'La fecha no puede ser futura'),
  notes:
    notes.length > 1000 && 'Las notas no pueden superar los 1000 caracteres',
});

/** Los datos de la visita solo se validan si se va a crear. */
export const completeAppointmentSchema = completeAppointmentObject.superRefine(
  (values, ctx) => {
    const errors: FieldErrors =
      values.saveVisit === 'YES'
        ? getVisitErrors(values)
        : { saveVisit: !values.saveVisit && 'Elige una opción' };

    for (const [field, message] of Object.entries(errors)) {
      if (message) ctx.addIssue({ code: 'custom', path: [field], message });
    }
  },
);
