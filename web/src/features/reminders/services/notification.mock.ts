import type { CareEventCategory, CareNotification } from '@/types/api';
import { reminderMockService } from './reminder.mock';

const TITLES: Record<CareEventCategory, string> = {
  VACCINE: 'Recordatorio de vacunación',
  DEWORMING: 'Recordatorio de desparasitación',
  VET_FOLLOW_UP: 'Seguimiento veterinario',
  APPOINTMENT: 'Turno veterinario',
  NUTRITION: 'Recordatorio de alimentación',
};

const readAtById = new Map<string, string>();

/** Igual que la API, los avisos se generan a partir de los recordatorios. */
const getAll = async (): Promise<CareNotification[]> => {
  const alerts = await reminderMockService.getAlerts();
  return alerts.map((alert) => ({
    id: alert.id,
    petId: alert.petId,
    type: alert.category,
    alertStatus: alert.isOverdue ? 'OVERDUE' : 'UPCOMING',
    title: TITLES[alert.category],
    message: `${alert.petName}: ${alert.title}. ${
      alert.isOverdue
        ? 'El evento se encuentra vencido.'
        : 'Tenés un próximo evento de cuidado.'
    }`,
    relatedResourceId: alert.sourceId,
    dueAt: alert.dueDate,
    allDay: alert.allDay,
    readAt: readAtById.get(alert.id) ?? null,
  }));
};

export const notificationMockService = {
  getAll,

  async markAsRead(id: string): Promise<void> {
    readAtById.set(id, new Date().toISOString());
  },

  async markAllAsRead(): Promise<void> {
    for (const { id } of await getAll()) {
      readAtById.set(id, new Date().toISOString());
    }
  },
};
