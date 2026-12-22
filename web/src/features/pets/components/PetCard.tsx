import { BellRing, Cat, Dog, PawPrint, Pencil } from 'lucide-react';
import type { Pet } from '@/types/api';
import { formatPetAge, formatPortion } from '@/utils/formatters';

interface PetCardProps {
  pet: Pet;
  weeklyAlertsCount?: number;
  onSelect: (petId: string) => void;
  onEdit: (pet: Pet) => void;
}

export function PetCard({
  pet,
  weeklyAlertsCount = 0,
  onSelect,
  onEdit,
}: PetCardProps) {
  const SpeciesIcon =
    pet.species === 'Perro'
      ? Dog
      : pet.species === 'Gato'
        ? Cat
        : PawPrint;

  return (
    <article
      onClick={() => onSelect(pet.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(pet.id);
        }
      }}
      role="button"
      tabIndex={0}
      data-testid={`pet-card-${pet.id}`}
      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-border bg-card text-left outline-none transition-all hover:border-primary hover:shadow-sm focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {/* Contenedor de imagen 4:3 */}
      <div className="relative aspect-4/3 w-full overflow-hidden bg-muted">
        {pet.photoUrl ? (
          <img
            src={pet.photoUrl}
            alt={`Foto de ${pet.name}`}
            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-1.5 bg-primary-soft/60 text-primary">
            <SpeciesIcon className="size-12 stroke-[1.5]" aria-hidden="true" />
            <span className="text-xs font-medium opacity-80">{pet.species}</span>
          </div>
        )}

        {/* Badge de alertas semanales */}
        {weeklyAlertsCount > 0 && (
          <span
            data-testid={`pet-alerts-badge-${pet.id}`}
            className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-alert-soft px-2.5 py-1 text-xs font-semibold text-alert-foreground shadow-xs ring-1 ring-inset ring-alert/30"
          >
            <BellRing className="size-3.5 text-alert" aria-hidden="true" />
            <span>
              {weeklyAlertsCount}{' '}
              {weeklyAlertsCount === 1 ? 'alerta' : 'alertas'}
            </span>
          </span>
        )}

        {/* Botón flotante de lápiz (Edición rápida) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEdit(pet);
          }}
          data-testid={`edit-pet-button-${pet.id}`}
          aria-label={`Editar perfil de ${pet.name}`}
          title={`Editar ${pet.name}`}
          className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full border border-border/60 bg-card/90 text-foreground shadow-xs backdrop-blur-sm outline-none transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Pencil className="size-4" aria-hidden="true" />
        </button>
      </div>

      {/* Información de la mascota */}
      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="truncate text-lg font-bold text-foreground">
              {pet.name}
            </h2>
            <span className="shrink-0 rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
              {pet.species}
            </span>
          </div>
          <p className="truncate text-sm text-muted-foreground">{pet.breed}</p>
        </div>

        {/* Edad y Peso */}
        <div className="flex items-center justify-between border-t border-border/60 pt-3 text-xs font-medium text-muted-foreground">
          <span>Edad: {formatPetAge(pet.ageInMonths)}</span>
          <span>Peso: {formatPortion(pet.weight)}</span>
        </div>
      </div>
    </article>
  );
}
