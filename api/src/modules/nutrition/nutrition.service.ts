import { prisma } from '../../config/database.js';
import {
  createResourceNotFoundError,
  isPrismaRecordNotFound,
} from '../../errors/resourceErrors.js';
import {
  ensureNutritionPlanOwnership,
  ensurePetOwnership,
} from '../../services/ownership.service.js';
import { toNutritionPlanDTO, type NutritionPlan } from './nutrition.types.js';
import type {
  CreateNutritionPlanInput,
  UpdateNutritionPlanInput,
} from './nutrition.validator.js';

export const listNutritionPlansByPet = async (
  petId: string,
  userId: string
): Promise<NutritionPlan[]> => {
  await ensurePetOwnership(petId, userId);

  const plans = await prisma.nutritionPlan.findMany({
    where: { petId, pet: { userId } },
    orderBy: { createdAt: 'desc' },
  });

  return plans.map(toNutritionPlanDTO);
};

export const getNutritionPlanById = async (
  petId: string,
  userId: string,
  nutritionId: string
): Promise<NutritionPlan> => {
  const plan = await ensureNutritionPlanOwnership(petId, userId, nutritionId);
  return toNutritionPlanDTO(plan);
};

export const createNutritionPlan = async (
  petId: string,
  userId: string,
  input: CreateNutritionPlanInput
): Promise<NutritionPlan> => {
  await ensurePetOwnership(petId, userId);

  const created = await prisma.nutritionPlan.create({
    data: {
      petId,
      dietType: input.dietType,
      foodDescription: input.foodDescription,
      portionGrams: input.portionGrams,
      feedingTimes: input.feedingTimes,
      reminderActive: input.reminderActive,
    },
  });

  return toNutritionPlanDTO(created);
};

export const updateNutritionPlan = async (
  petId: string,
  userId: string,
  nutritionId: string,
  input: UpdateNutritionPlanInput
): Promise<NutritionPlan> => {
  await ensureNutritionPlanOwnership(petId, userId, nutritionId);

  try {
    const updated = await prisma.nutritionPlan.update({
      where: { id: nutritionId, petId, pet: { userId } },
      data: input,
    });

    return toNutritionPlanDTO(updated);
  } catch (error) {
    if (isPrismaRecordNotFound(error)) {
      throw createResourceNotFoundError('NUTRITION_PLAN_NOT_FOUND');
    }
    throw error;
  }
};

export const deleteNutritionPlan = async (
  petId: string,
  userId: string,
  nutritionId: string
): Promise<void> => {
  await ensureNutritionPlanOwnership(petId, userId, nutritionId);

  try {
    await prisma.nutritionPlan.delete({
      where: { id: nutritionId, petId, pet: { userId } },
    });
  } catch (error) {
    if (isPrismaRecordNotFound(error)) {
      throw createResourceNotFoundError('NUTRITION_PLAN_NOT_FOUND');
    }
    throw error;
  }
};
