import { Badge, Button } from '@/components/ui';
import { Skeleton } from '@/components/ui/Skeleton';
import { AppointmentDetailModal } from '@/features/appointments/components/AppointmentDetailModal';
import {
  formatLongDate,
  formatRelativeDay,
  getDaysUntil,
} from '@/utils/formatters';
import { useUpcomingPetEvents } from '../hooks/useCareEvents';
import { useCareItemDetail } from '../hooks/useCareItemDetail';
import { getEventDay } from '../utils/careEvents';
import { CareCalendar } from './CareCalendar';
import { EventItem } from './EventItem';

/** Desde esta cercanía el evento se marca en ámbar, como en Salud. */
const SOON_DAYS = 7;

interface PetCalendarProps {
  petId: string;
  petName: string;
  /** Muestra el historial de salud, origen de vacunas y controles. */
  onOpenHealth: () => void;
}

function UpcomingEvents({ petId, petName, onOpenHealth }: PetCalendarProps) {
  const { events, isPending, error, refetch } = useUpcomingPetEvents(petId);
  const { appointmentId, openItem, closeDetail } =
    useCareItemDetail(onOpenHealth);

  if (isPending) {
    return (
      <div role="status" aria-label="Cargando próximos eventos">
        <Skeleton className="h-18 w-full rounded-xl" />
      </div>
    );
  }
  if (!events) {
    return (
      <div role="alert" className="flex flex-col items-start gap-3 text-sm">
        <p>No se pudieron cargar los próximos eventos. {error?.message}</p>
        <Button variant="outline" onClick={() => void refetch()}>
          Reintentar
        </Button>
      </div>
    );
  }
  if (events.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {petName} no tiene turnos, refuerzos ni controles en los próximos 30
        días.
      </p>
    );
  }

  return (
    <>
      <ul className="grid gap-2 lg:grid-cols-2">
        {events.map((event) => {
          const eventDay = getEventDay(event);
          const day = `${eventDay}T00:00:00`;
          const isSoon = getDaysUntil(eventDay) <= SOON_DAYS;
          return (
            <EventItem
              key={event.id}
              event={event}
              heading={formatLongDate(day)}
              badge={
                <Badge variant={isSoon ? 'alert' : 'default'}>
                  {formatRelativeDay(day)}
                </Badge>
              }
              onOpen={() => openItem(event)}
            />
          );
        })}
      </ul>
      {appointmentId && (
        <AppointmentDetailModal
          appointmentId={appointmentId}
          onClose={closeDetail}
        />
      )}
    </>
  );
}

/** Calendario de una sola mascota, con sus próximos eventos. */
export function PetCalendar(props: PetCalendarProps) {
  return (
    <div data-testid="pet-calendar" className="flex flex-col gap-4">
      <CareCalendar petId={props.petId} onOpenHealth={props.onOpenHealth} />
      <section
        aria-labelledby="pet-upcoming-events"
        className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4"
      >
        <h2 id="pet-upcoming-events" className="text-lg font-bold">
          Próximos 30 días
        </h2>
        <UpcomingEvents {...props} />
      </section>
    </div>
  );
}
