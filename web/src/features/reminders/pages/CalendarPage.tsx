import { AppointmentsSection } from '@/features/appointments/components/AppointmentsSection';

export function CalendarPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Calendario</h1>
        <p className="text-sm text-muted-foreground">
          Los turnos veterinarios de tus mascotas, en un solo lugar.
        </p>
      </div>

      {/* FE-07.3 (#82): la vista mensual con refuerzos y comidas va aquí. */}
      <AppointmentsSection />
    </div>
  );
}
