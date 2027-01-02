export interface AuthenticatedRequest {
  user?: {
    id: string;
  };
}

export const CONDITION_STATUSES = ['ACTIVE', 'CONTROLLED', 'RESOLVED'] as const;

export type ConditionStatus = (typeof CONDITION_STATUSES)[number];

export interface HealthCondition {
  name: string;
  diagnosedAt?: string;
  status: ConditionStatus;
  notes?: string;
}

export interface CurrentMedication {
  name: string;
  instructions?: string;
}

export interface HealthBackground {
  conditions: HealthCondition[];
  allergies: string[];
  currentMedications: CurrentMedication[];
}

export const createEmptyHealthBackground = (): HealthBackground => ({
  conditions: [],
  allergies: [],
  currentMedications: [],
});

export interface CreatePetInput {
  name: string;
  species: 'Perro' | 'Gato' | 'Otro';
  breed: string;
  ageInMonths: number;
  weight: number;
  photoUrl?: string | null;
  healthBackground?: HealthBackground;
}

export interface UpdatePetInput {
  name?: string;
  species?: 'Perro' | 'Gato' | 'Otro';
  breed?: string;
  ageInMonths?: number;
  weight?: number;
  photoUrl?: string | null;
  healthBackground?: HealthBackground;
}
