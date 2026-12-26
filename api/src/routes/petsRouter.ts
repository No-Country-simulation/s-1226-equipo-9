import express from 'express';
import { getPets, getPetById, updatePet, deletePet, createHealthRecord, getHealthRecords, updateHealthRecord, deleteHealthRecord, createNutritionPlan, getNutritionPlans, updateNutritionPlan, deleteNutritionPlan } from '../controllers/petsController';
import { authMiddleware } from '../middlewares/authMiddleware';

const petsRouter = express.Router();

petsRouter.get('/', authMiddleware, getPets);
petsRouter.get('/:id', authMiddleware, getPetById);
petsRouter.put('/:id', authMiddleware, updatePet);
petsRouter.delete('/:id', authMiddleware, deletePet);
petsRouter.post('/:petId/health-records', authMiddleware, createHealthRecord);
petsRouter.get('/:petId/health-records', authMiddleware, getHealthRecords);
petsRouter.put('/:petId/health-records/:recordId', authMiddleware, updateHealthRecord);
petsRouter.delete('/:petId/health-records/:recordId', authMiddleware, deleteHealthRecord);
petsRouter.post('/:petId/nutrition', authMiddleware, createNutritionPlan);
petsRouter.get('/:petId/nutrition', authMiddleware, getNutritionPlans);
petsRouter.put('/:petId/nutrition/:planId', authMiddleware, updateNutritionPlan);
petsRouter.delete('/:petId/nutrition/:planId', authMiddleware, deleteNutritionPlan);

export default petsRouter;

