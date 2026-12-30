import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import type { CareNotification } from '@/types/api';
import { notificationService } from '../services/notificationService';

const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

/** Vencidas primero y, dentro de cada grupo, por fecha. */
const byPriority = (a: CareNotification, b: CareNotification): number =>
  Number(b.alertStatus === 'OVERDUE') - Number(a.alertStatus === 'OVERDUE') ||
  a.dueAt.localeCompare(b.dueAt);

/** Una comida por horario y por día taparía los avisos importantes. */
const selectRelevant = (notifications: CareNotification[]) =>
  notifications.filter(({ type }) => type !== 'NUTRITION').sort(byPriority);

export function useNotifications() {
  const userId = useAuthStore((state) => state.user?.id);
  const queryClient = useQueryClient();
  // Comparte el prefijo con el calendario: se actualizan juntos.
  const queryKey = ['care-events', userId, 'notifications'];

  const query = useQuery({
    queryKey,
    queryFn: () => notificationService.getAll(),
    select: selectRelevant,
    refetchInterval: REFRESH_INTERVAL_MS,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey });
  const markAsRead = useMutation({
    mutationFn: (id: string) => notificationService.markAsRead(id),
    onSuccess: refresh,
  });
  const markAllAsRead = useMutation({
    mutationFn: () => notificationService.markAllAsRead(),
    onSuccess: refresh,
  });

  return {
    ...query,
    unreadCount: query.data?.filter(({ readAt }) => !readAt).length ?? 0,
    markAsRead,
    markAllAsRead,
  };
}
