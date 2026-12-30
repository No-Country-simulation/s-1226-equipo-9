import type { AppointmentDialog } from '../types/appointment.types';
import { AppointmentFormModal } from './AppointmentFormModal';
import { CancelAppointmentDialog } from './CancelAppointmentDialog';
import { CompleteAppointmentModal } from './CompleteAppointmentModal';
import { RescheduleAppointmentModal } from './RescheduleAppointmentModal';

interface AppointmentActionDialogProps {
  dialog: AppointmentDialog;
  onClose: () => void;
}

/** Abre el diálogo que corresponde a la acción elegida sobre un turno. */
export function AppointmentActionDialog({
  dialog,
  onClose,
}: AppointmentActionDialogProps) {
  const props = { appointment: dialog.appointment, onClose };

  if (dialog.action === 'EDIT') return <AppointmentFormModal {...props} />;
  if (dialog.action === 'COMPLETE') {
    return <CompleteAppointmentModal {...props} />;
  }
  if (dialog.action === 'RESCHEDULE') {
    return <RescheduleAppointmentModal {...props} />;
  }
  return <CancelAppointmentDialog {...props} />;
}
