import { useState } from "react";
import type { PetSpecies } from "@/types/api";
import type {
  PetFormErrors,
  PetFormSetters,
  PetFormValues,
} from "../types/pet.types";
import { Input } from "@/components/ui/Input";
import { formatPetAge } from "@/utils/formatters";

interface PetFormSectionProps {
  values: PetFormValues;
  setters: PetFormSetters;
  errors: PetFormErrors;
}

const SPECIES_OPTIONS: PetSpecies[] = ["Perro", "Gato", "Otro"];

function PetAgeAndWeightFields({
  values,
  setters,
  errors,
}: PetFormSectionProps) {
  const [todayISO] = useState(() => new Date().toISOString().split("T")[0]);
  const totalMonthsPreview =
    (Number(values.ageYears) || 0) * 12 + (Number(values.ageMonths) || 0);

  return (
    <>
      <Input
        label="Fecha de nacimiento (opcional)"
        type="date"
        max={todayISO}
        value={values.birthDate}
        onChange={(e) => setters.setBirthDate(e.target.value)}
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
            value={values.ageYears}
            onChange={(e) => setters.setAgeYears(e.target.value)}
            placeholder="Ej. 9"
            data-testid="pet-age-years-input"
          />

          <Input
            label="Meses"
            type="number"
            step="1"
            min="0"
            max="11"
            value={values.ageMonths}
            onChange={(e) => setters.setAgeMonths(e.target.value)}
            placeholder="0–11"
            data-testid="pet-age-months-input"
          />

          <Input
            label="Peso (kg) *"
            type="number"
            step="0.1"
            min="0.1"
            value={values.weight}
            onChange={(e) => setters.setWeight(e.target.value)}
            placeholder="Ej. 4.8"
            error={errors.weight}
            data-testid="pet-weight-input"
          />
        </div>

        {errors.ageInMonths ? (
          <p className="text-xs text-destructive">{errors.ageInMonths}</p>
        ) : totalMonthsPreview > 0 ? (
          <p className="text-xs text-muted-foreground">
            Edad registrada: {formatPetAge(totalMonthsPreview)} (
            {totalMonthsPreview} meses)
          </p>
        ) : null}
      </div>
    </>
  );
}

export function PetFormFields({
  values,
  setters,
  errors,
}: PetFormSectionProps) {
  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)_110px] gap-3">
        <Input
          label="Nombre *"
          value={values.name}
          onChange={(e) => setters.setName(e.target.value)}
          placeholder="Ej. Max"
          error={errors.name}
          data-testid="pet-name-input"
        />

        <div className="flex flex-col gap-1">
          <label
            htmlFor="pet-species"
            className="text-sm font-medium text-foreground"
          >
            Especie *
          </label>
          <select
            id="pet-species"
            value={values.species}
            onChange={(e) => setters.setSpecies(e.target.value as PetSpecies)}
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
        value={values.breed}
        onChange={(e) => setters.setBreed(e.target.value)}
        placeholder="Ej. Golden Retriever, Mestizo..."
        error={errors.breed}
        data-testid="pet-breed-input"
      />

      <PetAgeAndWeightFields
        values={values}
        setters={setters}
        errors={errors}
      />
    </>
  );
}
