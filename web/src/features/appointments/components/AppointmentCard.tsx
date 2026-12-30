import { Check, Pencil } from 'lucide-react';
import type { Appointment, Pet } from '@/types/api';
import { Button } from '@/components/ui';
import type {
  AppointmentAction,
  AppointmentDialog,
} from '../types/appointment.types';
import { isActive } from '../utils/appointmentStatus';
import { AppointmentDetails } from './AppointmentDetails';
import { AppointmentMoreMenu } from './AppointmentMoreMenu';
import { AppointmentSummary } from './AppointmentSummary';

interface AppointmentCardProps {
  appointment: Appointment;
  /** Datos completos de la mascota, para mostrar su foto o especie. */
  pet?: Pet;
  onAction: (dialog: AppointmentDialog) => void;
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
      <AppointmentSummary appointment={appointment} pet={pet} />
      <AppointmentDetails appointment={appointment} />
      {isActive(appointment) && (
        <CardActions appointment={appointment} onAction={onAction} />
      )}
    </li>
  );
}
