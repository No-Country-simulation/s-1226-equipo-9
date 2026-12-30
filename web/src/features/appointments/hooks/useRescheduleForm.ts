import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useToastStore } from '@/store/toastStore';
import type { Appointment } from '@/types/api';
import {
  rescheduleSchema,
  toLocalDate,
  type ScheduleFormValues,
} from '../schemas/appointment.schema';
import { useUpdateAppointmentStatus } from './useAppointments';

export function useRescheduleForm(
  appointment: Appointment,
  onSaved: () => void,
) {
  const showToast = useToastStore((state) => state.showToast);
  const updateStatus = useUpdateAppointmentStatus();
  const form = useForm<ScheduleFormValues>({
    resolver: zodResolver(rescheduleSchema),
    mode: 'onTouched',
    defaultValues: { scheduledDate: '', scheduledTime: '' },
  });

  const submit = form.handleSubmit(async (values) => {
    try {
      await updateStatus.mutateAsync({
        id: appointment.id,
        payload: {
          status: 'RESCHEDULED',
          scheduledAt: toLocalDate(
            values.scheduledDate,
            values.scheduledTime,
          ).toISOString(),
        },
      });
      showToast('Turno reprogramado');
      onSaved();
    } catch (error) {
      form.setError('root', {
        message:
          error instanceof Error
            ? error.message
            : 'No se pudo reprogramar el turno',
      });
    }
  });

  return { form, submit };
}
