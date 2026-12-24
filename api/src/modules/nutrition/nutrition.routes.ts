import { Router } from 'express';

import {
  createNutrition,
  deleteNutrition,
  getNutrition,
  listNutrition,
  updateNutrition,
} from './nutrition.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { validateBody } from '../../middlewares/validateBody.js';
import {
  createNutritionPlanSchema,
  updateNutritionPlanSchema,
} from './nutrition.validator.js';
import { validateUuidParams } from '../../middlewares/validateParams.js';

const router = Router({ mergeParams: true });

router.use(authenticate);
router.use(validateUuidParams('petId'));

// GET  /api/v1/pets/:petId/nutrition
router.get('/', listNutrition);

// POST /api/v1/pets/:petId/nutrition
router.post('/', validateBody(createNutritionPlanSchema), createNutrition);

// GET  /api/v1/pets/:petId/nutrition/:nutritionId
router.get(
  '/:nutritionId',
  validateUuidParams('nutritionId'),
  getNutrition
);

// PUT  /api/v1/pets/:petId/nutrition/:nutritionId
router.put(
  '/:nutritionId',
  validateUuidParams('nutritionId'),
  validateBody(updateNutritionPlanSchema),
  updateNutrition
);

// DELETE /api/v1/pets/:petId/nutrition/:nutritionId
router.delete(
  '/:nutritionId',
  validateUuidParams('nutritionId'),
  deleteNutrition
);

export default router;
