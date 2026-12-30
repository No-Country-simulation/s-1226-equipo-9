import { CalendarCheck, ChevronRight } from 'lucide-react';
import { Button, EmptyState } from '@/components/ui';
import { Skeleton } from '@/components/ui/Skeleton';
import { AppointmentDetailModal } from '@/features/appointments/components/AppointmentDetailModal';
import type { CareAlert } from '@/types/api';
import {
  formatLongDate,
  formatRelativeDay,
  formatTime,
} from '@/utils/formatters';
import { CARE_EVENT_CATEGORIES } from '../constants/careEvent.constants';
import { useCareAlerts } from '../hooks/useCareEvents';
import { useCareItemDetail } from '../hooks/useCareItemDetail';
import { getEventDay } from '../utils/careEvents';
import { CategoryIcon } from './CategoryIcon';

const MAX_REMINDERS = 6;

interface ReminderItemProps {
  alert: CareAlert;
  onOpen: () => void;
}

function ReminderItem({ alert, onOpen }: ReminderItemProps) {
  const { category, petName, title, allDay, dueDate, isOverdue } = alert;
  const { professional } = alert.metadata;
  const day = `${getEventDay(alert)}T00:00:00`;

  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        data-testid="reminder"
        className="flex w-full cursor-pointer items-start gap-3 p-4 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <CategoryIcon category={category} />
        <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
          <span className="min-w-0 wrap-anywhere">
            <span className="block text-lg leading-tight font-bold">
              {petName}
            </span>
            <span className="block text-sm">
              {CARE_EVENT_CATEGORIES[category].label}: {title}
            </span>
            {professional && (
              <span className="block text-sm text-muted-foreground">
                {professional.name} · {professional.phone} ·{' '}
                {professional.address}
              </span>
            )}
          </span>
          <span className="shrink-0 text-sm sm:text-right">
            <span
              className={`block font-semibold ${isOverdue ? 'text-alert-foreground' : ''}`}
            >
              {isOverdue && 'Vencido · '}
              {formatRelativeDay(day)}
            </span>
            <span className="block text-muted-foreground">
              {formatLongDate(day)}
              {!allDay && ` · ${formatTime(dueDate)} h`}
            </span>
          </span>
        </span>
        <ChevronRight
          className="size-5 shrink-0 self-center text-muted-foreground"
          aria-hidden="true"
        />
      </button>
    </li>
  );
}

interface RemindersListProps {
  onOpen: (alert: CareAlert) => void;
}

function RemindersList({ onOpen }: RemindersListProps) {
  const { data, isPending, error, refetch } = useCareAlerts();

  if (isPending) {
    return (
      <div role="status" aria-label="Cargando recordatorios">
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    );
  }
  if (!data) {
    return (
      <div role="alert">
        <EmptyState
          title="No se pudieron cargar los recordatorios"
          description={error.message}
          action={
            <Button variant="outline" onClick={() => void refetch()}>
              Reintentar
            </Button>
          }
        />
      </div>
    );
  }

  // Las comidas se repiten a diario: se consultan en el calendario.
  const reminders = data.filter(({ category }) => category !== 'NUTRITION');
  if (reminders.length === 0) {
    return (
      <EmptyState
        icon={<CalendarCheck className="size-6" />}
        title="No tienes recordatorios para los próximos 7 días"
        description="Aquí verás los turnos, vacunas y desparasitaciones que se acerquen."
      />
    );
  }

  const hiddenCount = reminders.length - MAX_REMINDERS;
  return (
    <>
      <ol className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {reminders.slice(0, MAX_REMINDERS).map((alert) => (
          <ReminderItem
            key={alert.id}
            alert={alert}
            onOpen={() => onOpen(alert)}
          />
        ))}
      </ol>
      {hiddenCount > 0 && (
        <p className="text-sm text-muted-foreground">
          Y {hiddenCount} más en el calendario.
        </p>
      )}
    </>
  );
}

export function UpcomingReminders() {
  const { appointmentId, openItem, closeDetail } = useCareItemDetail();

  return (
    <>
      <RemindersList onOpen={openItem} />
      {appointmentId && (
        <AppointmentDetailModal
          appointmentId={appointmentId}
          onClose={closeDetail}
        />
      )}
    </>
  );
}
