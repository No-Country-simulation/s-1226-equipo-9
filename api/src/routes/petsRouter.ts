import express from 'express';
import { getPets, getPetById, updatePet, deletePet, createHealthRecord, getHealthRecords, updateHealthRecord, deleteHealthRecord, createNutritionPlan } from '../controllers/petsController';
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

export default petsRouter;
