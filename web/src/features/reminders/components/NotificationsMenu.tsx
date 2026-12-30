import { lazy, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui';
import { Skeleton } from '@/components/ui/Skeleton';
import { usePopover } from '@/hooks/usePopover';
import type { CareNotification } from '@/types/api';
import {
  formatLongDate,
  formatRelativeDay,
  formatTime,
} from '@/utils/formatters';
import { useCareItemDetail } from '../hooks/useCareItemDetail';
import { useNotifications } from '../hooks/useNotifications';
import { getEventDay } from '../utils/careEvents';
import { CategoryIcon } from './CategoryIcon';

// El header está en todas las páginas: los formularios de turnos se descargan
// recién al abrir uno.
const AppointmentDetailModal = lazy(async () => {
  const module =
    await import('@/features/appointments/components/AppointmentDetailModal');
  return { default: module.AppointmentDetailModal };
});

interface NotificationItemProps {
  notification: CareNotification;
  onOpen: () => void;
}

function NotificationItem({ notification, onOpen }: NotificationItemProps) {
  const { type, title, message, dueAt, allDay, readAt } = notification;
  const day = `${getEventDay({ allDay, dueDate: dueAt })}T00:00:00`;

  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        data-testid="notification"
        className="flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left text-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <CategoryIcon category={type} />
        <span className="min-w-0 flex-1 wrap-anywhere">
          <span className={`block ${readAt ? '' : 'font-bold'}`}>
            {!readAt && <span className="sr-only">Sin leer: </span>}
            {title}
          </span>
          <span className="block">{message}</span>
          <span className="block text-muted-foreground">
            {formatRelativeDay(day)} · {formatLongDate(day)}
            {!allDay && ` · ${formatTime(dueAt)} h`}
          </span>
        </span>
        {!readAt && (
          <span
            className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary"
            aria-hidden="true"
          />
        )}
      </button>
    </li>
  );
}

interface NotificationsPanelProps {
  notifications: ReturnType<typeof useNotifications>;
  onOpen: (notification: CareNotification) => void;
}

function NotificationsPanel({
  notifications,
  onOpen,
}: NotificationsPanelProps) {
  const { data, isPending, error, refetch } = notifications;

  if (isPending) {
    return (
      <div role="status" aria-label="Cargando notificaciones" className="p-4">
        <Skeleton className="h-16 w-full rounded-xl" />
      </div>
    );
  }
  if (!data) {
    return (
      <div
        role="alert"
        className="flex flex-col items-start gap-3 p-4 text-sm"
      >
        <p>No se pudieron cargar las notificaciones. {error.message}</p>
        <Button variant="outline" size="sm" onClick={() => void refetch()}>
          Reintentar
        </Button>
      </div>
    );
  }
  if (data.length === 0) {
    return (
      <p className="p-4 text-sm text-muted-foreground">
        No tienes notificaciones. Te avisaremos cuando se acerque un turno, una
        vacuna o una desparasitación.
      </p>
    );
  }
  return (
    <ul className="max-h-96 divide-y divide-border overflow-y-auto">
      {data.map((notification) => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          onOpen={() => onOpen(notification)}
        />
      ))}
    </ul>
  );
}

export function NotificationsMenu() {
  const popover = usePopover();
  const notifications = useNotifications();
  const { appointmentId, openItem, closeDetail } = useCareItemDetail();
  const { unreadCount, markAsRead, markAllAsRead } = notifications;

  const handleToggle = () => {
    if (!popover.isOpen) void notifications.refetch();
    popover.toggle();
  };

  const handleOpen = (notification: CareNotification) => {
    if (!notification.readAt) markAsRead.mutate(notification.id);
    popover.close();
    openItem({
      category: notification.type,
      sourceId: notification.relatedResourceId,
      petId: notification.petId,
    });
  };

  return (
    // En celular el panel se ubica respecto del header, a todo el ancho.
    <div
      ref={popover.containerRef}
      onBlur={popover.handleBlur}
      className="sm:relative"
    >
      <button
        ref={popover.toggleRef}
        type="button"
        onClick={handleToggle}
        aria-expanded={popover.isOpen}
        aria-label={
          unreadCount > 0
            ? `Notificaciones, ${unreadCount} sin leer`
            : 'Notificaciones'
        }
        title="Notificaciones"
        data-testid="notifications-button"
        className="relative inline-flex size-10 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Bell className="size-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute top-0.5 right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-destructive px-1 text-xs font-bold text-white"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {popover.isOpen && (
        <section
          aria-label="Notificaciones"
          data-testid="notifications-panel"
          className="absolute inset-x-4 top-full mt-1 overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-lg sm:inset-x-auto sm:right-0 sm:w-96"
        >
          <div className="flex min-h-13 items-center justify-between gap-2 border-b border-border px-4 py-2">
            <h2 className="font-bold">Notificaciones</h2>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                isLoading={markAllAsRead.isPending}
                onClick={() => markAllAsRead.mutate()}
              >
                Marcar como leídas
              </Button>
            )}
          </div>
          <NotificationsPanel
            notifications={notifications}
            onOpen={handleOpen}
          />
        </section>
      )}

      {/* El desenfoque del header encerraría al modal dentro de él. */}
      {appointmentId &&
        createPortal(
          <Suspense fallback={null}>
            <AppointmentDetailModal
              appointmentId={appointmentId}
              onClose={closeDetail}
            />
          </Suspense>,
          document.body,
        )}
    </div>
  );
}
