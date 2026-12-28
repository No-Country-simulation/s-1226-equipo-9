import express from 'express';
import { getPet, createPet, updatePet, deletePet, getPetHealthRecords, createPetHealthRecord, updatePetHealthRecord, deletePetHealthRecord, getPetNutritionPlans, createPetNutritionPlan, updatePetNutritionPlan, deletePetNutritionPlan } from '../controllers/petsController';

const router = express.Router();

router.get('/', getPet);
router.post('/', createPet);
router.put('/:id', updatePet);
router.delete('/:id', deletePet);
router.get('/:id/health', getPetHealthRecords);
router.post('/:id/health', createPetHealthRecord);
router.put('/:id/health/:recordId', updatePetHealthRecord);
router.delete('/:id/health/:recordId', deletePetHealthRecord);
router.get('/:id/nutrition', getPetNutritionPlans);
router.post('/:id/nutrition', createPetNutritionPlan);
router.put('/:id/nutrition/:planId', updatePetNutritionPlan);
router.delete('/:id/nutrition/:planId', deletePetNutritionPlan);

export default router;

