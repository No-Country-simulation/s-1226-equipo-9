import { useState } from 'react';
import { FormProvider } from 'react-hook-form';
import type { Appointment, Professional } from '@/types/api';
import { Modal } from '@/components/ui';
import { AddProfessionalModal } from '@/features/professionals/components/AddProfessionalModal';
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
  const [professionalStep, setProfessionalStep] = useState<
    'IDLE' | 'ADDING' | 'RETURNED'
  >('IDLE');
  const [addedProfessional, setAddedProfessional] =
    useState<Professional | null>(null);

  const handleProfessionalAdded = (professional: Professional) => {
    setAddedProfessional(professional);
    form.setValue('professionalId', professional.id, { shouldDirty: true });
    setProfessionalStep('RETURNED');
  };

  // Reemplaza al turno en pantalla; lo escrito se conserva en `form`.
  if (professionalStep === 'ADDING') {
    return (
      <AddProfessionalModal
        onClose={() => setProfessionalStep('RETURNED')}
        onAdded={handleProfessionalAdded}
      />
    );
  }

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
          <AppointmentFormFields
            appointment={appointment}
            addedProfessional={addedProfessional}
            isProfessionalFocused={professionalStep === 'RETURNED'}
            onAddProfessional={() => setProfessionalStep('ADDING')}
          />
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
