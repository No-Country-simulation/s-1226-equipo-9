import { AppointmentDetailModal } from '@/features/appointments/components/AppointmentDetailModal';
import type { CareEvent } from '@/types/api';
import { formatLongDate, formatPortion } from '@/utils/formatters';
import { useCareItemDetail } from '../hooks/useCareItemDetail';
import { groupMeals, type Meal } from '../utils/careEvents';
import { CategoryIcon } from './CategoryIcon';
import { EventItem } from './EventItem';

function MealItem({ meal }: { meal: Meal }) {
  return (
    <li data-testid="calendar-meal" className="flex items-start gap-3 px-3">
      <CategoryIcon category="NUTRITION" />
      <div className="min-w-0 text-sm wrap-anywhere">
        <p>
          <span className="font-semibold">{meal.petName}</span>{' '}
          {meal.times.join(' · ')} h
        </p>
        <p className="text-muted-foreground">
          {meal.food}
          {meal.portionGrams ? ` (${formatPortion(meal.portionGrams)})` : ''}
        </p>
      </div>
    </li>
  );
}

interface DayEventsProps {
  day: string;
  events: CareEvent[];
  onOpenHealth?: () => void;
}

export function DayEvents({ day, events, onOpenHealth }: DayEventsProps) {
  const { appointmentId, openItem, closeDetail } =
    useCareItemDetail(onOpenHealth);
  const careEvents = events.filter(({ category }) => category !== 'NUTRITION');
  const meals = groupMeals(
    events.filter(({ category }) => category === 'NUTRITION'),
  );

  return (
    <>
      <h2 className="font-bold" aria-live="polite">
        {formatLongDate(`${day}T00:00:00`)}
      </h2>

      {careEvents.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {careEvents.map((event) => (
            <EventItem
              key={event.id}
              event={event}
              heading={event.petName}
              onOpen={() => openItem(event)}
            />
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">
          No hay turnos, vacunas, controles ni desparasitaciones este día.
        </p>
      )}

      {meals.length > 0 && (
        <div className="flex flex-col gap-2.5 border-t border-border pt-3">
          <h3 className="text-sm font-semibold">Comidas del día</h3>
          <ul className="flex flex-col gap-2.5">
            {meals.map((meal) => (
              <MealItem key={meal.id} meal={meal} />
            ))}
          </ul>
        </div>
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
