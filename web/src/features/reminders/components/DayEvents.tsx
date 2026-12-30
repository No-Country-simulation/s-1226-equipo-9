import type { CareEvent } from '@/types/api';
import { formatLongDate, formatPortion, formatTime } from '@/utils/formatters';
import { CARE_EVENT_CATEGORIES } from '../constants/careEvent.constants';
import { groupMeals, type Meal } from '../utils/careEvents';

function CategoryIcon({ category }: Pick<CareEvent, 'category'>) {
  const { icon: Icon, tone } = CARE_EVENT_CATEGORIES[category];
  return (
    <span
      className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${tone}`}
    >
      <Icon className="size-4.5" aria-hidden="true" />
    </span>
  );
}

function EventItem({ event }: { event: CareEvent }) {
  const { category, petName, title, allDay, dueDate, metadata } = event;

  return (
    <li
      data-testid="calendar-event"
      className="flex items-start gap-3 rounded-xl border border-border p-3"
    >
      <CategoryIcon category={category} />
      <div className="min-w-0 flex-1 wrap-anywhere">
        <p className="font-semibold">{petName}</p>
        <p className="text-sm">
          {CARE_EVENT_CATEGORIES[category].label}: {title}
        </p>
        {metadata.professional && (
          <p className="text-sm text-muted-foreground">
            {metadata.professional.name}
          </p>
        )}
      </div>
      {!allDay && (
        <time dateTime={dueDate} className="shrink-0 text-sm font-semibold">
          {formatTime(dueDate)} h
        </time>
      )}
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
            <EventItem key={event.id} event={event} />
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
    </>
  );
}
