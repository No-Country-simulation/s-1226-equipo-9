import type { Appointment } from '@/types/api';
import { Button, Modal } from '@/components/ui';
import { useToastStore } from '@/store/toastStore';
import { formatDateTime } from '@/utils/formatters';
import { useUpdateAppointmentStatus } from '../hooks/useAppointments';
import { FormError } from './FormFeedback';

interface CancelAppointmentDialogProps {
  appointment: Appointment;
  onClose: () => void;
}

export function CancelAppointmentDialog({
  appointment,
  onClose,
}: CancelAppointmentDialogProps) {
  const showToast = useToastStore((state) => state.showToast);
  const { mutate, isPending, error } = useUpdateAppointmentStatus();

  const handleConfirm = () => {
    // Si falla, el diálogo queda abierto y muestra el error.
    mutate(
      { id: appointment.id, payload: { status: 'CANCELLED' } },
      {
        onSuccess: () => {
          showToast('Turno cancelado');
          onClose();
        },
      },
    );
  };

  return (
    <Modal
      isOpen
      onClose={() => !isPending && onClose()}
      title="¿Cancelar este turno?"
    >
      <div
        data-testid="cancel-appointment-dialog"
        className="flex flex-col gap-4"
      >
        <p className="text-sm text-muted-foreground wrap-anywhere">
          <strong>{appointment.title}</strong> de {appointment.pet.name},{' '}
          {formatDateTime(appointment.scheduledAt)}. No podrás volver a
          activarlo, pero seguirá en «Cancelados».
        </p>
        <FormError message={error?.message} />
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            Volver
          </Button>
          <Button
            variant="danger"
            onClick={handleConfirm}
            isLoading={isPending}
            className="text-white"
          >
            Sí, cancelar turno
          </Button>
        </div>
      </div>
    </Modal>
  );
}
