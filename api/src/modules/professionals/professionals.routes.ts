import { Router } from 'express';

import * as professionalsController from './professionals.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { validateBody } from '../../middlewares/validateBody.js';
import { validateUuidParams } from '../../middlewares/validateParams.js';

import {
  createProfessionalSchema,
  updateProfessionalSchema,
} from './professionals.validation.js';

const professionalsRouter = Router();

professionalsRouter.use(authenticate);

professionalsRouter.get('/', professionalsController.getProfessionals);

professionalsRouter.post(
  '/',
  validateBody(createProfessionalSchema),
  professionalsController.createProfessional
);

professionalsRouter.put(
  '/:id',
  validateUuidParams('id'),
  validateBody(updateProfessionalSchema),
  professionalsController.updateProfessional
);

professionalsRouter.delete(
  '/:id',
  validateUuidParams('id'),
  professionalsController.deleteProfessional
);

export default professionalsRouter;
