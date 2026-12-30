import { Router } from 'express';

import {
  listAlertsHandler,
  listEventsHandler,
} from './events.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';

const router = Router();

router.use(authenticate);

// GET /api/v1/events/alerts
router.get('/alerts', listAlertsHandler);

// GET /api/v1/events
router.get('/', listEventsHandler);

export default router;