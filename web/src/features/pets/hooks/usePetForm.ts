import { useState } from 'react';
import type { z} from 'zod';
import type { Pet, PetSpecies } from '@/types/api';
import type { CreatePetPayload } from '../types/pet.types';
import { petFormSchema } from '../schemas/pet.schema';
import { calculateAgeFromBirthDate } from '@/utils/formatters';


interface UsePetFormParams {
  petToEdit?: Pet | null;
  onSubmit: (payload: CreatePetPayload, petId?: string) => Promise<void>;
  onSuccess: () => void;
}

function getInitialAgeParts(petToEdit?: Pet | null) {
  if (!petToEdit) return { years: '', months: '' };
  return {
    years: String(Math.floor(petToEdit.ageInMonths / 12)),
    months: String(petToEdit.ageInMonths % 12),
  };
}

function computeTotalMonths(ageYears: string, ageMonths: string): number | '' {
  if (!ageYears.trim() && !ageMonths.trim()) return '';
  return Number(ageYears || 0) * 12 + Number(ageMonths || 0);
}

function mapZodIssues(issues: z.core.$ZodIssue[]): Record<string, string> {
  const nextErrors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0]);
    if (!nextErrors[key]) nextErrors[key] = issue.message;
  }
  return nextErrors;
}

export function usePetForm({ petToEdit, onSubmit, onSuccess }: UsePetFormParams) {
  const initialAge = getInitialAgeParts(petToEdit);

  const [name, setName] = useState(petToEdit?.name ?? '');
  const [species, setSpecies] = useState<PetSpecies>(petToEdit?.species ?? 'Perro');
  const [breed, setBreed] = useState(petToEdit?.breed ?? '');
  const [ageYears, setAgeYears] = useState(initialAge.years);
  const [ageMonths, setAgeMonths] = useState(initialAge.months);
  const [weight, setWeight] = useState(petToEdit ? String(petToEdit.weight) : '');
  const [photoUrl, setPhotoUrl] = useState<string | null>(petToEdit?.photoUrl ?? null);
 const [birthDate, setBirthDate] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

     const handleBirthDateChange = (value: string) => {
    setBirthDate(value);
    const calculated = calculateAgeFromBirthDate(value);
    if (calculated) {
      setAgeYears(String(calculated.years));
      setAgeMonths(String(calculated.months));
    }
  };

  const handleAgeYearsChange = (value: string) => {
    setAgeYears(value);
    if (birthDate) setBirthDate('');
  };

  const handleAgeMonthsChange = (value: string) => {
    setAgeMonths(value);
    if (birthDate) setBirthDate('');
  };



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSubmitError(null);

    const parsed = petFormSchema.safeParse({
      name,
      species,
      breed,
      ageInMonths: computeTotalMonths(ageYears, ageMonths),
      weight,
      photoUrl,
    });

    if (!parsed.success) {
      setErrors(mapZodIssues(parsed.error.issues));
      return;
    }
    console.log(parsed.data);
    try {
      setIsSubmitting(true);
      await onSubmit(
        { ...parsed.data, photoUrl: parsed.data.photoUrl ?? null },
        petToEdit?.id,
      );
      onSuccess();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Error al guardar la mascota.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    values: { name, species, breed, ageYears, ageMonths, weight, photoUrl, birthDate },
    setters: { setName, setSpecies, setBreed, setAgeYears: handleAgeYearsChange, setAgeMonths: handleAgeMonthsChange, setBirthDate: handleBirthDateChange, setWeight, setPhotoUrl },
    errors,
    submitError,
    setSubmitError,
    isSubmitting,
    handleSubmit,
  };
}
