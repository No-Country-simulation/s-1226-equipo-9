import type { RequestHandler } from 'express';

import {
  createNutritionPlan,
  listNutritionPlansByPet,
} from './nutrition.service.js';
import type { CreateNutritionPlanInput } from './nutrition.validator.js';

type PetParams = { petId: string };

export const listNutrition: RequestHandler<PetParams> = async (req, res) => {
  const userId = req.userId!;
  const { petId } = req.params;

  const plans = await listNutritionPlansByPet(petId, userId);
  res.status(200).json(plans);
};

export const createNutrition: RequestHandler<PetParams> = async (req, res) => {
  const userId = req.userId!;
  const { petId } = req.params;

  const plan = await createNutritionPlan(
    petId,
    userId,
    req.body as CreateNutritionPlanInput
  );
  res.status(201).json(plan);
};