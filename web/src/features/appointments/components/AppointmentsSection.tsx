import { AlertTriangle, CalendarClock } from 'lucide-react';
import { Button, EmptyState } from '@/components/ui';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAppointmentsSection } from '../hooks/useAppointmentsSection';
import type { AppointmentDialog } from '../types/appointment.types';
import { AddAppointmentButton } from './AddAppointmentButton';
import { AppointmentCard } from './AppointmentCard';
import { AppointmentFilters } from './AppointmentFilters';
import { AppointmentFormModal } from './AppointmentFormModal';
import { CancelAppointmentDialog } from './CancelAppointmentDialog';
import { CompleteAppointmentModal } from './CompleteAppointmentModal';
import { NoPetsState } from './NoPetsState';
import { RescheduleAppointmentModal } from './RescheduleAppointmentModal';

function AppointmentsLoading() {
  return (
    <div
      role="status"
      aria-label="Cargando turnos"
      className="grid gap-3"
    >
      <Skeleton className="h-28 w-full rounded-2xl" />
      <Skeleton className="h-28 w-full rounded-2xl" />
    </div>
  );
}

interface AppointmentsErrorProps {
  message: string;
  onRetry: () => void;
}

function AppointmentsError({ message, onRetry }: AppointmentsErrorProps) {
  return (
    <div role="alert">
      <EmptyState
        icon={<AlertTriangle className="size-6 text-destructive" />}
        title="No se pudieron cargar los turnos"
        description={message}
        action={
          <Button variant="outline" onClick={onRetry}>
            Reintentar
          </Button>
        }
      />
    </div>
  );
}

interface ActiveDialogProps {
  dialog: AppointmentDialog;
  onClose: () => void;
}

function ActiveDialog({ dialog, onClose }: ActiveDialogProps) {
  const props = { appointment: dialog.appointment, onClose };

  if (dialog.action === 'EDIT') return <AppointmentFormModal {...props} />;
  if (dialog.action === 'COMPLETE') {
    return <CompleteAppointmentModal {...props} />;
  }
  if (dialog.action === 'RESCHEDULE') {
    return <RescheduleAppointmentModal {...props} />;
  }
  return <CancelAppointmentDialog {...props} />;
}

function AppointmentsContent() {
  const section = useAppointmentsSection();
  const { appointments, currentView, petId } = section;
  const selectedPet = section.pets.find(({ id }) => id === petId);

  if (section.isPending) return <AppointmentsLoading />;
  if (!appointments) {
    return (
      <AppointmentsError
        message={section.error?.message ?? 'Intenta nuevamente en unos minutos.'}
        onRetry={() => void section.refetch()}
      />
    );
  }
  if (section.isEmpty && section.hasNoPets) return <NoPetsState />;
  if (section.isEmpty) {
    return (
      <EmptyState
        icon={<CalendarClock className="size-6" />}
        title="Aún no tienes turnos"
        description="Usa «Agregar turno» para guardar la próxima visita al veterinario."
      />
    );
  }

  return (
    <>
      <AppointmentFilters
        view={currentView.value}
        onViewChange={section.setView}
        pets={section.pets}
        petId={petId}
        onPetChange={section.setPetId}
      />

      {appointments.length === 0 ? (
        <EmptyState
          icon={<CalendarClock className="size-6" />}
          title={`${selectedPet ? `${selectedPet.name} no tiene` : 'No tienes'} turnos ${currentView.label.toLowerCase()}`}
          description={currentView.emptyDescription}
          action={
            selectedPet && (
              <Button variant="outline" onClick={() => section.setPetId('')}>
                Ver todas las mascotas
              </Button>
            )
          }
        />
      ) : (
        <ul className="grid gap-3">
          {appointments.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              pet={section.pets.find(({ id }) => id === appointment.petId)}
              onAction={section.openDialog}
            />
          ))}
        </ul>
      )}

      {section.dialog && (
        <ActiveDialog dialog={section.dialog} onClose={section.closeDialog} />
      )}
    </>
  );
}

export function AppointmentsSection() {
  return (
    <section
      aria-labelledby="appointments-title"
      data-testid="appointments-section"
      className="flex flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="appointments-title" className="text-lg font-bold">
          Turnos veterinarios
        </h2>
        <AddAppointmentButton />
      </div>
      <AppointmentsContent />
    </section>
  );
}
