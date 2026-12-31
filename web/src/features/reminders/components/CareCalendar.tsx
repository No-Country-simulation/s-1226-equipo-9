import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui';
import { Skeleton } from '@/components/ui/Skeleton';
import { parseDay } from '@/utils/calendar';
import {
  CARE_EVENT_CATEGORIES,
  MARKED_CATEGORIES,
} from '../constants/careEvent.constants';
import { useCareCalendar } from '../hooks/useCareCalendar';
import { CalendarMonth } from './CalendarMonth';
import { DayEvents } from './DayEvents';

interface CareCalendarProps {
  /** Sin valor, muestra los eventos de todas las mascotas. */
  petId?: string;
  /** Qué hacer al abrir una vacuna o control dentro del perfil. */
  onOpenHealth?: () => void;
}

interface CalendarProps {
  calendar: ReturnType<typeof useCareCalendar>;
}

/** Ej. "Diciembre 2026". */
const formatMonth = (day: string): string => {
  const date = parseDay(day);
  const month = new Intl.DateTimeFormat('es-MX', { month: 'long' }).format(
    date,
  );
  return `${month.charAt(0).toUpperCase()}${month.slice(1)} ${date.getFullYear()}`;
};

function MonthNavigation({ calendar }: CalendarProps) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 id="calendar-month" aria-live="polite" className="font-bold sm:text-lg">
        {formatMonth(calendar.selectedDay)}
      </h2>
      <div className="flex gap-1.5">
        <Button
          variant="outline"
          className="h-9 px-2.5 max-sm:px-2"
          aria-label="Mes anterior"
          onClick={calendar.goToPreviousMonth}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Button>
        <Button
          variant="outline"
          className="h-9"
          onClick={calendar.goToToday}
        >
          Hoy
        </Button>
        <Button
          variant="outline"
          className="h-9 px-2.5 max-sm:px-2"
          aria-label="Mes siguiente"
          onClick={calendar.goToNextMonth}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

function CalendarLegend() {
  return (
    <ul
      aria-label="Referencias"
      className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-border pt-3 text-xs"
    >
      {MARKED_CATEGORIES.map((category) => {
        const { icon: Icon, label, tone } = CARE_EVENT_CATEGORIES[category];
        return (
          <li key={category} className="flex items-center gap-1.5">
            <span
              className={`flex size-5 items-center justify-center rounded-md ${tone}`}
            >
              <Icon className="size-3.5" aria-hidden="true" />
            </span>
            {label}
          </li>
        );
      })}
    </ul>
  );
}

function DayPanel({
  calendar,
  petId,
  onOpenHealth,
}: CalendarProps & CareCalendarProps) {
  if (calendar.isPending) {
    return (
      <div
        role="status"
        aria-label="Cargando calendario"
        className="flex flex-col gap-3"
      >
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-18 w-full rounded-xl" />
        <Skeleton className="h-18 w-full rounded-xl" />
      </div>
    );
  }
  if (calendar.error) {
    return (
      <div role="alert" className="flex flex-col items-start gap-3">
        <div>
          <p className="font-semibold">No se pudo cargar el calendario</p>
          <p className="text-sm text-muted-foreground">
            {calendar.error.message}
          </p>
        </div>
        <Button variant="outline" onClick={() => void calendar.refetch()}>
          Reintentar
        </Button>
      </div>
    );
  }
  return (
    <DayEvents
      day={calendar.selectedDay}
      events={calendar.selectedEvents}
      isSinglePet={Boolean(petId)}
      onOpenHealth={onOpenHealth}
    />
  );
}

export function CareCalendar({ petId, onOpenHealth }: CareCalendarProps) {
  const calendar = useCareCalendar(petId);

  return (
    <section
      aria-label="Calendario de cuidados"
      data-testid="care-calendar"
      className="grid gap-4 lg:grid-cols-[3fr_2fr]"
    >
      <div className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-3 sm:p-4">
        <MonthNavigation calendar={calendar} />
        <CalendarMonth
          today={calendar.today}
          weeks={calendar.weeks}
          selectedDay={calendar.selectedDay}
          eventsByDay={calendar.eventsByDay}
          onSelectDay={calendar.selectDay}
        />
        <CalendarLegend />
      </div>

      {/* En pantallas grandes mide lo mismo que el mes y se desplaza por
          dentro, para que un día cargado no aleje la lista de turnos. */}
      <div className="relative min-w-0 rounded-2xl border border-border bg-card">
        <div
          data-testid="calendar-day-panel"
          className="flex flex-col gap-3 p-4 lg:absolute lg:inset-0 lg:overflow-y-auto"
        >
          <DayPanel
            calendar={calendar}
            petId={petId}
            onOpenHealth={onOpenHealth}
          />
        </div>
      </div>
    </section>
  );
}
