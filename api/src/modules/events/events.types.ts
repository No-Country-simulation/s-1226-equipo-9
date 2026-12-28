export type CareEventCategory =
  | 'VACCINE'
  | 'DEWORMING'
  | 'VET_FOLLOW_UP'
  | 'APPOINTMENT'
  | 'NUTRITION';

export type CareEventSource =
  | 'HEALTH_RECORD'
  | 'APPOINTMENT'
  | 'NUTRITION_PLAN';

export interface CareEvent {
  id: string;
  category: CareEventCategory;
  source: CareEventSource;
  sourceId: string;
  petId: string;
  petName: string;
  title: string;
  description: string | null;
  dueDate: string;
  allDay: boolean;
  isRecurring: boolean;
  status: string | null;
  metadata: Record<string, unknown>;
}

export type AlertStatus = 'OVERDUE' | 'UPCOMING';

export type AlertUrgency = 'HIGH' | 'MEDIUM' | 'LOW';

export interface CareAlert extends CareEvent {
  alertId: string;
  alertStatus: AlertStatus;
  isOverdue: boolean;
  urgency: AlertUrgency;
  daysUntilDue: number;
}