import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    pet: { findFirst: vi.fn() },
    nutritionPlan: { findMany: vi.fn(), create: vi.fn() },
  },
}));

vi.mock('../src/config/database.js', () => ({
  prisma: prismaMock,
}));

import { AppError } from '.././src/errors/AppError.js';
import {
  createNutritionPlan,
  listNutritionPlansByPet,
} from '../src/modules/nutrition/nutrition.service.js';

const now = new Date('2025-01-01T10:00:00Z');

const dbPlan = {
  id: 'np-1',
  petId: 'pet-1',
  dietType: 'LOW_CARB' as const,
  foodDescription: 'Croquetas',
  portionGrams: null,
  feedingTimes: ['08:00'],
  reminderActive: true,
  createdAt: now,
  updatedAt: now,
};

describe('nutrition.service', () => {
  beforeEach(() => vi.clearAllMocks());

  describe('createNutritionPlan', () => {
    it('crea el plan cuando la mascota pertenece al usuario', async () => {
      prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
      prismaMock.nutritionPlan.create.mockResolvedValue(dbPlan);

      const result = await createNutritionPlan('pet-1', 'user-1', {
        dietType: 'LOW_CARB',
        foodDescription: 'Croquetas',
        portionGrams: null,
        feedingTimes: ['08:00'],
        reminderActive: true,
      });

      expect(result.portionGrams).toBeNull();
      expect(result.petId).toBe('pet-1');
      expect(prismaMock.nutritionPlan.create).toHaveBeenCalledWith({
        data: {
          petId: 'pet-1',
          dietType: 'LOW_CARB',
          foodDescription: 'Croquetas',
          portionGrams: null,
          feedingTimes: ['08:00'],
          reminderActive: true,
        },
      });
    });

    it('lanza 404 si la mascota no pertenece al usuario', async () => {
      prismaMock.pet.findFirst.mockResolvedValue(null);

      await expect(
        createNutritionPlan('pet-x', 'user-1', {
          dietType: 'BALANCED',
          foodDescription: 'x',
          portionGrams: null,
          feedingTimes: ['08:00'],
          reminderActive: false,
        })
      ).rejects.toBeInstanceOf(AppError);
    });
  });

  describe('listNutritionPlansByPet', () => {
    it('devuelve los planes del usuario autenticado', async () => {
      prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
      prismaMock.nutritionPlan.findMany.mockResolvedValue([dbPlan]);

      const result = await listNutritionPlansByPet('pet-1', 'user-1');
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('np-1');
    });
  });
});