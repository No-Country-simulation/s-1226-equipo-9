import { MapPin, Phone, Stethoscope } from 'lucide-react';
import type { Appointment } from '@/types/api';

interface AppointmentProfessionalInfoProps {
  appointment: Appointment;
}

export function AppointmentProfessionalInfo({
  appointment,
}: AppointmentProfessionalInfoProps) {
  // Si el profesional se eliminó, el turno conserva una copia de sus datos.
  const professional =
    appointment.professional ?? appointment.professionalSnapshot;

  if (!professional) {
    return (
      <p className="flex items-start gap-2 text-muted-foreground">
        <Stethoscope className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        Sin profesional asignado
      </p>
    );
  }

  return (
    <div data-testid="appointment-professional" className="flex flex-col gap-1">
      <p className="flex items-start gap-2 font-semibold">
        <Stethoscope
          className="mt-0.5 size-4 shrink-0 text-primary"
          aria-hidden="true"
        />
        {professional.name}
      </p>
      <div className="flex flex-col gap-x-4 gap-y-1 sm:flex-row sm:flex-wrap">
        <p className="flex items-start gap-2">
          <MapPin
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          {professional.address}
        </p>
        <a
          href={`tel:${professional.phone.replace(/[^+\d]/g, '')}`}
          className="flex min-h-6 items-start gap-2 self-start rounded-md font-medium text-accent-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Phone className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {professional.phone}
        </a>
      </div>
      {!appointment.professional && (
        <p className="text-muted-foreground">
          Ya no está en tu lista de profesionales.
        </p>
      )}
    </div>
  );
}
