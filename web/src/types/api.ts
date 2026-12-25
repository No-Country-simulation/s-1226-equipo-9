export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export type PetSpecies = 'Perro' | 'Gato' | 'Otro';

export interface Pet {
  id: string;
  name: string;
  species: PetSpecies;
  breed: string;
  /** Edad de la mascota en meses enteros (ej. 6, 18) */
  ageInMonths: number;
  weight: number;
  photoUrl?: string | null;
}

export type HealthRecordType = "VACCINE" | "DEWORMING" | "VET_VISIT";
export type VisitReason = "GENERAL" | "FOLLOW_UP" | "SURGERY" | "URGENCY";

export interface HealthRecord {
  id: string;
  petId: string;
  type: HealthRecordType;
  title: string;
  visitReason?: VisitReason | null;
  dosage?: string | null;
  appliedDate: string;
  nextDueDate?: string | null;
  notes?: string | null;
  attachmentUrl?: string | null;
}

export type DietType =
  | "BALANCED"
  | "SOFT"
  | "LOW_CARB"
  | "SUPPLEMENT"
  | "OTHER";

export interface NutritionPlan {
  id: string;
  petId: string;
  dietType: DietType;
  foodDescription: string;
  /** Cantidad de la ración en gramos (ej. 150) */
  portionGrams: number;
  feedingTimes: string[];
  reminderActive: boolean;
}

export interface UpcomingReminder {
  id: string;
  petName: string;
  type: HealthRecordType | 'NUTRITION';
  title: string;
  dueDate: string;
}

export interface DashboardSummary {
  totalPets: number;
  upcomingReminders: UpcomingReminder[];
}

export type ProfessionalType = "VETERINARIAN" | "CLINIC";

export interface Professional {
  id: string;
  name: string;
  type: ProfessionalType;
  phone: string;
  address: string;
  email?: string | null;
  website?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export type ProfessionalPayload = Omit<
  Professional,
  "id" | "createdAt" | "updatedAt"
>;
