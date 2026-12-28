import { formatDayParts, formatLongDate } from '@/utils/formatters';

interface AppointmentDayProps {
  scheduledAt: string;
  className: string;
}

/** Día del turno en formato de hoja de calendario. */
export function AppointmentDay({ scheduledAt, className }: AppointmentDayProps) {
  const { weekday, day, month } = formatDayParts(scheduledAt);

  return (
    <time
      dateTime={scheduledAt}
      className={`flex w-20 shrink-0 flex-col items-center justify-center rounded-xl px-1 py-2 text-sm leading-tight font-semibold lg:w-24 ${className}`}
    >
      <span className="sr-only">{formatLongDate(scheduledAt)}</span>
      <span aria-hidden="true" className="capitalize">
        {weekday}
      </span>
      <span aria-hidden="true" className="text-3xl leading-none font-bold">
        {day}
      </span>
      <span aria-hidden="true">{month}</span>
    </time>
  );
}
