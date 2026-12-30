import type { Appointment } from '@/types/api';

/** La API solo permite modificar turnos pendientes o reprogramados. */
export const isActive = ({ status }: Appointment): boolean =>
  status === 'PENDING' || status === 'RESCHEDULED';

export const isOverdue = (appointment: Appointment): boolean =>
  isActive(appointment) &&
  new Date(appointment.scheduledAt).getTime() < Date.now();
