import {
  CalendarClock,
  ClipboardCheck,
  MapPin,
  PawPrint,
  Pencil,
  Phone,
  Stethoscope,
} from 'lucide-react';
import type { Appointment, AppointmentProfessional } from '@/types/api';
import { Badge, Button } from '@/components/ui';
import { formatDateTime } from '@/utils/formatters';
import {
  APPOINTMENT_STATUS_LABELS,
  APPOINTMENT_STATUS_VARIANTS,
} from '../constants/appointment.constants';
import type {
  AppointmentAction,
  AppointmentDialog,
} from '../types/appointment.types';

interface AppointmentCardProps {
  appointment: Appointment;
  onAction: (dialog: AppointmentDialog) => void;
}

interface ProfessionalInfoProps {
  professional: AppointmentProfessional;
  isRemoved: boolean;
}

function ProfessionalInfo({ professional, isRemoved }: ProfessionalInfoProps) {
  return (
    <div
      data-testid="appointment-professional"
      className="flex flex-col gap-1.5 border-t border-border pt-3 text-sm wrap-anywhere"
    >
      <p className="flex items-start gap-1.5 font-medium">
        <Stethoscope
          className="mt-0.5 size-4 shrink-0 text-primary"
          aria-hidden="true"
        />
        {professional.name}
      </p>
      <a
        href={`tel:${professional.phone.replace(/[^+\d]/g, '')}`}
        className="flex items-start gap-1.5 self-start rounded-md text-muted-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Phone className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        {professional.phone}
      </a>
      <p className="flex items-start gap-1.5 text-muted-foreground">
        <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        {professional.address}
      </p>
      {isRemoved && (
        <p className="text-xs text-muted-foreground">
          Ya no está en tu lista de profesionales.
        </p>
      )}
    </div>
  );
}

/** La API solo permite modificar turnos pendientes o reprogramados. */
const isActive = ({ status }: Appointment): boolean =>
  status === 'PENDING' || status === 'RESCHEDULED';

const isOverdue = (appointment: Appointment): boolean =>
  isActive(appointment) &&
  new Date(appointment.scheduledAt).getTime() < Date.now();

function CardHeader({ appointment, onAction }: AppointmentCardProps) {
  const { status, title, pet } = appointment;

  return (
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={APPOINTMENT_STATUS_VARIANTS[status]}>
            {APPOINTMENT_STATUS_LABELS[status]}
          </Badge>
          {isOverdue(appointment) && <Badge variant="danger">Vencido</Badge>}
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <PawPrint className="size-3.5 shrink-0" aria-hidden="true" />
            {pet.name}
          </span>
        </div>
        <h3 className="mt-1.5 font-semibold wrap-anywhere">{title}</h3>
      </div>

      {isActive(appointment) && (
        <button
          type="button"
          onClick={() => onAction({ action: 'EDIT', appointment })}
          aria-label={`Editar ${title}`}
          className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Pencil className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function CardActions({ appointment, onAction }: AppointmentCardProps) {
  const open = (action: AppointmentAction) => () =>
    onAction({ action, appointment });

  return (
    <div className="mt-auto flex flex-wrap gap-2 border-t border-border pt-3">
      <Button
        size="sm"
        onClick={open('COMPLETE')}
        aria-label={`Completar ${appointment.title}`}
      >
        Completar
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={open('RESCHEDULE')}
        aria-label={`Reprogramar ${appointment.title}`}
      >
        Reprogramar
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={open('CANCEL')}
        aria-label={`Cancelar turno ${appointment.title}`}
      >
        Cancelar turno
      </Button>
    </div>
  );
}

export function AppointmentCard({
  appointment,
  onAction,
}: AppointmentCardProps) {
  const { scheduledAt } = appointment;
  const professional =
    appointment.professional ?? appointment.professionalSnapshot;

  return (
    <li
      data-testid="appointment-card"
      className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4"
    >
      <CardHeader appointment={appointment} onAction={onAction} />

      <p className="flex items-center gap-1.5 text-sm">
        <CalendarClock
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
        <time dateTime={scheduledAt}>{formatDateTime(scheduledAt)}</time>
      </p>

      {appointment.notes && (
        <p className="rounded-xl bg-muted px-3 py-2.5 text-sm whitespace-pre-line text-muted-foreground wrap-anywhere">
          {appointment.notes}
        </p>
      )}

      {professional && (
        <ProfessionalInfo
          professional={professional}
          isRemoved={!appointment.professional}
        />
      )}

      {appointment.healthRecordId && (
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <ClipboardCheck className="size-4 shrink-0" aria-hidden="true" />
          Visita registrada en el historial de salud
        </p>
      )}

      {isActive(appointment) && (
        <CardActions appointment={appointment} onAction={onAction} />
      )}
    </li>
  );
}
