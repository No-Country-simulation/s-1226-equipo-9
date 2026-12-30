import { useState } from 'react';
import { Check, Pencil } from 'lucide-react';
import type { Appointment } from '@/types/api';
import { Button, Modal } from '@/components/ui';
import { Skeleton } from '@/components/ui/Skeleton';
import { usePetStore } from '@/store/petStore';
import { useAppointments } from '../hooks/useAppointments';
import type { AppointmentAction } from '../types/appointment.types';
import { isActive } from '../utils/appointmentStatus';
import { AppointmentActionDialog } from './AppointmentActionDialog';
import { AppointmentDetails } from './AppointmentDetails';
import { AppointmentSummary } from './AppointmentSummary';

interface DetailActionsProps {
  onAction: (action: AppointmentAction) => void;
}

function DetailActions({ onAction }: DetailActionsProps) {
  return (
    <div className="flex flex-col gap-2 border-t border-border pt-4">
      <div className="flex items-center gap-2">
        <Button className="h-10 flex-1 px-2!" onClick={() => onAction('COMPLETE')}>
          <Check className="size-4" aria-hidden="true" />
          Completar
        </Button>
        <Button
          variant="outline"
          className="h-10 flex-1 px-2!"
          onClick={() => onAction('RESCHEDULE')}
        >
          Reprogramar
        </Button>
        <button
          type="button"
          onClick={() => onAction('EDIT')}
          aria-label="Editar turno"
          title="Editar"
          className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Pencil className="size-4.5" aria-hidden="true" />
        </button>
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="self-center text-destructive!"
        onClick={() => onAction('CANCEL')}
      >
        Cancelar turno
      </Button>
    </div>
  );
}

interface DetailContentProps extends DetailActionsProps {
  appointment?: Appointment;
  isPending: boolean;
  errorMessage?: string;
  onRetry: () => void;
}

function DetailContent({
  appointment,
  isPending,
  errorMessage,
  onRetry,
  onAction,
}: DetailContentProps) {
  const pet = usePetStore((state) =>
    state.pets.find(({ id }) => id === appointment?.petId),
  );

  if (isPending) {
    return (
      <div role="status" aria-label="Cargando turno">
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    );
  }
  if (!appointment) {
    return (
      <div role="alert" className="flex flex-col items-start gap-3 text-sm">
        <p>{errorMessage ?? 'Este turno ya no está disponible.'}</p>
        {errorMessage && (
          <Button variant="outline" onClick={onRetry}>
            Reintentar
          </Button>
        )}
      </div>
    );
  }
  return (
    <div data-testid="appointment-detail" className="flex flex-col gap-4">
      <AppointmentSummary appointment={appointment} pet={pet} />
      <AppointmentDetails appointment={appointment} />
      {isActive(appointment) && <DetailActions onAction={onAction} />}
    </div>
  );
}

interface AppointmentDetailModalProps {
  appointmentId: string;
  onClose: () => void;
}

/** Detalle que se abre desde el calendario, los recordatorios y los avisos. */
export function AppointmentDetailModal({
  appointmentId,
  onClose,
}: AppointmentDetailModalProps) {
  const [action, setAction] = useState<AppointmentAction | null>(null);
  const { data, isFetching, error, refetch } = useAppointments();
  const appointment = data?.find(({ id }) => id === appointmentId);
  // Un turno recién creado puede faltar en la caché: se espera la respuesta.
  const isPending = !appointment && isFetching;

  // Al cerrar la acción se vuelve al detalle, ya con los datos actualizados.
  if (action && appointment) {
    return (
      <AppointmentActionDialog
        dialog={{ action, appointment }}
        onClose={() => setAction(null)}
      />
    );
  }

  return (
    <Modal isOpen onClose={onClose} title="Detalle del turno">
      <DetailContent
        appointment={appointment}
        isPending={isPending}
        errorMessage={error?.message}
        onRetry={() => void refetch()}
        onAction={setAction}
      />
    </Modal>
  );
}
