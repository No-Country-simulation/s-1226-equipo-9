import type { Pet } from '@/types/api';
import { APPOINTMENT_VIEWS } from '../constants/appointment.constants';
import type { AppointmentView } from '../types/appointment.types';

interface AppointmentFiltersProps {
  view: AppointmentView;
  onViewChange: (view: AppointmentView) => void;
  pets: Pet[];
  petId: string;
  onPetChange: (petId: string) => void;
}

export function AppointmentFilters({
  view,
  onViewChange,
  pets,
  petId,
  onPetChange,
}: AppointmentFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div
        role="group"
        aria-label="Filtrar por estado"
        className="flex flex-wrap gap-2"
      >
        {APPOINTMENT_VIEWS.map(({ value, label }) => {
          const isSelected = view === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={isSelected}
              data-testid={`appointment-view-${value}`}
              onClick={() => onViewChange(value)}
              className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isSelected
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-muted-foreground hover:text-foreground'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {pets.length > 1 && (
        <select
          aria-label="Filtrar por mascota"
          data-testid="appointment-pet-filter"
          value={petId}
          onChange={(event) => onPetChange(event.target.value)}
          className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-52"
        >
          <option value="">Todas las mascotas</option>
          {pets.map((pet) => (
            <option key={pet.id} value={pet.id}>
              {pet.name}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
