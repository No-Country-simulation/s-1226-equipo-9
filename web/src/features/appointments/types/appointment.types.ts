import type {
  Appointment,
  AppointmentStatus,
  VisitReason,
} from '@/types/api';

export interface CreateAppointmentPayload
  extends Pick<Appointment, 'petId' | 'title' | 'scheduledAt'> {
  professionalId?: string | null;
  notes?: string | null;
}

/**
 * Solo se envían los campos modificados: la API rechaza un `scheduledAt`
 * pasado, así que incluirlo sin cambios impediría editar un turno vencido.
 */
export type UpdateAppointmentPayload = Partial<CreateAppointmentPayload>;

export interface AppointmentVisitPayload {
  title: string;
  visitReason: VisitReason;
  /** YYYY-MM-DD en hora local. Si se omite, la API usa el día en UTC. */
  appliedDate: string;
  notes: string | null;
}

export type UpdateAppointmentStatusPayload =
  | { status: 'CANCELLED' }
  | { status: 'RESCHEDULED'; scheduledAt: string }
  | {
      status: 'COMPLETED';
      createHealthRecord?: boolean;
      healthRecord?: AppointmentVisitPayload;
    };

export type AppointmentAction =
  | 'EDIT'
  | 'COMPLETE'
  | 'RESCHEDULE'
  | 'CANCEL';

/** Acción abierta sobre un turno del listado. */
export interface AppointmentDialog {
  action: AppointmentAction;
  appointment: Appointment;
}

/** Agrupa los estados de la API en las vistas del listado. */
export type AppointmentView = 'ACTIVE' | Extract<
  AppointmentStatus,
  'COMPLETED' | 'CANCELLED'
>;
