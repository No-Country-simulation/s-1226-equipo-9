import { useEffect, useRef, type KeyboardEvent } from 'react';
import type { CareEvent } from '@/types/api';
import { addDays, getMonthStart, parseDay } from '@/utils/calendar';
import {
  CARE_EVENT_CATEGORIES,
  MARKED_CATEGORIES,
} from '../constants/careEvent.constants';

const WEEKDAYS = [
  { short: 'L', name: 'Lunes' },
  { short: 'M', name: 'Martes' },
  { short: 'X', name: 'Miércoles' },
  { short: 'J', name: 'Jueves' },
  { short: 'V', name: 'Viernes' },
  { short: 'S', name: 'Sábado' },
  { short: 'D', name: 'Domingo' },
];

const DAY_OFFSET_BY_KEY: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

const getMarks = (events: CareEvent[]) =>
  MARKED_CATEGORIES.map((category) => ({
    category,
    count: events.filter((event) => event.category === category).length,
  })).filter(({ count }) => count > 0);

/** Ej. "31 de diciembre, Vacuna, Turno (2)". */
const getDayLabel = (day: string, marks: ReturnType<typeof getMarks>) =>
  [
    new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long' }).format(
      parseDay(day),
    ),
    ...marks.map(({ category, count }) => {
      const { label } = CARE_EVENT_CATEGORIES[category];
      return count > 1 ? `${label} (${count})` : label;
    }),
  ].join(', ');

interface DayButtonProps {
  day: string;
  events: CareEvent[];
  isToday: boolean;
  isOtherMonth: boolean;
  isSelected: boolean;
  onSelect: (day: string) => void;
}

function DayButton({
  day,
  events,
  isToday,
  isOtherMonth,
  isSelected,
  onSelect,
}: DayButtonProps) {
  const marks = getMarks(events);
  const tone = isSelected
    ? 'border-primary bg-primary font-semibold text-primary-foreground'
    : isToday
      ? 'border-primary font-semibold text-accent-foreground hover:bg-muted'
      : `border-transparent hover:bg-muted ${isOtherMonth ? 'text-muted-foreground' : ''}`;

  return (
    <button
      type="button"
      data-day={day}
      aria-label={getDayLabel(day, marks)}
      aria-pressed={isSelected}
      aria-current={isToday ? 'date' : undefined}
      // Un solo día recibe el foco con Tab; el resto se recorre con flechas.
      tabIndex={isSelected ? 0 : -1}
      onClick={() => onSelect(day)}
      className={`flex h-12 w-full cursor-pointer flex-col items-center gap-0.5 rounded-xl border pt-1 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 ${tone}`}
    >
      {parseDay(day).getDate()}
      <span className="flex gap-0.5" aria-hidden="true">
        {marks.map(({ category }) => {
          const { icon: Icon, tone: markTone } =
            CARE_EVENT_CATEGORIES[category];
          return (
            <span
              key={category}
              className={`flex size-4 items-center justify-center rounded-md sm:size-5 ${markTone}`}
            >
              <Icon className="size-3 sm:size-3.5" />
            </span>
          );
        })}
      </span>
    </button>
  );
}

interface CalendarMonthProps {
  today: string;
  weeks: string[][];
  selectedDay: string;
  eventsByDay: Map<string, CareEvent[]>;
  onSelectDay: (day: string) => void;
}

export function CalendarMonth({
  today,
  weeks,
  selectedDay,
  eventsByDay,
  onSelectDay,
}: CalendarMonthProps) {
  const tableRef = useRef<HTMLTableElement>(null);
  const shouldFocus = useRef(false);

  // Se espera al render: con las flechas se puede pasar a otro mes.
  useEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    tableRef.current
      ?.querySelector<HTMLButtonElement>(`[data-day="${selectedDay}"]`)
      ?.focus();
  }, [selectedDay]);

  const month = getMonthStart(selectedDay);

  const handleKeyDown = (event: KeyboardEvent) => {
    const offset = DAY_OFFSET_BY_KEY[event.key];
    if (!offset) return;
    event.preventDefault();
    shouldFocus.current = true;
    onSelectDay(addDays(selectedDay, offset));
  };

  return (
    <table
      ref={tableRef}
      onKeyDown={handleKeyDown}
      aria-labelledby="calendar-month"
      className="w-full table-fixed"
    >
      <thead>
        <tr>
          {WEEKDAYS.map(({ short, name }) => (
            <th
              key={name}
              scope="col"
              abbr={name}
              className="pb-1 text-xs font-medium text-muted-foreground"
            >
              {short}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week) => (
          <tr key={week[0]}>
            {week.map((day) => (
              <td key={day} className="p-0.5">
                <DayButton
                  day={day}
                  events={eventsByDay.get(day) ?? []}
                  isToday={day === today}
                  isOtherMonth={getMonthStart(day) !== month}
                  isSelected={day === selectedDay}
                  onSelect={onSelectDay}
                />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
