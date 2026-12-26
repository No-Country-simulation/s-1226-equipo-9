import express from 'express';
import { getNutritionPlans, updateNutritionPlan, deleteNutritionPlan } from '../controllers/petsController';

const petsRouter = express.Router();

petsRouter.get('/:petId/nutrition-plans', getNutritionPlans);
petsRouter.put('/:petId/nutrition-plans/:planId', updateNutritionPlan);
petsRouter.delete('/:petId/nutrition-plans/:planId', deleteNutritionPlan);

export default petsRouter;

