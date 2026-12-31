import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { addDays, getToday } from '@/utils/calendar';
import { reminderService } from '../services/reminderService';

/** Los cambios en los turnos y en el historial invalidan esta clave. */
const CARE_EVENTS_QUERY_KEY = ['care-events'] as const;

export function useCalendarEvents(startDate: string, endDate: string) {
  const userId = useAuthStore((state) => state.user?.id);

  return useQuery({
    queryKey: [
      ...CARE_EVENTS_QUERY_KEY,
      userId,
      'calendar',
      startDate,
      endDate,
    ],
    queryFn: () => reminderService.getCalendar(startDate, endDate),
  });
}

const UPCOMING_DAYS = 30;

/** Turnos, refuerzos y controles de una mascota; las comidas son diarias. */
export function useUpcomingPetEvents(petId: string) {
  const [now] = useState(() => new Date().toISOString());
  const [today] = useState(getToday);
  const { data, ...query } = useCalendarEvents(
    today,
    addDays(today, UPCOMING_DAYS),
  );

  return {
    ...query,
    events: data?.filter(
      (event) =>
        event.petId === petId &&
        event.category !== 'NUTRITION' &&
        // Un turno de hoy cuya hora ya pasó no es próximo.
        (event.allDay || event.dueDate >= now),
    ),
  };
}

export function useCareAlerts() {
  const userId = useAuthStore((state) => state.user?.id);

  return useQuery({
    queryKey: [...CARE_EVENTS_QUERY_KEY, userId, 'alerts'],
    queryFn: () => reminderService.getAlerts(),
  });
}
