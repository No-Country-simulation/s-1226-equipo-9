import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    pet: { findFirst: vi.fn() },
    nutritionPlan: {
      findMany: vi.fn(),
      create: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

vi.mock('../src/config/database.js', () => ({
  prisma: prismaMock,
}));

import { AppError } from '../src/errors/AppError.js';
import {
  createNutritionPlan,
  deleteNutritionPlan,
  getNutritionPlanById,
  listNutritionPlansByPet,
  updateNutritionPlan,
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
    it('devuelve los planes del usuario autenticado filtrando por userId', async () => {
      prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
      prismaMock.nutritionPlan.findMany.mockResolvedValue([dbPlan]);

      const result = await listNutritionPlansByPet('pet-1', 'user-1');
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('np-1');
      expect(prismaMock.nutritionPlan.findMany).toHaveBeenCalledWith({
        where: { petId: 'pet-1', pet: { userId: 'user-1' } },
        orderBy: { createdAt: 'desc' },
      });
    });
  });

  describe('getNutritionPlanById', () => {
    it('devuelve el plan cuando la mascota y el plan pertenecen al usuario', async () => {
      prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
      prismaMock.nutritionPlan.findFirst.mockResolvedValue(dbPlan);

      const result = await getNutritionPlanById('pet-1', 'user-1', 'np-1');

      expect(result.id).toBe('np-1');
      expect(prismaMock.nutritionPlan.findFirst).toHaveBeenCalledWith({
        where: { id: 'np-1', petId: 'pet-1', pet: { userId: 'user-1' } },
      });
    });

    it('lanza 404 PET_NOT_FOUND si la mascota es ajena', async () => {
      prismaMock.pet.findFirst.mockResolvedValue(null);

      await expect(
        getNutritionPlanById('pet-1', 'user-2', 'np-1')
      ).rejects.toMatchObject({ statusCode: 404, code: 'PET_NOT_FOUND' });
    });

    it('lanza 404 NUTRITION_PLAN_NOT_FOUND si el plan es ajeno o no existe', async () => {
      prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
      prismaMock.nutritionPlan.findFirst.mockResolvedValue(null);

      await expect(
        getNutritionPlanById('pet-1', 'user-1', 'np-ajeno')
      ).rejects.toMatchObject({
        statusCode: 404,
        code: 'NUTRITION_PLAN_NOT_FOUND',
      });
    });
  });

  describe('updateNutritionPlan', () => {
    it('actualiza el plan cuando la mascota y el plan pertenecen al usuario', async () => {
      prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
      prismaMock.nutritionPlan.findFirst.mockResolvedValue(dbPlan);
      prismaMock.nutritionPlan.update.mockResolvedValue({
        ...dbPlan,
        portionGrams: 200,
      });

      const result = await updateNutritionPlan('pet-1', 'user-1', 'np-1', {
        portionGrams: 200,
      });

      expect(result.portionGrams).toBe(200);
      expect(prismaMock.nutritionPlan.update).toHaveBeenCalledWith({
        where: { id: 'np-1', petId: 'pet-1', pet: { userId: 'user-1' } },
        data: { portionGrams: 200 },
      });
    });

    it('lanza 404 PET_NOT_FOUND si la mascota no pertenece al usuario', async () => {
      prismaMock.pet.findFirst.mockResolvedValue(null);

      await expect(
        updateNutritionPlan('pet-x', 'user-1', 'np-1', { portionGrams: 200 })
      ).rejects.toMatchObject({ statusCode: 404, code: 'PET_NOT_FOUND' });
    });

    it('lanza 404 NUTRITION_PLAN_NOT_FOUND si el plan no pertenece a la mascota', async () => {
      prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
      prismaMock.nutritionPlan.findFirst.mockResolvedValue(null);

      await expect(
        updateNutritionPlan('pet-1', 'user-1', 'np-x', { portionGrams: 200 })
      ).rejects.toMatchObject({
        statusCode: 404,
        code: 'NUTRITION_PLAN_NOT_FOUND',
      });
    });

    it('convierte P2025 en 404 NUTRITION_PLAN_NOT_FOUND', async () => {
      prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
      prismaMock.nutritionPlan.findFirst.mockResolvedValue(dbPlan);
      prismaMock.nutritionPlan.update.mockRejectedValue({ code: 'P2025' });

      await expect(
        updateNutritionPlan('pet-1', 'user-1', 'np-1', { portionGrams: 200 })
      ).rejects.toMatchObject({
        statusCode: 404,
        code: 'NUTRITION_PLAN_NOT_FOUND',
      });
    });
  });

  describe('deleteNutritionPlan', () => {
    it('elimina el plan cuando pertenece al usuario', async () => {
      prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
      prismaMock.nutritionPlan.findFirst.mockResolvedValue(dbPlan);
      prismaMock.nutritionPlan.delete.mockResolvedValue(dbPlan);

      await deleteNutritionPlan('pet-1', 'user-1', 'np-1');

      expect(prismaMock.nutritionPlan.delete).toHaveBeenCalledWith({
        where: { id: 'np-1', petId: 'pet-1', pet: { userId: 'user-1' } },
      });
    });

    it('lanza 404 PET_NOT_FOUND si la mascota no pertenece al usuario', async () => {
      prismaMock.pet.findFirst.mockResolvedValue(null);

      await expect(
        deleteNutritionPlan('pet-x', 'user-1', 'np-1')
      ).rejects.toMatchObject({ statusCode: 404, code: 'PET_NOT_FOUND' });
    });

    it('lanza 404 NUTRITION_PLAN_NOT_FOUND si el plan no existe', async () => {
      prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
      prismaMock.nutritionPlan.findFirst.mockResolvedValue(null);

      await expect(
        deleteNutritionPlan('pet-1', 'user-1', 'np-x')
      ).rejects.toMatchObject({
        statusCode: 404,
        code: 'NUTRITION_PLAN_NOT_FOUND',
      });
    });

    it('convierte P2025 en 404 NUTRITION_PLAN_NOT_FOUND', async () => {
      prismaMock.pet.findFirst.mockResolvedValue({ id: 'pet-1' });
      prismaMock.nutritionPlan.findFirst.mockResolvedValue(dbPlan);
      prismaMock.nutritionPlan.delete.mockRejectedValue({ code: 'P2025' });

      await expect(
        deleteNutritionPlan('pet-1', 'user-1', 'np-1')
      ).rejects.toMatchObject({
        statusCode: 404,
        code: 'NUTRITION_PLAN_NOT_FOUND',
      });
    });
  });
});
