import { Router } from 'express';

import { listEventsHandler } from './events.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';

const router = Router();

router.use(authenticate);

// GET /api/v1/events
router.get('/', listEventsHandler);

export default router;