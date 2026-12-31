import { ChevronRight } from 'lucide-react';
import type { CareEvent } from '@/types/api';
import { formatTime } from '@/utils/formatters';
import { CARE_EVENT_CATEGORIES } from '../constants/careEvent.constants';
import { CategoryIcon } from './CategoryIcon';

interface EventItemProps {
  event: CareEvent;
  /** Primera línea: la mascota o la fecha, según la lista. */
  heading: string;
  onOpen: () => void;
}

export function EventItem({ event, heading, onOpen }: EventItemProps) {
  const { category, title, allDay, dueDate, metadata } = event;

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
          <span className="block font-semibold">{heading}</span>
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
