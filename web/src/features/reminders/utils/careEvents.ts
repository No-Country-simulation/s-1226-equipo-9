import type { CareEvent } from '@/types/api';
import { toDateInputValue } from '@/utils/formatters';

/** El backend la usa para ubicar cada evento en el día local correcto. */
export const getTimezone = (): string =>
  Intl.DateTimeFormat().resolvedOptions().timeZone;

/**
 * Día local del evento. Los de día completo llegan como medianoche UTC:
 * convertirlos a hora local los movería al día anterior.
 */
export const getEventDay = ({
  allDay,
  dueDate,
}: Pick<CareEvent, 'allDay' | 'dueDate'>): string =>
  allDay ? dueDate.slice(0, 10) : toDateInputValue(new Date(dueDate));

export function groupEventsByDay(
  events: CareEvent[],
): Map<string, CareEvent[]> {
  const groups = new Map<string, CareEvent[]>();
  for (const event of events) {
    const day = getEventDay(event);
    const group = groups.get(day);
    if (group) group.push(event);
    else groups.set(day, [event]);
  }
  return groups;
}

const isToday = (event: CareEvent): boolean =>
  getEventDay(event) === toDateInputValue(new Date());

const isPast = ({ dueDate }: CareEvent): boolean =>
  new Date(dueDate).getTime() < Date.now();

/** La hora ya pasó. No implica que la mascota haya comido. */
export const isPastMealToday = (meal: CareEvent): boolean =>
  isToday(meal) && isPast(meal);

/** Hora de la próxima comida de hoy; pueden coincidir varias mascotas. */
export const getNextMealDate = (meals: CareEvent[]): string | undefined =>
  meals.find((meal) => isToday(meal) && !isPast(meal))?.dueDate;
