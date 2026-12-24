import type { RequestHandler } from 'express';

import { requireAuthenticatedUserId } from '../../middlewares/authenticate.js';
import {
  createNutritionPlan,
  deleteNutritionPlan,
  getNutritionPlanById,
  listNutritionPlansByPet,
  updateNutritionPlan,
} from './nutrition.service.js';
import type {
  CreateNutritionPlanInput,
  UpdateNutritionPlanInput,
} from './nutrition.validator.js';

type PetParams = { petId: string };
type PetNutritionParams = { petId: string; nutritionId: string };

export const listNutrition: RequestHandler<PetParams> = async (req, res) => {
  const userId = requireAuthenticatedUserId(req);
  const { petId } = req.params;

  const plans = await listNutritionPlansByPet(petId, userId);
  res.status(200).json(plans);
};

export const getNutrition: RequestHandler<PetNutritionParams> = async (
  req,
  res
) => {
  const userId = requireAuthenticatedUserId(req);
  const { petId, nutritionId } = req.params;

  const plan = await getNutritionPlanById(petId, userId, nutritionId);
  res.status(200).json(plan);
};

export const createNutrition: RequestHandler<PetParams> = async (req, res) => {
  const userId = requireAuthenticatedUserId(req);
  const { petId } = req.params;

  const plan = await createNutritionPlan(
    petId,
    userId,
    req.body as CreateNutritionPlanInput
  );
  res.status(201).json(plan);
};

export const updateNutrition: RequestHandler<PetNutritionParams> = async (
  req,
  res
) => {
  const userId = requireAuthenticatedUserId(req);
  const { petId, nutritionId } = req.params;

  const plan = await updateNutritionPlan(
    petId,
    userId,
    nutritionId,
    req.body as UpdateNutritionPlanInput
  );
  res.status(200).json(plan);
};

export const deleteNutrition: RequestHandler<PetNutritionParams> = async (
  req,
  res
) => {
  const userId = requireAuthenticatedUserId(req);
  const { petId, nutritionId } = req.params;

  await deleteNutritionPlan(petId, userId, nutritionId);
  res.status(204).send();
};
