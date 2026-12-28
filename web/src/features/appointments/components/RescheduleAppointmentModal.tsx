import { FormProvider } from 'react-hook-form';
import type { Appointment } from '@/types/api';
import { Modal } from '@/components/ui';
import { formatDateTime } from '@/utils/formatters';
import { useRescheduleForm } from '../hooks/useRescheduleForm';
import { FormActions, FormError } from './FormFeedback';
import { ScheduleFields } from './ScheduleFields';

interface RescheduleAppointmentModalProps {
  appointment: Appointment;
  onClose: () => void;
}

export function RescheduleAppointmentModal({
  appointment,
  onClose,
}: RescheduleAppointmentModalProps) {
  const { form, submit } = useRescheduleForm(appointment, onClose);
  const { errors, isSubmitting } = form.formState;

  return (
    <Modal
      isOpen
      onClose={() => !isSubmitting && onClose()}
      title="Reprogramar turno"
    >
      <FormProvider {...form}>
        <form
          onSubmit={submit}
          noValidate
          data-testid="reschedule-form"
          className="flex flex-col gap-4"
        >
          <p className="text-sm text-muted-foreground wrap-anywhere">
            <strong>{appointment.title}</strong> de {appointment.pet.name}.
            Fecha actual: {formatDateTime(appointment.scheduledAt)}.
          </p>
          <ScheduleFields />
          <FormError message={errors.root?.message} />
          <FormActions
            submitLabel="Reprogramar"
            isSubmitting={isSubmitting}
            onCancel={onClose}
          />
        </form>
      </FormProvider>
    </Modal>
  );
}
