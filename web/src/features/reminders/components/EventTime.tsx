import { formatTime } from '@/utils/formatters';

interface EventTimeProps {
  dueDate: string;
  className: string;
}

/** Hora destacada, con la "h" en segundo plano. */
export function EventTime({ dueDate, className }: EventTimeProps) {
  return (
    <time
      dateTime={dueDate}
      className={`shrink-0 leading-tight font-bold tabular-nums ${className}`}
    >
      {formatTime(dueDate)} <span className="text-xs font-medium">h</span>
    </time>
  );
}
