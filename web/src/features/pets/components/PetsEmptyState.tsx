import { PawPrint, Plus } from 'lucide-react';

interface PetsEmptyStateProps {
  onAddPet: () => void;
}

export function PetsEmptyState({ onAddPet }: PetsEmptyStateProps) {
  return (
    <div
      data-testid="empty-pets-state"
      className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card px-6 py-14 text-center"
    >
      <span className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
        <PawPrint className="size-7" aria-hidden="true" />
      </span>
      <h2 className="text-lg font-bold text-foreground">
        Aún no tienes mascotas registradas
      </h2>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">
        Agrega el perfil de tu primera mascota para llevar el control de sus vacunas, desparasitaciones y horarios de comida.
      </p>
      <button
        type="button"
        onClick={onAddPet}
        data-testid="empty-add-pet-button"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
      >
        <Plus className="size-4" aria-hidden="true" />
        <span>Agregar Mascota</span>
      </button>
    </div>
  );
}
