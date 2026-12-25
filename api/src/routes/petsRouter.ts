import express from 'express';
import { getPets, getPetById, updatePet, deletePet } from '../controllers/petsController';
import { authMiddleware } from '../middlewares/authMiddleware';

const petsRouter = express.Router();

petsRouter.get('/', authMiddleware, getPets);
petsRouter.get('/:id', authMiddleware, getPetById);
petsRouter.put('/:id', authMiddleware, updatePet);
petsRouter.delete('/:id', authMiddleware, deletePet);

export default petsRouter;
