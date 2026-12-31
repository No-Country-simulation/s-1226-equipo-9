import type { NutritionPlan } from '@/types/api';
import type { NutritionPlanPayload } from '../types/nutrition.types';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Los petId corresponden a las mascotas de pet.mock.ts.
let mockNutritionPlans: NutritionPlan[] = [
  {
    id: 'nutrition-01',
    petId: 'pet-01',
    dietType: 'BALANCED',
    foodDescription: 'Alimento adulto raza grande',
    portionGrams: 350,
    feedingTimes: ['08:00', '20:00'],
    reminderActive: true,
  },
  {
    id: 'nutrition-02',
    petId: 'pet-02',
    dietType: 'BALANCED',
    foodDescription: 'Alimento para gatitos',
    portionGrams: 60,
    feedingTimes: ['07:30', '14:00', '21:00'],
    reminderActive: true,
  },
  {
    id: 'nutrition-03',
    petId: 'pet-01',
    dietType: 'SUPPLEMENT',
    foodDescription: 'Condroprotector articular con la cena',
    portionGrams: null,
    feedingTimes: ['20:00'],
    reminderActive: false,
  },
];

export const nutritionMockService = {
  async getAll(petId: string): Promise<NutritionPlan[]> {
    await delay(450);
    return mockNutritionPlans.filter((plan) => plan.petId === petId);
  },

  async create(
    petId: string,
    payload: NutritionPlanPayload,
  ): Promise<NutritionPlan> {
    await delay(500);
    const plan = { ...payload, id: `nutrition-${Date.now()}`, petId };
    mockNutritionPlans = [plan, ...mockNutritionPlans];
    return plan;
  },

  async update(
    petId: string,
    planId: string,
    payload: Partial<NutritionPlanPayload>,
  ): Promise<NutritionPlan> {
    await delay(500);
    const existing = mockNutritionPlans.find(
      (plan) => plan.petId === petId && plan.id === planId,
    );
    if (!existing) {
      throw new Error('Plan nutricional no encontrado');
    }

    const updated = { ...existing, ...payload };
    mockNutritionPlans = mockNutritionPlans.map((plan) =>
      plan === existing ? updated : plan,
    );
    return updated;
  },

  async remove(petId: string, planId: string): Promise<void> {
    await delay(400);
    mockNutritionPlans = mockNutritionPlans.filter(
      (plan) => plan.petId !== petId || plan.id !== planId,
    );
  },
};
