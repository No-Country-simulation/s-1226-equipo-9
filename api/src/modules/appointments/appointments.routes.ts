import { Router } from 'express';

import { authenticate } from '../../middlewares/authenticate.js';
import { validateBody } from '../../middlewares/validateBody.js';
import { validateUuidParams } from '../../middlewares/validateParams.js';
import * as appointmentsController from './appointments.controller.js';
import {
  createAppointmentSchema,
  updateAppointmentSchema,
  updateAppointmentStatusSchema,
} from './appointments.validation.js';

const appointmentsRouter = Router();

appointmentsRouter.use(authenticate);

appointmentsRouter.get('/', appointmentsController.listAppointments);

appointmentsRouter.get(
  '/:id',
  validateUuidParams('id'),
  appointmentsController.getAppointment
);

appointmentsRouter.post(
  '/',
  validateBody(createAppointmentSchema),
  appointmentsController.createAppointment
);

appointmentsRouter.put(
  '/:id',
  validateUuidParams('id'),
  validateBody(updateAppointmentSchema),
  appointmentsController.updateAppointment
);

appointmentsRouter.post(
  '/:id/status',
  validateUuidParams('id'),
  validateBody(updateAppointmentStatusSchema),
  appointmentsController.updateAppointmentStatus
);

export default appointmentsRouter;
