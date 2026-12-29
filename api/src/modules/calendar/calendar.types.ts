import type { z } from 'zod';

import type { calendarQuerySchema } from './calendar.validation.js';
import type { CareEvent } from '../events/events.types.js';

export type CalendarQuery = z.infer<typeof calendarQuerySchema>;

export type CalendarEventType = 'MEDICAL' | 'VETERINARY' | 'NUTRITION';

export interface CalendarEvent extends CareEvent {
  type: CalendarEventType;
  date: string;
}
