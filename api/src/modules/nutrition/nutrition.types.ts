import type { DietType } from './nutrition.validator.js';

export interface NutritionPlan {
  id: string;
  petId: string;
  dietType: DietType;
  foodDescription: string;
  portionGrams: number | null;
  feedingTimes: string[];
  reminderActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export const toNutritionPlanDTO = (plan: {
  id: string;
  petId: string;
  dietType: DietType;
  foodDescription: string;
  portionGrams: number | null;
  feedingTimes: string[];
  reminderActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}): NutritionPlan => ({
  id: plan.id,
  petId: plan.petId,
  dietType: plan.dietType,
  foodDescription: plan.foodDescription,
  portionGrams: plan.portionGrams,
  feedingTimes: plan.feedingTimes,
  reminderActive: plan.reminderActive,
  createdAt: plan.createdAt.toISOString(),
  updatedAt: plan.updatedAt.toISOString(),
});