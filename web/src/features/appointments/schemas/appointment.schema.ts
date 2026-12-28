import { z } from 'zod';
import { toDateInputValue } from '@/utils/formatters';

/** Combina los valores de los inputs, que están en hora local. */
export const toLocalDate = (date: string, time: string): Date =>
  new Date(`${date}T${time}`);

const scheduleFields = {
  scheduledDate: z.string().min(1, 'Selecciona una fecha'),
  scheduledTime: z.string().min(1, 'Selecciona una hora'),
};

const scheduleObject = z.object(scheduleFields);
export type ScheduleFormValues = z.infer<typeof scheduleObject>;

const checkFutureSchedule = (
  { scheduledDate, scheduledTime }: ScheduleFormValues,
  ctx: z.RefinementCtx,
) => {
  if (!scheduledDate) return;
  // Sin hora todavía, solo se comprueba que el día no haya pasado.
  const date = toLocalDate(scheduledDate, scheduledTime || '23:59:59');
  if (date.getTime() > Date.now()) return;

  if (Number.isNaN(date.getTime())) {
    ctx.addIssue({
      code: 'custom',
      path: ['scheduledDate'],
      message: 'La fecha no es válida',
    });
    return;
  }

  const isToday = scheduledDate === toDateInputValue(new Date());
  ctx.addIssue({
    code: 'custom',
    path: [isToday ? 'scheduledTime' : 'scheduledDate'],
    message: isToday ? 'La hora ya pasó' : 'La fecha debe ser futura',
  });
};

export const rescheduleSchema = scheduleObject.superRefine(checkFutureSchedule);

const appointmentObject = z.object({
  petId: z.string().min(1, 'Selecciona una mascota'),
  title: z
    .string()
    .trim()
    .min(1, 'Este campo es obligatorio')
    .max(150, 'No puede superar los 150 caracteres'),
  ...scheduleFields,
  professionalId: z.string(),
  notes: z
    .string()
    .trim()
    .max(1000, 'Las notas no pueden superar los 1000 caracteres'),
});
export type AppointmentFormValues = z.infer<typeof appointmentObject>;

/**
 * Al editar, la fecha original se acepta aunque ya haya pasado: permite
 * corregir las notas o el profesional de un turno vencido.
 */
export const buildAppointmentSchema = (original?: ScheduleFormValues) =>
  appointmentObject.superRefine((values, ctx) => {
    const isUnchanged =
      values.scheduledDate === original?.scheduledDate &&
      values.scheduledTime === original?.scheduledTime;
    if (!isUnchanged) checkFutureSchedule(values, ctx);
  });
