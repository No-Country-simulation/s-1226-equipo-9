import type { Appointment, Pet } from '@/types/api';
import { Badge } from '@/components/ui';
import { formatRelativeDay, formatTime } from '@/utils/formatters';
import {
  APPOINTMENT_STATUS_LABELS,
  APPOINTMENT_STATUS_VARIANTS,
} from '../constants/appointment.constants';
import { isActive, isOverdue } from '../utils/appointmentStatus';
import { AppointmentDay } from './AppointmentDay';
import { PetAvatar } from './PetAvatar';

interface AppointmentSummaryProps {
  appointment: Appointment;
  /** Datos completos de la mascota, para mostrar su foto o especie. */
  pet?: Pet;
}

export function AppointmentSummary({
  appointment,
  pet,
}: AppointmentSummaryProps) {
  const { status, title, scheduledAt } = appointment;
  const active = isActive(appointment);
  const overdue = isOverdue(appointment);
  const dayTone = overdue
    ? 'bg-alert-soft text-alert-foreground'
    : active
      ? 'bg-primary-soft text-accent-foreground'
      : 'bg-muted text-foreground';

  return (
    <div className="flex items-center gap-4">
      <AppointmentDay scheduledAt={scheduledAt} className={dayTone} />
      <PetAvatar pet={pet} />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h3 className="text-xl leading-tight font-bold wrap-anywhere">
            {appointment.pet.name}
          </h3>
          <Badge variant={APPOINTMENT_STATUS_VARIANTS[status]}>
            {APPOINTMENT_STATUS_LABELS[status]}
          </Badge>
        </div>
        <p className="wrap-anywhere">{title}</p>
        <p className="text-sm">
          <span className="font-semibold">{formatTime(scheduledAt)} h</span>
          {active && (
            <span
              className={overdue ? 'font-semibold text-alert-foreground' : ''}
            >
              {overdue && ' · Vencido'}
              {` · ${formatRelativeDay(scheduledAt)}`}
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
