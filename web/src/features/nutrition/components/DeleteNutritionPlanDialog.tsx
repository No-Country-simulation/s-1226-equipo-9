import { Button, Modal } from '@/components/ui';
import type { NutritionPlan } from '@/types/api';

interface DeleteNutritionPlanDialogProps {
  plan: NutritionPlan;
  isDeleting: boolean;
  error?: string;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteNutritionPlanDialog({
  plan,
  isDeleting,
  error,
  onClose,
  onConfirm,
}: DeleteNutritionPlanDialogProps) {
  return (
    <Modal
      isOpen
      onClose={() => !isDeleting && onClose()}
      title="¿Eliminar plan nutricional?"
    >
      <div data-testid="delete-nutrition-plan-dialog">
        <p className="text-sm text-muted-foreground wrap-anywhere">
          Se eliminará <strong>{plan.foodDescription}</strong>
          {plan.reminderActive &&
            ' y sus comidas dejarán de aparecer en el calendario'}
          . Esta acción no se puede deshacer.
        </p>

        {error && (
          <p role="alert" className="mt-3 text-sm font-medium text-destructive">
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={isDeleting}>
            Cancelar
          </Button>
          <Button
            variant="danger"
            onClick={onConfirm}
            isLoading={isDeleting}
            className="text-white"
          >
            Sí, eliminar
          </Button>
        </div>
      </div>
    </Modal>
  );
}
