import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { appointmentService } from '../services/appointmentService';
import type {
  CreateAppointmentPayload,
  UpdateAppointmentPayload,
  UpdateAppointmentStatusPayload,
} from '../types/appointment.types';

const APPOINTMENTS_QUERY_KEY = ['appointments'] as const;

/** Los turnos también aparecen en el calendario y en los recordatorios. */
const invalidateAppointments = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: APPOINTMENTS_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: ['care-events'] });
};

export function useAppointments() {
  const userId = useAuthStore((state) => state.user?.id);

  return useQuery({
    // Los turnos son privados: cada usuario tiene su propia entrada en caché.
    queryKey: [...APPOINTMENTS_QUERY_KEY, userId],
    queryFn: () => appointmentService.getAll(),
  });
}

export function useCreateAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateAppointmentPayload) =>
      appointmentService.create(payload),
    onSuccess: () => {
      invalidateAppointments(queryClient);
    },
  });
}

export function useUpdateAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateAppointmentPayload;
    }) => appointmentService.update(id, payload),
    onSuccess: () => {
      invalidateAppointments(queryClient);
    },
  });
}

export function useUpdateAppointmentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateAppointmentStatusPayload;
    }) => appointmentService.updateStatus(id, payload),
    onSuccess: (appointment) => {
      invalidateAppointments(queryClient);
      // Al completarlo se pudo crear una visita en el historial de la mascota.
      if (appointment.healthRecordId) {
        queryClient.invalidateQueries({
          queryKey: ['health-records', appointment.petId],
        });
      }
    },
  });
}
