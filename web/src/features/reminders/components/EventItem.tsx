import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import type { CareEvent } from '@/types/api';
import { CARE_EVENT_CATEGORIES } from '../constants/careEvent.constants';
import { CategoryIcon } from './CategoryIcon';
import { EventTime } from './EventTime';

interface EventItemProps {
  event: CareEvent;
  /** Dato principal: la mascota, el evento o la fecha, según la lista. */
  heading: string;
  /** Segunda línea. Por defecto, "Vacuna: Rabia". */
  detail?: string;
  badge?: ReactNode;
  onOpen: () => void;
}

export function EventItem({
  event,
  heading,
  detail,
  badge,
  onOpen,
}: EventItemProps) {
  const { category, title, allDay, dueDate, metadata } = event;
  const { label } = CARE_EVENT_CATEGORIES[category];

  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        data-testid="calendar-event"
        className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-border p-3 text-left transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <CategoryIcon category={category} />
        <span className="min-w-0 flex-1 wrap-anywhere">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-lg leading-snug font-bold">{heading}</span>
            {badge}
          </span>
          <span className="block text-sm">
            {detail ?? `${label}: ${title}`}
          </span>
          {metadata.professional && (
            <span className="block text-sm text-muted-foreground">
              {metadata.professional.name}
            </span>
          )}
        </span>
        {!allDay && <EventTime dueDate={dueDate} className="text-lg" />}
        <ChevronRight
          className="size-5 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
      </button>
    </li>
  );
}
