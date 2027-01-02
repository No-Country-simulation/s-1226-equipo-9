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

export type ConditionStatus = 'ACTIVE' | 'CONTROLLED' | 'RESOLVED';

export interface HealthCondition {
  name: string;
  /** Fecha aproximada del diagnóstico en formato YYYY-MM */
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

export interface Pet {
  id: string;
  name: string;
  species: PetSpecies;
  breed: string;
  /** Edad de la mascota en meses enteros (ej. 6, 18) */
  ageInMonths: number;
  weight: number;
  photoUrl?: string | null;
  healthBackground?: HealthBackground;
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
  /** Cantidad de la ración en gramos (ej. 150); null si no se indicó */
  portionGrams: number | null;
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

export type AppointmentStatus =
  | "PENDING"
  | "COMPLETED"
  | "CANCELLED"
  | "RESCHEDULED";

export type AppointmentProfessional = Pick<
  Professional,
  "name" | "type" | "phone" | "address"
>;

export interface Appointment {
  id: string;
  petId: string;
  pet: Pick<Pet, "id" | "name">;
  title: string;
  /** Fecha y hora en UTC (ISO 8601) */
  scheduledAt: string;
  status: AppointmentStatus;
  notes: string | null;
  professionalId: string | null;
  professional: AppointmentProfessional | null;
  /** Copia de los datos si el profesional fue eliminado */
  professionalSnapshot: AppointmentProfessional | null;
  /** Visita (VET_VISIT) creada al completar el turno */
  healthRecordId: string | null;
}

export type ProfessionalPayload = Omit<
  Professional,
  "id" | "createdAt" | "updatedAt"
>;

export type CareEventCategory =
  | "VACCINE"
  | "DEWORMING"
  | "VET_FOLLOW_UP"
  | "APPOINTMENT"
  | "NUTRITION";

/** Evento de `/calendar`: turno, próxima dosis, control o comida. */
export interface CareEvent {
  id: string;
  category: CareEventCategory;
  /** Id del turno, registro de salud o plan nutricional de origen */
  sourceId: string;
  petId: string;
  petName: string;
  title: string;
  description: string | null;
  /** UTC (ISO 8601). Si `allDay` es verdadero, solo importa la fecha */
  dueDate: string;
  allDay: boolean;
  status: string | null;
  metadata: {
    /** Solo en turnos */
    professional?: AppointmentProfessional | null;
    /** Solo en comidas */
    foodDescription?: string;
    portionGrams?: number | null;
  };
}

/** Evento de `/events/alerts`, próximo o vencido. */
export interface CareAlert extends CareEvent {
  isOverdue: boolean;
  daysUntilDue: number;
}

/** Aviso de `/notifications`, generado por la API desde las alertas. */
export interface CareNotification {
  id: string;
  petId: string;
  type: CareEventCategory;
  alertStatus: "UPCOMING" | "OVERDUE";
  title: string;
  message: string;
  /** Id del turno, registro de salud o plan nutricional de origen */
  relatedResourceId: string;
  dueAt: string;
  allDay: boolean;
  readAt: string | null;
}
