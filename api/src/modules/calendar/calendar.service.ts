import { getCareEvents } from '../events/events.service.js';
import { localDateTimeToUtc } from '../../utils/eventDates.js';

import type { CareEventCategory } from '../events/events.types.js';
import type {
  CalendarQuery,
  CalendarEvent,
  CalendarEventType,
} from './calendar.types.js';

const getCalendarEventType = (
  category: CareEventCategory
): CalendarEventType => {
  switch (category) {
    case 'APPOINTMENT':
      return 'VETERINARY';

    case 'NUTRITION':
      return 'NUTRITION';

    default:
      return 'MEDICAL';
  }
};

const getEventSortTime = (event: CalendarEvent, timezone: string): number =>
  event.allDay
    ? localDateTimeToUtc(event.date.slice(0, 10), '00:00', timezone).getTime()
    : Date.parse(event.date);

export const getCalendar = async (
  userId: string,
  query: CalendarQuery
): Promise<CalendarEvent[]> => {
  const { startDate, endDate, petId, type, timezone = 'UTC' } = query;

  const events = await getCareEvents(userId, {
    from: startDate,
    to: endDate,
    petId,
    timezone,
  });

  return events
    .map((event): CalendarEvent => ({
      ...event,
      type: getCalendarEventType(event.category),
      date: event.dueDate,
    }))
    .filter((event) => !type || event.type === type)
    .sort(
      (a, b) =>
        getEventSortTime(a, timezone) - getEventSortTime(b, timezone) ||
        a.id.localeCompare(b.id)
    );
};
