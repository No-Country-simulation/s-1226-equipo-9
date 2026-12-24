import { Router } from 'express';

import * as petsController from './pets.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { validateBody } from '../../middlewares/validateBody.js';
import {
  uploadPetPhoto,
  validatePetPhoto,
} from '../../middlewares/uploadCloudinary.js';
import { validateUuidParams } from '../../middlewares/validateParams.js';
import { createPetSchema, updatePetSchema } from './pets.validation.js';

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
  '/:id/photo',
  validateUuidParams('id'),
  uploadPetPhoto,
  validatePetPhoto,
  petsController.uploadPetPhoto
);

petsRouter.delete(
  '/:id/photo',
  validateUuidParams('id'),
  petsController.deletePetPhoto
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
