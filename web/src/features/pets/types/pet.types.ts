import type { PetSpecies } from '@/types/api';

export interface CreatePetPayload {
  name: string;
  species: PetSpecies;
  breed: string;
  ageInMonths: number;
  weight: number;
  photoUrl?: string | null;
}

export interface PetFormValues {
  name: string;
  species: PetSpecies;
  breed: string;
  birthDate: string;
  ageYears: string;
  ageMonths: string;
  weight: string;
}

export interface PetFormSetters {
  setName: (value: string) => void;
  setSpecies: (value: PetSpecies) => void;
  setBreed: (value: string) => void;
  setBirthDate: (value: string) => void;
  setAgeYears: (value: string) => void;
  setAgeMonths: (value: string) => void;
  setWeight: (value: string) => void;
}

export type PetFormErrors = Partial<
  Record<keyof PetFormValues | "ageInMonths" | "photoUrl", string>
>;


export type UpdatePetPayload = Partial<CreatePetPayload>;
