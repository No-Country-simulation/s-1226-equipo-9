import type { Pet } from '@/types/api';
import { Modal } from '@/components/ui/Modal';
import type { CreatePetPayload } from '../types/pet.types';
import { usePetForm } from '../hooks/usePetForm';
import { PetPhotoUploader } from './PetPhotoUploader';
import { PetFormFields } from './PetFormFields';
import { PetFormActions } from './PetFormActions';

interface PetFormModalProps {
  isOpen: boolean;
  petToEdit?: Pet | null;
  onClose: () => void;
  onSubmit: (payload: CreatePetPayload, petId?: string) => Promise<void>;
}

export function PetFormModal({
  isOpen,
  petToEdit = null,
  onClose,
  onSubmit,
}: PetFormModalProps) {
  const isEditing = Boolean(petToEdit);
  const {
    values,
    setters,
    errors,
    submitError,
    setSubmitError,
    isSubmitting,
    handleSubmit,
  } = usePetForm({ petToEdit, onSubmit, onSuccess: onClose });

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isSubmitting && onClose()}
      title={isEditing ? `Editar a ${petToEdit?.name}` : 'Agregar Mascota'}
      description="Completa los datos básicos de tu compañero."
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-1">
        {submitError && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            {submitError}
          </div>
        )}

        <PetPhotoUploader
          photoUrl={values.photoUrl}
          disabled={isSubmitting}
          onChange={setters.setPhotoUrl}
          onError={setSubmitError}
        />

        <PetFormFields
          name={values.name}
          species={values.species}
          breed={values.breed}
          birthDate={values.birthDate}
          ageYears={values.ageYears}
          ageMonths={values.ageMonths}
          weight={values.weight}
          errors={errors}
          onNameChange={setters.setName}
          onSpeciesChange={setters.setSpecies}
          onBreedChange={setters.setBreed}
          onBirthDateChange={setters.setBirthDate}
          onAgeYearsChange={setters.setAgeYears}
          onAgeMonthsChange={setters.setAgeMonths}
          onWeightChange={setters.setWeight}
        />

        <PetFormActions
          isEditing={isEditing}
          isSubmitting={isSubmitting}
          onCancel={onClose}
        />
      </form>
    </Modal>
  );
}
