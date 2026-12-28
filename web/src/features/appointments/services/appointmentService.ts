import { apiClient } from '@/lib/api';
import type { Appointment } from '@/types/api';
import type {
  CreateAppointmentPayload,
  UpdateAppointmentPayload,
  UpdateAppointmentStatusPayload,
} from '../types/appointment.types';
import { mapAppointmentError } from './appointment.errors';
import { appointmentMockService } from './appointment.mock';

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';

export const appointmentService = {
  async getAll(): Promise<Appointment[]> {
    if (USE_MOCKS) return appointmentMockService.getAll();

    try {
      const { data } = await apiClient.get<Appointment[]>('/appointments');
      return data;
    } catch (error) {
      throw mapAppointmentError(error, 'Intenta nuevamente en unos minutos.');
    }
  },

  async create(payload: CreateAppointmentPayload): Promise<Appointment> {
    if (USE_MOCKS) return appointmentMockService.create(payload);

    try {
      const { data } = await apiClient.post<Appointment>(
        '/appointments',
        payload,
      );
      return data;
    } catch (error) {
      throw mapAppointmentError(error, 'No se pudo crear el turno');
    }
  },

  async update(
    id: string,
    payload: UpdateAppointmentPayload,
  ): Promise<Appointment> {
    if (USE_MOCKS) return appointmentMockService.update(id, payload);

    try {
      const { data } = await apiClient.put<Appointment>(
        `/appointments/${id}`,
        payload,
      );
      return data;
    } catch (error) {
      throw mapAppointmentError(error, 'No se pudo actualizar el turno');
    }
  },

  async updateStatus(
    id: string,
    payload: UpdateAppointmentStatusPayload,
  ): Promise<Appointment> {
    if (USE_MOCKS) return appointmentMockService.updateStatus(id, payload);

    try {
      const { data } = await apiClient.post<Appointment>(
        `/appointments/${id}/status`,
        payload,
      );
      return data;
    } catch (error) {
      throw mapAppointmentError(
        error,
        'No se pudo cambiar el estado del turno',
      );
    }
  },
};
