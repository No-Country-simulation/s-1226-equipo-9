import { prisma } from '../../config/database.js';
import { getCareAlerts } from '../events/alerts.service.js';
import type { CareAlert } from '../events/events.types.js';
import type {
  DashboardProfessionalSummary,
  DashboardReminder,
  DashboardSummary,
} from './dashboard.types.js';
import type { DashboardQuery } from './dashboard.validator.js';

const extractProfessional = (
  alert: CareAlert
): DashboardProfessionalSummary | null => {
  if (alert.category !== 'APPOINTMENT') return null;

  const raw = alert.metadata?.professional;
  if (!raw || typeof raw !== 'object') return null;

  const candidate = raw as Record<string, unknown>;
  if (typeof candidate.name !== 'string') return null;

  return {
    name: candidate.name,
    type: typeof candidate.type === 'string' ? candidate.type : 'CLINIC',
    phone: typeof candidate.phone === 'string' ? candidate.phone : '',
    address: typeof candidate.address === 'string' ? candidate.address : '',
  };
};

const actionsFor = (alert: CareAlert): string[] => {
  if (alert.category === 'APPOINTMENT') {
    return alert.isOverdue
      ? ['VIEW', 'RESCHEDULE', 'CANCEL']
      : ['VIEW', 'COMPLETE', 'RESCHEDULE'];
  }

  if (alert.category === 'NUTRITION') {
    return ['VIEW'];
  }

  return ['VIEW', 'COMPLETE'];
};

const toDashboardReminder = (alert: CareAlert): DashboardReminder => {
  const professional = extractProfessional(alert);
  const professionalIdRaw = alert.metadata?.professionalId;
  const professionalId =
    typeof professionalIdRaw === 'string' ? professionalIdRaw : null;

  return {
    id: alert.id,
    alertId: alert.alertId,
    eventId: alert.id,
    sourceId: alert.sourceId,
    petId: alert.petId,
    petName: alert.petName,
    type: alert.category,
    category: alert.category,
    source: alert.source,
    title: alert.title,
    description: alert.description,
    dueDate: alert.dueDate,
    allDay: alert.allDay,
    isRecurring: alert.isRecurring,
    status: alert.status,
    alertStatus: alert.alertStatus,
    isOverdue: alert.isOverdue,
    urgency: alert.urgency,
    daysUntilDue: alert.daysUntilDue,
    professionalId,
    professional,
    metadata: alert.metadata,
    actions: actionsFor(alert),
  };
};

export const getDashboardSummary = async (
  userId: string,
  query: DashboardQuery = {}
): Promise<DashboardSummary> => {
  // Optimización: si no tiene mascotas, no se consultan alertas ni eventos.
  const totalPets = await prisma.pet.count({ where: { userId } });

  if (totalPets === 0) {
    return {
      totalPets: 0,
      upcomingReminders: [],
    };
  }

  const alertsQuery: NonNullable<Parameters<typeof getCareAlerts>[1]> = {};

  if (query.days !== undefined) alertsQuery.days = query.days;
  if (query.overdueLookbackDays !== undefined) {
    alertsQuery.overdueLookbackDays = query.overdueLookbackDays;
  }
  if (query.timezone !== undefined) alertsQuery.timezone = query.timezone;
  if (query.limit !== undefined) alertsQuery.limit = query.limit;

  const alerts = await getCareAlerts(userId, alertsQuery);

  return {
    totalPets,
    upcomingReminders: alerts.map(toDashboardReminder),
  };
};