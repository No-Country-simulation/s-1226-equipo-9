import { Check, ClipboardCheck, Pencil } from 'lucide-react';
import type { Appointment, Pet } from '@/types/api';
import { Badge, Button } from '@/components/ui';
import { formatRelativeDay, formatTime } from '@/utils/formatters';
import {
  APPOINTMENT_STATUS_LABELS,
  APPOINTMENT_STATUS_VARIANTS,
} from '../constants/appointment.constants';
import type {
  AppointmentAction,
  AppointmentDialog,
} from '../types/appointment.types';
import { AppointmentDay } from './AppointmentDay';
import { AppointmentMoreMenu } from './AppointmentMoreMenu';
import { AppointmentProfessionalInfo } from './AppointmentProfessionalInfo';
import { PetAvatar } from './PetAvatar';

interface AppointmentCardProps {
  appointment: Appointment;
  /** Datos completos de la mascota, para mostrar su foto o especie. */
  pet?: Pet;
  onAction: (dialog: AppointmentDialog) => void;
}

/** La API solo permite modificar turnos pendientes o reprogramados. */
const isActive = ({ status }: Appointment): boolean =>
  status === 'PENDING' || status === 'RESCHEDULED';

const isOverdue = (appointment: Appointment): boolean =>
  isActive(appointment) &&
  new Date(appointment.scheduledAt).getTime() < Date.now();

function CardSummary({
  appointment,
  pet,
}: Pick<AppointmentCardProps, 'appointment' | 'pet'>) {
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

function CardDetails({ appointment }: { appointment: Appointment }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 text-sm wrap-anywhere">
      <AppointmentProfessionalInfo appointment={appointment} />
      {appointment.notes && (
        <p className="whitespace-pre-line">
          <span className="font-semibold">Notas: </span>
          {appointment.notes}
        </p>
      )}
      {appointment.healthRecordId && (
        <p className="flex items-start gap-2">
          <ClipboardCheck
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          Visita registrada en el historial de salud
        </p>
      )}
    </div>
  );
}

function CardActions({
  appointment,
  onAction,
}: Pick<AppointmentCardProps, 'appointment' | 'onAction'>) {
  const { title } = appointment;
  const open = (action: AppointmentAction) => () =>
    onAction({ action, appointment });

  return (
    <div className="flex items-center gap-1.5">
      <Button
        className="h-10 flex-1 sm:flex-none"
        onClick={open('COMPLETE')}
        aria-label={`Completar ${title}`}
      >
        <Check className="size-4" aria-hidden="true" />
        Completar
      </Button>
      <button
        type="button"
        onClick={open('EDIT')}
        aria-label={`Editar ${title}`}
        title="Editar"
        className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Pencil className="size-4.5" aria-hidden="true" />
      </button>
      <AppointmentMoreMenu
        title={title}
        onReschedule={open('RESCHEDULE')}
        onCancel={open('CANCEL')}
      />
    </div>
  );
}

export function AppointmentCard({
  appointment,
  pet,
  onAction,
}: AppointmentCardProps) {
  return (
    <li
      data-testid="appointment-card"
      className="grid gap-4 rounded-2xl border border-border bg-card p-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_auto] lg:items-center lg:gap-6"
    >
      <CardSummary appointment={appointment} pet={pet} />
      <CardDetails appointment={appointment} />
      {isActive(appointment) && (
        <CardActions appointment={appointment} onAction={onAction} />
      )}
    </li>
  );
}
