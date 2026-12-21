import { prisma } from '../../config/database.js';
import { AppError } from '../../errors/AppError.js';
import { toNutritionPlanDTO, type NutritionPlan } from './nutrition.types.js';
import type { CreateNutritionPlanInput } from './nutrition.validator.js';

const ensurePetOwnership = async (petId: string, userId: string): Promise<void> => {
  const pet = await prisma.pet.findFirst({
    where: { id: petId, userId },
    select: { id: true },
  });
  if (!pet) {
    throw new AppError(404, 'PET_NOT_FOUND', 'Mascota no encontrada');
  }
};

export const listNutritionPlansByPet = async (
  petId: string,
  userId: string
): Promise<NutritionPlan[]> => {
  await ensurePetOwnership(petId, userId);

  const plans = await prisma.nutritionPlan.findMany({
    where: { petId },
    orderBy: { createdAt: 'desc' },
  });

  return plans.map(toNutritionPlanDTO);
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