import { Router } from 'express';

import {
  createNutrition,
  deleteNutrition,
  listNutrition,
  updateNutrition,
} from './nutrition.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { validateBody } from '../../middlewares/validateBody.js';
import {
  createNutritionPlanSchema,
  updateNutritionPlanSchema,
} from './nutrition.validator.js';

const router = Router({ mergeParams: true });

router.use(authenticate);

// GET  /api/v1/pets/:petId/nutrition
router.get('/', listNutrition);

// POST /api/v1/pets/:petId/nutrition
router.post('/', validateBody(createNutritionPlanSchema), createNutrition);

// PUT  /api/v1/pets/:petId/nutrition/:nutritionId
router.put(
  '/:nutritionId',
  validateBody(updateNutritionPlanSchema),
  updateNutrition
);

// DELETE /api/v1/pets/:petId/nutrition/:nutritionId
router.delete('/:nutritionId', deleteNutrition);

export default router;