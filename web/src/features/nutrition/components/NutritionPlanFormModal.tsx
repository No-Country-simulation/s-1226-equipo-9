import { FormProvider } from 'react-hook-form';
import { Input, Modal, Switch } from '@/components/ui';
import {
  FormActions,
  FormError,
} from '@/features/appointments/components/FormFeedback';
import { NotesField } from '@/features/appointments/components/NotesField';
import { SelectField } from '@/features/appointments/components/SelectField';
import type { NutritionPlan } from '@/types/api';
import { DIET_TYPE_LABELS } from '../constants/nutrition.constants';
import { useNutritionPlanForm } from '../hooks/useNutritionPlanForm';
import type { NutritionPlanPayload } from '../types/nutrition.types';
import { FeedingTimesField } from './FeedingTimesField';

const DIET_OPTIONS = Object.entries(DIET_TYPE_LABELS).map(([id, name]) => ({
  id,
  name,
}));

interface NutritionPlanFormModalProps {
  petName: string;
  plan: NutritionPlan | null;
  onClose: () => void;
  onSubmit: (payload: NutritionPlanPayload) => Promise<void>;
}

export function NutritionPlanFormModal({
  petName,
  plan,
  onClose,
  onSubmit,
}: NutritionPlanFormModalProps) {
  const { form, submit, addTime, removeTime } = useNutritionPlanForm(
    plan,
    onSubmit,
  );
  const { register, formState } = form;
  const { errors, isSubmitting } = formState;

  return (
    <Modal
      isOpen
      onClose={() => !isSubmitting && onClose()}
      title={plan ? 'Editar plan nutricional' : 'Nuevo plan nutricional'}
      description={`Define qué come ${petName} y a qué horas.`}
      isFullscreenOnMobile
    >
      <FormProvider {...form}>
        <form
          onSubmit={submit}
          noValidate
          data-testid="nutrition-plan-form"
          className="flex flex-col gap-4"
        >
          <SelectField
            label="Tipo de dieta *"
            options={DIET_OPTIONS}
            error={errors.dietType?.message}
            {...register('dietType')}
          />
          <NotesField
            label="Alimento o descripción *"
            placeholder="Ej. Alimento adulto raza grande"
            error={errors.foodDescription?.message}
            {...register('foodDescription')}
          />
          <Input
            label="Porción por comida en gramos (opcional)"
            inputMode="numeric"
            placeholder="Ej. 150"
            autoComplete="off"
            error={errors.portionGrams?.message}
            {...register('portionGrams')}
          />
          <FeedingTimesField onAdd={addTime} onRemove={removeTime} />
          <Switch
            label={
              <>
                <span className="block font-medium">Activar recordatorio</span>
                <span className="block text-xs text-muted-foreground">
                  Las comidas aparecerán en el calendario.
                </span>
              </>
            }
            className="rounded-xl bg-muted px-3 py-2.5"
            {...register('reminderActive')}
          />

          <FormError message={errors.root?.message} />
          <FormActions
            submitLabel={plan ? 'Guardar cambios' : 'Crear plan'}
            isSubmitting={isSubmitting}
            onCancel={onClose}
          />
        </form>
      </FormProvider>
    </Modal>
  );
}
