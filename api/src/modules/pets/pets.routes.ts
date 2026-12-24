import { Router } from 'express';
import * as petsController from './pets.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { validateBody } from '../../middlewares/validateBody.js';
import { createPetSchema, updatePetSchema } from './pets.validation.js';
import {
  uploadPetPhoto,
  validatePetPhoto,
} from '../../middlewares/uploadCloudinary.js';

const petsRouter = Router();

petsRouter.use(authenticate);

petsRouter.post('/', validateBody(createPetSchema), petsController.createPet);

petsRouter.get('/', petsController.getPets);

petsRouter.get('/:id', petsController.getPetById);

petsRouter.put('/:id', validateBody(updatePetSchema), petsController.updatePet);

petsRouter.delete('/:id', petsController.deletePet);

petsRouter.put(
  '/:id/photo',
  uploadPetPhoto,
  validatePetPhoto,
  petsController.uploadPetPhoto
);

petsRouter.delete('/:id/photo', petsController.deletePetPhoto);

export default petsRouter;
