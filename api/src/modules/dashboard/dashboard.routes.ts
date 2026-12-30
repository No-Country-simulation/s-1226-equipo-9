import { Router } from 'express';

import { getDashboardSummaryHandler } from './dashboard.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';

const router = Router();

router.use(authenticate);

// GET /api/v1/dashboard/summary
router.get('/summary', getDashboardSummaryHandler);

export default router;