import { mapAppointmentError as mapApiError } from '@/features/appointments/services/appointment.errors';
import { apiClient } from '@/lib/api';
import type { CareNotification } from '@/types/api';
import { getTimezone } from '../utils/careEvents';
import { notificationMockService } from './notification.mock';

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';

/** Máximo que acepta la API por página. */
const PAGE_SIZE = 100;

interface NotificationsPage {
  data: CareNotification[];
  pagination: { totalPages: number };
}

const getPage = async (page: number): Promise<NotificationsPage> => {
  const { data } = await apiClient.get<NotificationsPage>('/notifications', {
    params: { timezone: getTimezone(), page, limit: PAGE_SIZE },
  });
  return data;
};

export const notificationService = {
  /**
   * La API crea un aviso por cada comida de la semana y no permite excluirlas,
   * así que pueden ocupar varias páginas.
   */
  async getAll(): Promise<CareNotification[]> {
    if (USE_MOCKS) return notificationMockService.getAll();

    try {
      const first = await getPage(1);
      const notifications = [...first.data];
      for (let page = 2; page <= first.pagination.totalPages; page += 1) {
        notifications.push(...(await getPage(page)).data);
      }
      return notifications;
    } catch (error) {
      throw mapApiError(error, 'Intenta nuevamente en unos minutos.');
    }
  },

  async markAsRead(id: string): Promise<void> {
    if (USE_MOCKS) return notificationMockService.markAsRead(id);

    try {
      await apiClient.put(`/notifications/${id}/read`);
    } catch (error) {
      throw mapApiError(error, 'No se pudo marcar la notificación');
    }
  },

  async markAllAsRead(): Promise<void> {
    if (USE_MOCKS) return notificationMockService.markAllAsRead();

    try {
      await apiClient.put('/notifications/read-all', undefined, {
        params: { timezone: getTimezone() },
      });
    } catch (error) {
      throw mapApiError(error, 'No se pudieron marcar las notificaciones');
    }
  },
};
