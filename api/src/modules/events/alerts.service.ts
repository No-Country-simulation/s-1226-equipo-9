import { AppError } from '../../errors/AppError.js';

import { MS_PER_DAY, getLocalDateKey } from '../../utils/eventDates.js';

import { getCareEvents } from './events.service.js';

import type {
  AlertUrgency,
  CareAlert,
  CareEvent,
  CareEventCategory,
} from './events.types.js';

import type { AlertsQuery } from './events.validator.js';

const DEFAULT_UPCOMING_DAYS = 7;
const DEFAULT_OVERDUE_LOOKBACK_DAYS = 30;
const DEFAULT_LIMIT = 100;

const OVERDUE_ELIGIBLE_CATEGORIES: ReadonlySet<CareEventCategory> = new Set([
  'VACCINE',
  'DEWORMING',
  'VET_FOLLOW_UP',
  'APPOINTMENT',
]);

const assertValidTimeZone = (timeZone: string): void => {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone }).format(new Date());
  } catch {
    throw new AppError(400, 'VALIDATION_ERROR', 'Zona horaria inválida', [
      {
        field: 'timezone',
        message: `Zona horaria inválida: ${timeZone}`,
      },
    ]);
  }
};

const classifyEvent = (
  event: CareEvent,
  now: Date,
  todayStr: string,
  timezone: string
): CareAlert => {
  const dueDate = new Date(event.dueDate);

  const dueDateOnly = event.allDay
    ? event.dueDate.slice(0, 10)
    : getLocalDateKey(dueDate, timezone);

  const daysUntilDue =
    (Date.parse(dueDateOnly) - Date.parse(todayStr)) / MS_PER_DAY;

  const isOverdue = event.allDay
    ? daysUntilDue < 0
    : dueDate.getTime() < now.getTime();

  const alertStatus = isOverdue ? 'OVERDUE' : 'UPCOMING';

  const urgency: AlertUrgency = isOverdue
    ? 'HIGH'
    : daysUntilDue === 0
      ? 'MEDIUM'
      : 'LOW';

  return {
    ...event,
    alertId: `alert:${event.id}`,
    alertStatus,
    isOverdue,
    urgency,
    daysUntilDue,
  };
};

const urgencyRank: Record<AlertUrgency, number> = {
  HIGH: 0,
  MEDIUM: 1,
  LOW: 2,
};

const sortAlerts = (alerts: CareAlert[]): CareAlert[] => {
  return alerts.sort((a, b) => {
    const byUrgency = urgencyRank[a.urgency] - urgencyRank[b.urgency];

    if (byUrgency !== 0) return byUrgency;

    const byDate = a.dueDate.localeCompare(b.dueDate);

    if (byDate !== 0) return byDate;

    return a.id.localeCompare(b.id);
  });
};

export const getCareAlerts = async (
  userId: string,
  query: AlertsQuery = {}
): Promise<CareAlert[]> => {
  const timezone = query.timezone ?? 'UTC';

  assertValidTimeZone(timezone);

  const days = query.days ?? DEFAULT_UPCOMING_DAYS;

  const overdueLookbackDays =
    query.overdueLookbackDays ?? DEFAULT_OVERDUE_LOOKBACK_DAYS;

  const limit = query.limit ?? DEFAULT_LIMIT;

  if (days > 90 || overdueLookbackDays > 90) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'El rango máximo permitido es de 90 días'
    );
  }

  const now = new Date();

  const todayStr = getLocalDateKey(now, timezone);

  const upcomingFrom = now;

  const upcomingTo = new Date(now.getTime() + days * MS_PER_DAY);

  const overdueFrom = new Date(
    now.getTime() - overdueLookbackDays * MS_PER_DAY
  );

  const overdueTo = now;

  const [upcomingEvents, pastEvents] = await Promise.all([
    getCareEvents(userId, {
      petId: query.petId,
      category: query.category,
      timezone,
      from: upcomingFrom.toISOString(),
      to: upcomingTo.toISOString(),
    }),

    getCareEvents(userId, {
      petId: query.petId,
      category: query.category,
      timezone,
      from: overdueFrom.toISOString(),
      to: overdueTo.toISOString(),
    }),
  ]);

  const byId = new Map<string, CareAlert>();

  const addEvent = (event: CareEvent): void => {
    if (event.status === 'CANCELLED' || event.status === 'COMPLETED') {
      return;
    }

    const alert = classifyEvent(event, now, todayStr, timezone);

    if (alert.isOverdue && !OVERDUE_ELIGIBLE_CATEGORIES.has(event.category)) {
      return;
    }

    if (!byId.has(alert.id)) {
      byId.set(alert.id, alert);
    }
  };

  for (const event of upcomingEvents) {
    addEvent(event);
  }

  for (const event of pastEvents) {
    addEvent(event);
  }

  const sorted = sortAlerts(Array.from(byId.values()));

  return sorted.slice(0, limit);
};

export const getDashboardAlerts = (
  userId: string,
  options: {
    petId?: string;
    days?: number;
    timezone?: string;
  } = {}
): Promise<CareAlert[]> =>
  getCareAlerts(userId, {
    petId: options.petId,
    days: options.days ?? DEFAULT_UPCOMING_DAYS,
    timezone: options.timezone,
  });
