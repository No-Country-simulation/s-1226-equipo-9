import { FormProvider } from 'react-hook-form';
import type { Appointment } from '@/types/api';
import { Modal } from '@/components/ui';
import { formatDateTime } from '@/utils/formatters';
import { useCompleteAppointmentForm } from '../hooks/useCompleteAppointmentForm';
import { CompleteAppointmentFields } from './CompleteAppointmentFields';
import { FormActions, FormError } from './FormFeedback';

interface CompleteAppointmentModalProps {
  appointment: Appointment;
  onClose: () => void;
}

export function CompleteAppointmentModal({
  appointment,
  onClose,
}: CompleteAppointmentModalProps) {
  const { form, submit } = useCompleteAppointmentForm(appointment, onClose);
  const { errors, isSubmitting } = form.formState;

  return (
    <Modal
      isOpen
      onClose={() => !isSubmitting && onClose()}
      title="Marcar como realizado"
      isFullscreenOnMobile
    >
      <FormProvider {...form}>
        <form
          onSubmit={submit}
          noValidate
          data-testid="complete-form"
          className="flex flex-col gap-4"
        >
          <p className="text-sm text-muted-foreground wrap-anywhere">
            <strong>{appointment.title}</strong> de {appointment.pet.name},{' '}
            {formatDateTime(appointment.scheduledAt)}. Un turno realizado ya no
            se puede modificar.
          </p>
          <CompleteAppointmentFields petName={appointment.pet.name} />
          <FormError message={errors.root?.message} />
          <FormActions
            submitLabel="Confirmar"
            isSubmitting={isSubmitting}
            onCancel={onClose}
          />
        </form>
      </FormProvider>
    </Modal>
  );
}
