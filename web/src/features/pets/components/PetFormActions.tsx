import { Loader2 } from 'lucide-react';

interface PetFormActionsProps {
  isEditing: boolean;
  isSubmitting: boolean;
  onCancel: () => void;
}

export function PetFormActions({
  isEditing,
  isSubmitting,
  onCancel,
}: PetFormActionsProps) {
  return (
    <div className="mt-2 flex justify-end gap-2">
      <button
        type="button"
        onClick={onCancel}
        disabled={isSubmitting}
        data-testid="cancel-pet-modal-button"
        className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
      >
        Cancelar
      </button>

      <button
        type="submit"
        disabled={isSubmitting}
        data-testid="submit-pet-modal-button"
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
      >
        {isSubmitting && <Loader2 className="size-4 animate-spin" />}
        {isEditing ? 'Guardar cambios' : 'Registrar mascota'}
      </button>
    </div>
  );
}
