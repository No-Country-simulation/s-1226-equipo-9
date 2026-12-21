import { ArrowLeft, Cat, Dog, PawPrint, Pencil, Trash2 } from 'lucide-react';
import type { Pet, PetSpecies } from '@/types/api';
import { formatPetAge } from '@/utils/formatters';

interface PetDetailHeaderProps {
  pet: Pet;
  isDeleting: boolean;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const SPECIES_ICONS: Record<PetSpecies, typeof Dog> = {
  Perro: Dog,
  Gato: Cat,
  Otro: PawPrint,
};

export function PetDetailHeader({
  pet,
  isDeleting,
  onBack,
  onEdit,
  onDelete,
}: PetDetailHeaderProps) {
  const SpeciesIcon = SPECIES_ICONS[pet.species] ?? PawPrint;

  return (
    <>
      <button
        type="button"
        onClick={onBack}
        data-testid="back-to-pets-button"
        className="flex items-center gap-1.5 self-start text-sm font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Mascotas
      </button>

      <section
        data-testid="pet-detail-header"
        className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center"
      >
        {pet.photoUrl ? (
          <img
            src={pet.photoUrl}
            alt={`Foto de ${pet.name}`}
            className="size-20 shrink-0 rounded-2xl object-cover"
          />
        ) : (
          <div className="flex size-20 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <SpeciesIcon className="size-9" aria-hidden="true" />
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{pet.name}</h1>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <SpeciesIcon className="size-4" aria-hidden="true" />
              {pet.species} · {pet.breed}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-sm">
            <span className="rounded-full bg-muted px-3 py-1 font-medium">
              {formatPetAge(pet.ageInMonths)}
            </span>
            <span className="rounded-full bg-muted px-3 py-1 font-medium">
              {pet.weight} kg
            </span>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onEdit}
            disabled={isDeleting}
            data-testid="edit-pet-detail-button"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50 cursor-pointer"
          >
            <Pencil className="size-4" aria-hidden="true" />
            Editar
          </button>

          <button
            type="button"
            onClick={onDelete}
            disabled={isDeleting}
            aria-label={`Eliminar a ${pet.name}`}
            data-testid="delete-pet-button"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50 cursor-pointer"
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </>
  );
}
