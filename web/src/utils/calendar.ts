import { toDateInputValue } from './formatters';

/** Los días se representan como "YYYY-MM-DD" en hora local. */
export const parseDay = (day: string): Date => new Date(`${day}T00:00:00`);

export const getToday = (): string => toDateInputValue(new Date());

export function addDays(day: string, amount: number): string {
  const date = parseDay(day);
  date.setDate(date.getDate() + amount);
  return toDateInputValue(date);
}

/** Primer día del mes que está a `amount` meses de distancia. */
export function getMonthStart(day: string, amount = 0): string {
  const date = parseDay(day);
  return toDateInputValue(
    new Date(date.getFullYear(), date.getMonth() + amount, 1),
  );
}

const WEEKS_SHOWN = 6;

/**
 * Semanas de lunes a domingo. Siempre son seis, completadas con días de los
 * meses vecinos, para que el calendario mida lo mismo todos los meses.
 */
export function getMonthWeeks(day: string): string[][] {
  const start = getMonthStart(day);
  const firstShown = addDays(start, -((parseDay(start).getDay() + 6) % 7));

  return Array.from({ length: WEEKS_SHOWN }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) =>
      addDays(firstShown, week * 7 + weekday),
    ),
  );
}
