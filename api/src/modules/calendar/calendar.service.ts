import { getCareEvents } from '../events/events.service.js';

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

export const getCalendar = async (
  userId: string,
  query: CalendarQuery
): Promise<CalendarEvent[]> => {
  const { startDate, endDate, petId, type } = query;

  const events = await getCareEvents(userId, {
    from: `${startDate}T00:00:00.000Z`,
    to: `${endDate}T23:59:59.999Z`,
    petId,
  });

  return events
    .map((event): CalendarEvent => ({
      ...event,
      type: getCalendarEventType(event.category),
      date: event.dueDate,
    }))
    .filter((event) => !type || event.type === type)
    .sort((a, b) => a.date.localeCompare(b.date));
};
