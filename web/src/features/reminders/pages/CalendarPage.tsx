import { AppointmentsSection } from '@/features/appointments/components/AppointmentsSection';
import { CareCalendar } from '../components/CareCalendar';

export function CalendarPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Calendario</h1>
        <p className="text-sm text-muted-foreground">
          Turnos, vacunas, desparasitaciones y comidas de tus mascotas.
        </p>
      </div>

      <CareCalendar />
      <AppointmentsSection />
    </div>
  );
}
