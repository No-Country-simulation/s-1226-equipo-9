import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { usePetStore } from '@/store/petStore';
import { useToastStore } from '@/store/toastStore';
import type { Appointment } from '@/types/api';
import { toDateInputValue, toTimeInputValue } from '@/utils/formatters';
import {
  buildAppointmentSchema,
  toLocalDate,
  type AppointmentFormValues,
} from '../schemas/appointment.schema';
import type {
  CreateAppointmentPayload,
  UpdateAppointmentPayload,
} from '../types/appointment.types';
import { useCreateAppointment, useUpdateAppointment } from './useAppointments';

const toFormValues = (appointment: Appointment): AppointmentFormValues => {
  const scheduledAt = new Date(appointment.scheduledAt);
  return {
    petId: appointment.petId,
    title: appointment.title,
    scheduledDate: toDateInputValue(scheduledAt),
    scheduledTime: toTimeInputValue(scheduledAt),
    professionalId: appointment.professionalId ?? '',
    notes: appointment.notes ?? '',
  };
};

const toPayload = (
  values: AppointmentFormValues,
): Required<CreateAppointmentPayload> => ({
  petId: values.petId,
  title: values.title,
  scheduledAt: toLocalDate(
    values.scheduledDate,
    values.scheduledTime,
  ).toISOString(),
  professionalId: values.professionalId || null,
  notes: values.notes || null,
});

/**
 * Compara contra los valores iniciales del formulario. Enviar un campo sin
 * cambios tendría efectos: una fecha pasada se rechaza y un `professionalId`
 * nulo borra los datos guardados de un profesional eliminado.
 */
const getChanges = (
  initial: AppointmentFormValues,
  values: AppointmentFormValues,
): UpdateAppointmentPayload => {
  const before = toPayload(initial);
  return Object.fromEntries(
    Object.entries(toPayload(values)).filter(
      ([key, value]) => value !== before[key as keyof typeof before],
    ),
  );
};

export function useAppointmentForm(
  appointment: Appointment | null,
  onSaved: () => void,
) {
  const pets = usePetStore((state) => state.pets);
  const showToast = useToastStore((state) => state.showToast);
  const createAppointment = useCreateAppointment();
  const updateAppointment = useUpdateAppointment();

  const initial = appointment ? toFormValues(appointment) : undefined;
  const form = useForm<AppointmentFormValues>({
    resolver: zodResolver(buildAppointmentSchema(initial)),
    mode: 'onTouched',
    defaultValues: initial ?? {
      petId: pets.length === 1 ? pets[0].id : '',
      title: '',
      scheduledDate: '',
      scheduledTime: '',
      professionalId: '',
      notes: '',
    },
  });

  const submit = form.handleSubmit(async (values) => {
    try {
      if (appointment && initial) {
        const payload = getChanges(initial, values);
        if (Object.keys(payload).length > 0) {
          await updateAppointment.mutateAsync({ id: appointment.id, payload });
          showToast('Turno actualizado');
        }
      } else {
        await createAppointment.mutateAsync(toPayload(values));
        showToast('Turno agregado');
      }
      onSaved();
    } catch (error) {
      form.setError('root', {
        message:
          error instanceof Error ? error.message : 'No se pudo guardar el turno',
      });
    }
  });

  return { form, submit };
}
