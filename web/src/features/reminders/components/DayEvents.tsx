import { AppointmentDetailModal } from '@/features/appointments/components/AppointmentDetailModal';
import type { CareEvent } from '@/types/api';
import { formatLongDate, formatRelativeDay } from '@/utils/formatters';
import { CARE_EVENT_CATEGORIES } from '../constants/careEvent.constants';
import { useCareItemDetail } from '../hooks/useCareItemDetail';
import { DayMeals } from './DayMeals';
import { EventItem } from './EventItem';

interface DayEventsProps {
  day: string;
  events: CareEvent[];
  /** En el perfil de una mascota no hace falta repetir su nombre. */
  isSinglePet: boolean;
  onOpenHealth?: () => void;
}

export function DayEvents({
  day,
  events,
  isSinglePet,
  onOpenHealth,
}: DayEventsProps) {
  const { appointmentId, openItem, closeDetail } =
    useCareItemDetail(onOpenHealth);
  const careEvents = events.filter(({ category }) => category !== 'NUTRITION');
  const meals = events
    .filter(({ category }) => category === 'NUTRITION')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const date = `${day}T00:00:00`;

  return (
    <>
      <div aria-live="polite">
        <h2 className="text-xl leading-tight font-bold">
          {formatLongDate(date)}
        </h2>
        <p className="text-sm font-medium text-accent-foreground">
          {formatRelativeDay(date)}
        </p>
      </div>

      {careEvents.length > 0 && (
        <ul className="flex flex-col gap-2">
          {careEvents.map((event) => (
            <EventItem
              key={event.id}
              event={event}
              heading={isSinglePet ? event.title : event.petName}
              detail={
                isSinglePet
                  ? CARE_EVENT_CATEGORIES[event.category].label
                  : undefined
              }
              onOpen={() => openItem(event)}
            />
          ))}
        </ul>
      )}

      {meals.length > 0 && <DayMeals meals={meals} isSinglePet={isSinglePet} />}

      {careEvents.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Sin turnos ni cuidados este día.
        </p>
      )}

      {appointmentId && (
        <AppointmentDetailModal
          appointmentId={appointmentId}
          onClose={closeDetail}
        />
      )}
    </>
  );
}
