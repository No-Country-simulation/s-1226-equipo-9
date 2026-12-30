import { ChevronRight } from 'lucide-react';
import { AppointmentDetailModal } from '@/features/appointments/components/AppointmentDetailModal';
import type { CareEvent } from '@/types/api';
import { formatLongDate, formatPortion, formatTime } from '@/utils/formatters';
import { CARE_EVENT_CATEGORIES } from '../constants/careEvent.constants';
import { useCareItemDetail } from '../hooks/useCareItemDetail';
import { groupMeals, type Meal } from '../utils/careEvents';
import { CategoryIcon } from './CategoryIcon';

interface EventItemProps {
  event: CareEvent;
  onOpen: () => void;
}

function EventItem({ event, onOpen }: EventItemProps) {
  const { category, petName, title, allDay, dueDate, metadata } = event;

  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        data-testid="calendar-event"
        className="flex w-full cursor-pointer items-start gap-3 rounded-xl border border-border p-3 text-left transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <CategoryIcon category={category} />
        <span className="min-w-0 flex-1 wrap-anywhere">
          <span className="block font-semibold">{petName}</span>
          <span className="block text-sm">
            {CARE_EVENT_CATEGORIES[category].label}: {title}
          </span>
          {metadata.professional && (
            <span className="block text-sm text-muted-foreground">
              {metadata.professional.name}
            </span>
          )}
        </span>
        {!allDay && (
          <time dateTime={dueDate} className="shrink-0 text-sm font-semibold">
            {formatTime(dueDate)} h
          </time>
        )}
        <ChevronRight
          className="size-5 shrink-0 self-center text-muted-foreground"
          aria-hidden="true"
        />
      </button>
    </li>
  );
}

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
}

export function DayEvents({ day, events }: DayEventsProps) {
  const { appointmentId, openItem, closeDetail } = useCareItemDetail();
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
