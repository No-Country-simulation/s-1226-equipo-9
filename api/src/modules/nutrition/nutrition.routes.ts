import { Router } from 'express';

import {
  createNutrition,
  listNutrition,
} from './nutrition.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { validateBody } from '../../middlewares/validateBody.js';
import { createNutritionPlanSchema } from './nutrition.validator.js';

const router = Router({ mergeParams: true });

router.use(authenticate);

// GET  /api/v1/pets/:petId/nutrition
router.get('/', listNutrition);

// POST /api/v1/pets/:petId/nutrition
router.post('/', validateBody(createNutritionPlanSchema), createNutrition);

export default router;