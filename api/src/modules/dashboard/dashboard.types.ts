import type {
  AlertStatus,
  AlertUrgency,
  CareAlert,
  CareEventCategory,
  CareEventSource,
} from '../events/events.types.js';

export interface DashboardProfessionalSummary {
  name: string;
  type: string;
  phone: string;
  address: string;
}

export interface DashboardReminder {
  id: string;
  alertId: string;
  eventId: string;
  sourceId: string;
  petId: string;
  petName: string;
  type: CareEventCategory;
  category: CareEventCategory;
  source: CareEventSource;
  title: string;
  description: string | null;
  dueDate: string;
  allDay: boolean;
  isRecurring: boolean;
  status: string | null;
  alertStatus: AlertStatus;
  isOverdue: boolean;
  urgency: AlertUrgency;
  daysUntilDue: number;
  professionalId: string | null;
  professional: DashboardProfessionalSummary | null;
  metadata: CareAlert['metadata'];
  actions: string[];
}

export interface DashboardSummary {
  totalPets: number;
  upcomingReminders: DashboardReminder[];
}