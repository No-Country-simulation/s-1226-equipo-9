import type { NutritionPlan } from '@/types/api';

export type NutritionPlanPayload = Omit<NutritionPlan, 'id' | 'petId'>;
