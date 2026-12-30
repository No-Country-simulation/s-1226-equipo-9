import { ClipboardCheck } from 'lucide-react';
import type { Appointment } from '@/types/api';
import { AppointmentProfessionalInfo } from './AppointmentProfessionalInfo';

interface AppointmentDetailsProps {
  appointment: Appointment;
}

export function AppointmentDetails({ appointment }: AppointmentDetailsProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1 text-sm wrap-anywhere">
      <AppointmentProfessionalInfo appointment={appointment} />
      {appointment.notes && (
        <p className="whitespace-pre-line">
          <span className="font-semibold">Notas: </span>
          {appointment.notes}
        </p>
      )}
      {appointment.healthRecordId && (
        <p className="flex items-start gap-2">
          <ClipboardCheck
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          Visita registrada en el historial de salud
        </p>
      )}
    </div>
  );
}
