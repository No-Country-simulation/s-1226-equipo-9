import type { PetSpecies } from '@/types/api';
import { Input } from '@/components/ui/Input';
import { formatPetAge } from '@/utils/formatters';

interface PetFormFieldsProps {
  name: string;
  species: PetSpecies;
  breed: string;
  birthDate: string;
  ageYears: string;
  ageMonths: string;
  weight: string;
  errors: Record<string, string>;
  onNameChange: (value: string) => void;
  onSpeciesChange: (value: PetSpecies) => void;
  onBreedChange: (value: string) => void;
  onBirthDateChange: (value: string) => void;
  onAgeYearsChange: (value: string) => void;
  onAgeMonthsChange: (value: string) => void;
  onWeightChange: (value: string) => void;
}

const SPECIES_OPTIONS: PetSpecies[] = ['Perro', 'Gato', 'Otro'];

export function PetFormFields({
  name,
  species,
  breed,
  birthDate,
  ageYears,
  ageMonths,
  weight,
  errors,
  onNameChange,
  onSpeciesChange,
  onBreedChange,
  onBirthDateChange,
  onAgeYearsChange,
  onAgeMonthsChange,
  onWeightChange,
 
}: PetFormFieldsProps) {
    const totalMonthsPreview =
    (Number(ageYears) || 0) * 12 + (Number(ageMonths) || 0);

  const todayISO = new Date().toISOString().split('T')[0];
  return (
    <>
    <div className="grid grid-cols-[minmax(0,1fr)_110px] gap-3">
<Input
        label="Nombre *"
        value={name}
        onChange={(e) => onNameChange(e.target.value)}
        placeholder="Ej. Max"
        error={errors.name}
        data-testid="pet-name-input"
      />

      <div className="flex flex-col gap-1">
        <label htmlFor="pet-species" className="text-sm font-medium text-foreground">
          Especie *
        </label>
        <select
          id="pet-species"
          value={species}
          onChange={(e) => onSpeciesChange(e.target.value as PetSpecies)}
          data-testid="pet-species-select"
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {SPECIES_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

    </div>
      

      <Input
        label="Raza *"
        value={breed}
        onChange={(e) => onBreedChange(e.target.value)}
        placeholder="Ej. Golden Retriever, Mestizo..."
        error={errors.breed}
        data-testid="pet-breed-input"
      />
      

      <Input
        label="Fecha de nacimiento (opcional)"
        type="date"
        max={todayISO}
        value={birthDate}
        onChange={(e) => onBirthDateChange(e.target.value)}
        error={errors.birthDate}
        data-testid="pet-birthdate-input"
      />


      <div className="flex flex-col gap-1">
        <div className="grid grid-cols-3 gap-2.5">
          <Input
            label="Años *"
            type="number"
            step="1"
            min="0"
            max="40"
            value={ageYears}
            onChange={(e) => onAgeYearsChange(e.target.value)}
            placeholder="Ej. 9"
            data-testid="pet-age-years-input"
          />

          <Input
            label="Meses"
            type="number"
            step="1"
            min="0"
            max="11"
            value={ageMonths}
            onChange={(e) => onAgeMonthsChange(e.target.value)}
            placeholder="0–11"
            data-testid="pet-age-months-input"
          />

          <Input
            label="Peso (kg) *"
            type="number"
            step="0.1"
            min="0.1"
            value={weight}
            onChange={(e) => onWeightChange(e.target.value)}
            placeholder="Ej. 4.8"
            error={errors.weight}
            data-testid="pet-weight-input"
          />
        </div>

        {errors.ageInMonths ? (
          <p className="text-xs text-destructive">{errors.ageInMonths}</p>
        ) : totalMonthsPreview > 0 ? (
          <p className="text-xs text-muted-foreground">
            Edad registrada: {formatPetAge(totalMonthsPreview)} ({totalMonthsPreview} meses)
          </p>
        ) : null}
      </div>
    </>
  );
}
