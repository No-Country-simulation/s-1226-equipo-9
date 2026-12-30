import type { CareEvent } from '@/types/api';
import { formatTime, toDateInputValue } from '@/utils/formatters';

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

export interface Meal {
  id: string;
  petName: string;
  food: string;
  portionGrams?: number | null;
  times: string[];
}

/** Une las tomas de un mismo plan en una sola fila con todos sus horarios. */
export function groupMeals(events: CareEvent[]): Meal[] {
  const meals = new Map<string, Meal>();
  for (const event of events) {
    const time = formatTime(event.dueDate);
    const meal = meals.get(event.sourceId);
    if (meal) {
      meal.times.push(time);
      continue;
    }
    meals.set(event.sourceId, {
      id: event.sourceId,
      petName: event.petName,
      food: event.metadata.foodDescription ?? event.title,
      portionGrams: event.metadata.portionGrams,
      times: [time],
    });
  }
  return [...meals.values()];
}
