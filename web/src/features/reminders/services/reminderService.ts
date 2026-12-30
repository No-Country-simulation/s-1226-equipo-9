import { mapAppointmentError as mapApiError } from '@/features/appointments/services/appointment.errors';
import { apiClient } from '@/lib/api';
import type { CareAlert, CareEvent } from '@/types/api';
import { reminderMockService } from './reminder.mock';

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';

/** El backend la usa para ubicar cada evento en el día local correcto. */
const getTimezone = (): string =>
  Intl.DateTimeFormat().resolvedOptions().timeZone;

/** Las comidas suman varias alertas por día y agotarían el límite de 100. */
const ALERTS_LIMIT = 500;

export const reminderService = {
  /** Eventos entre dos días "YYYY-MM-DD", ambos incluidos (máximo 90 días). */
  async getCalendar(startDate: string, endDate: string): Promise<CareEvent[]> {
    if (USE_MOCKS) return reminderMockService.getCalendar(startDate, endDate);

    try {
      const { data } = await apiClient.get<CareEvent[]>('/calendar', {
        params: { startDate, endDate, timezone: getTimezone() },
      });
      return data;
    } catch (error) {
      throw mapApiError(error, 'Intenta nuevamente en unos minutos.');
    }
  },

  /** Próximos 7 días y vencidos de los últimos 30, con los vencidos primero. */
  async getAlerts(): Promise<CareAlert[]> {
    if (USE_MOCKS) return reminderMockService.getAlerts();

    try {
      const { data } = await apiClient.get<CareAlert[]>('/events/alerts', {
        params: { timezone: getTimezone(), limit: ALERTS_LIMIT },
      });
      return data;
    } catch (error) {
      throw mapApiError(error, 'Intenta nuevamente en unos minutos.');
    }
  },
};
