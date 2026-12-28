import { Router } from 'express';

import { authenticate } from '../../middlewares/authenticate.js';
import * as calendarController from './calendar.controller.js';

const calendarRouter = Router();

calendarRouter.use(authenticate);

calendarRouter.get('/', calendarController.getCalendar);

export default calendarRouter;
