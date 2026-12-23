import { Router } from 'express';
import * as petsController from './pets.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { validateBody } from '../../middlewares/validateBody.js';
import { createPetSchema, updatePetSchema } from './pets.validation.js';
import { validateUuidParams } from '../../middlewares/validateParams.js';

const petsRouter = Router();

petsRouter.use(authenticate);

petsRouter.post('/', validateBody(createPetSchema), petsController.createPet);

petsRouter.get('/', petsController.getPets);

petsRouter.get(
  '/:id',
  validateUuidParams('id'),
  petsController.getPetById
);

petsRouter.put(
  '/:id',
  validateUuidParams('id'),
  validateBody(updatePetSchema),
  petsController.updatePet
);

petsRouter.delete(
  '/:id',
  validateUuidParams('id'),
  petsController.deletePet
);
export default petsRouter;
