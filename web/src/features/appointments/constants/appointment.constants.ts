import type { AppointmentStatus, VisitReason } from '@/types/api';
import type { AppointmentView } from '../types/appointment.types';

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  PENDING: 'Pendiente',
  RESCHEDULED: 'Reprogramado',
  COMPLETED: 'Realizado',
  CANCELLED: 'Cancelado',
};

export const APPOINTMENT_STATUS_VARIANTS = {
  PENDING: 'default',
  RESCHEDULED: 'alert',
  COMPLETED: 'default',
  CANCELLED: 'outline',
} as const satisfies Record<AppointmentStatus, string>;

export const VISIT_REASON_OPTIONS: { id: VisitReason; name: string }[] = [
  { id: 'GENERAL', name: 'Consulta general' },
  { id: 'FOLLOW_UP', name: 'Seguimiento' },
  { id: 'SURGERY', name: 'Cirugía' },
  { id: 'URGENCY', name: 'Urgencia' },
];

interface AppointmentViewOption {
  value: AppointmentView;
  label: string;
  statuses: readonly AppointmentStatus[];
  emptyTitle: string;
}

export const APPOINTMENT_VIEWS: readonly AppointmentViewOption[] = [
  {
    value: 'ACTIVE',
    label: 'Pendientes',
    statuses: ['PENDING', 'RESCHEDULED'],
    emptyTitle: 'No hay turnos pendientes',
  },
  {
    value: 'COMPLETED',
    label: 'Realizados',
    statuses: ['COMPLETED'],
    emptyTitle: 'No hay turnos realizados',
  },
  {
    value: 'CANCELLED',
    label: 'Cancelados',
    statuses: ['CANCELLED'],
    emptyTitle: 'No hay turnos cancelados',
  },
];
