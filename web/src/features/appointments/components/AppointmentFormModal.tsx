import { FormProvider } from 'react-hook-form';
import type { Appointment } from '@/types/api';
import { Modal } from '@/components/ui';
import { useAppointmentForm } from '../hooks/useAppointmentForm';
import { AppointmentFormFields } from './AppointmentFormFields';
import { FormActions, FormError } from './FormFeedback';

interface AppointmentFormModalProps {
  /** Turno a editar; `null` para crear uno nuevo. */
  appointment: Appointment | null;
  onClose: () => void;
}

export function AppointmentFormModal({
  appointment,
  onClose,
}: AppointmentFormModalProps) {
  const { form, submit } = useAppointmentForm(appointment, onClose);
  const { errors, isSubmitting } = form.formState;

  return (
    <Modal
      isOpen
      onClose={() => !isSubmitting && onClose()}
      title={appointment ? 'Editar turno' : 'Agregar turno'}
      isFullscreenOnMobile
    >
      <FormProvider {...form}>
        <form
          onSubmit={submit}
          noValidate
          data-testid="appointment-form"
          className="flex flex-col gap-4"
        >
          <AppointmentFormFields appointment={appointment} />
          <FormError message={errors.root?.message} />
          <FormActions
            submitLabel={appointment ? 'Guardar cambios' : 'Guardar turno'}
            isSubmitting={isSubmitting}
            onCancel={onClose}
          />
        </form>
      </FormProvider>
    </Modal>
  );
}
