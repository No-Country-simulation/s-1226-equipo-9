import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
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

export function useCareAlerts() {
  const userId = useAuthStore((state) => state.user?.id);

  return useQuery({
    queryKey: [...CARE_EVENTS_QUERY_KEY, userId, 'alerts'],
    queryFn: () => reminderService.getAlerts(),
  });
}
