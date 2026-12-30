import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useToastStore } from '@/store/toastStore';
import type { Appointment } from '@/types/api';
import { toDateInputValue } from '@/utils/formatters';
import {
  completeAppointmentSchema,
  type CompleteAppointmentFormValues,
} from '../schemas/completeAppointment.schema';
import type { UpdateAppointmentStatusPayload } from '../types/appointment.types';
import { useUpdateAppointmentStatus } from './useAppointments';

/** Día del turno en hora local o, si aún no llegó, el de hoy. */
const getVisitDate = (scheduledAt: string): string => {
  const scheduled = toDateInputValue(new Date(scheduledAt));
  const today = toDateInputValue(new Date());
  return scheduled < today ? scheduled : today;
};

const toPayload = ({
  saveVisit,
  notes,
  ...visit
}: CompleteAppointmentFormValues): UpdateAppointmentStatusPayload =>
  saveVisit === 'YES'
    ? {
        status: 'COMPLETED',
        createHealthRecord: true,
        healthRecord: { ...visit, notes: notes || null },
      }
    : { status: 'COMPLETED' };

export function useCompleteAppointmentForm(
  appointment: Appointment,
  onSaved: () => void,
) {
  const showToast = useToastStore((state) => state.showToast);
  const updateStatus = useUpdateAppointmentStatus();
  const form = useForm<CompleteAppointmentFormValues>({
    resolver: zodResolver(completeAppointmentSchema),
    mode: 'onTouched',
    defaultValues: {
      saveVisit: '',
      title: appointment.title,
      visitReason: 'GENERAL',
      appliedDate: getVisitDate(appointment.scheduledAt),
      notes: appointment.notes ?? '',
    },
  });

  const submit = form.handleSubmit(async (values) => {
    try {
      await updateStatus.mutateAsync({
        id: appointment.id,
        payload: toPayload(values),
      });
      showToast(
        values.saveVisit === 'YES'
          ? 'Turno realizado y visita guardada en el historial'
          : 'Turno marcado como realizado',
      );
      onSaved();
    } catch (error) {
      form.setError('root', {
        message:
          error instanceof Error
            ? error.message
            : 'No se pudo completar el turno',
      });
    }
  });

  return { form, submit };
}
