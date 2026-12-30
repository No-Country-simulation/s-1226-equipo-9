import { prisma } from '../../config/database.js';
import { createResourceNotFoundError } from '../../errors/resourceErrors.js';
import { getCareAlerts } from '../events/alerts.service.js';
import type { CareAlert } from '../events/events.types.js';
import type {
  NotificationsQuery,
  UnreadCountResponse,
  ReadAllResponse,
} from './notifications.types.js';

const UPCOMING_DAYS = 7;
const OVERDUE_LOOKBACK_DAYS = 30;

const notificationTitles: Record<CareAlert['category'], string> = {
  VACCINE: 'Recordatorio de vacunación',
  DEWORMING: 'Recordatorio de desparasitación',
  VET_FOLLOW_UP: 'Seguimiento veterinario',
  APPOINTMENT: 'Turno veterinario',
  NUTRITION: 'Recordatorio de alimentación',
};

const notificationSelect = {
  id: true,
  petId: true,
  type: true,
  alertStatus: true,
  title: true,
  message: true,
  relatedResourceId: true,
  dueAt: true,
  allDay: true,
  readAt: true,
  createdAt: true,
  pet: {
    select: {
      name: true,
    },
  },
} as const;

const buildNotificationData = (userId: string, alert: CareAlert) => {
  const statusMessage = alert.isOverdue
    ? 'El evento se encuentra vencido.'
    : 'Tenés un próximo evento de cuidado.';

  return {
    userId,
    petId: alert.petId,
    eventKey: alert.alertId,
    type: alert.category,
    alertStatus: alert.alertStatus,
    title: notificationTitles[alert.category],
    message: `${alert.petName}: ${alert.title}. ${statusMessage}`,
    relatedResourceId: alert.sourceId,
    dueAt: new Date(alert.dueDate),
    allDay: alert.allDay,
  };
};

export const syncNotifications = async (
  userId: string,
  timezone = 'UTC'
): Promise<string[]> => {
  const alerts = await getCareAlerts(userId, {
    days: UPCOMING_DAYS,
    overdueLookbackDays: OVERDUE_LOOKBACK_DAYS,
    timezone,
    limit: Number.MAX_SAFE_INTEGER,
  });

  if (alerts.length === 0) {
    return [];
  }

  const notificationData = alerts.map((alert) =>
    buildNotificationData(userId, alert)
  );

  const eventKeys = notificationData.map(
    (notification) => notification.eventKey
  );

  const existingNotifications = await prisma.notification.findMany({
    where: {
      userId,
      eventKey: {
        in: eventKeys,
      },
    },
  });

  const existingByKey = new Map(
    existingNotifications.map((notification) => [
      notification.eventKey,
      notification,
    ])
  );

  const newNotifications = notificationData.filter(
    (notification) => !existingByKey.has(notification.eventKey)
  );

  if (newNotifications.length > 0) {
    await prisma.notification.createMany({
      data: newNotifications,
      skipDuplicates: true,
    });
  }

  const changedNotifications = notificationData.filter((notification) => {
    const existing = existingByKey.get(notification.eventKey);

    if (!existing) return false;

    return (
      existing.petId !== notification.petId ||
      existing.type !== notification.type ||
      existing.title !== notification.title ||
      existing.message !== notification.message ||
      existing.alertStatus !== notification.alertStatus ||
      existing.relatedResourceId !== notification.relatedResourceId ||
      existing.allDay !== notification.allDay ||
      existing.dueAt.getTime() !== notification.dueAt.getTime()
    );
  });

  if (changedNotifications.length > 0) {
    await prisma.$transaction(
      changedNotifications.map((notification) => {
        const { userId: ownerId, eventKey, ...data } = notification;

        return prisma.notification.updateMany({
          where: {
            userId: ownerId,
            eventKey,
          },
          data,
        });
      })
    );
  }

  return eventKeys;
};

export const getNotifications = async (
  userId: string,
  query: NotificationsQuery
) => {
  const activeEventKeys = await syncNotifications(userId, query.timezone);

  const where = {
    userId,
    eventKey: {
      in: activeEventKeys,
    },
    ...(query.petId ? { petId: query.petId } : {}),
    ...(query.type ? { type: query.type } : {}),
    ...(query.alertStatus ? { alertStatus: query.alertStatus } : {}),
    ...(query.read === 'true' ? { readAt: { not: null } } : {}),
    ...(query.read === 'false' ? { readAt: null } : {}),
  };

  const [notifications, total] = await Promise.all([
    prisma.notification.findMany({
      where,
      select: notificationSelect,
      orderBy: [{ createdAt: 'desc' }, { dueAt: 'asc' }, { id: 'asc' }],
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
    prisma.notification.count({
      where,
    }),
  ]);

  return {
    data: notifications,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
};

export const getUnreadCount = async (
  userId: string,
  timezone = 'UTC'
): Promise<UnreadCountResponse> => {
  const activeEventKeys = await syncNotifications(userId, timezone);

  const unreadCount = await prisma.notification.count({
    where: {
      userId,
      eventKey: {
        in: activeEventKeys,
      },
      readAt: null,
    },
  });

  return { unreadCount };
};

export const markNotificationAsRead = async (
  userId: string,
  notificationId: string
) => {
  await prisma.notification.updateMany({
    where: {
      id: notificationId,
      userId,
      readAt: null,
    },
    data: {
      readAt: new Date(),
    },
  });

  const notification = await prisma.notification.findFirst({
    where: {
      id: notificationId,
      userId,
    },
    select: notificationSelect,
  });

  if (!notification) {
    throw createResourceNotFoundError('NOTIFICATION_NOT_FOUND');
  }

  return notification;
};

export const markAllNotificationsAsRead = async (
  userId: string,
  timezone = 'UTC'
): Promise<ReadAllResponse> => {
  const activeEventKeys = await syncNotifications(userId, timezone);

  const result = await prisma.notification.updateMany({
    where: {
      userId,
      eventKey: {
        in: activeEventKeys,
      },
      readAt: null,
    },
    data: {
      readAt: new Date(),
    },
  });

  return {
    updatedCount: result.count,
  };
};
