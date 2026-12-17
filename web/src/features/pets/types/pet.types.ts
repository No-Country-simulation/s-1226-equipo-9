import type { PetSpecies } from '@/types/api';

export interface CreatePetPayload {
  name: string;
  species: PetSpecies;
  breed: string;
  ageInMonths: number;
  weight: number;
  photoUrl?: string | null;
}

export type UpdatePetPayload = Partial<CreatePetPayload>;
