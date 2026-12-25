import express from 'express';
import { getPets, getPetById } from '../controllers/petsController';
import { authMiddleware } from '../middlewares/authMiddleware';

const petsRouter = express.Router();

petsRouter.get('/', authMiddleware, getPets);
petsRouter.get('/:id', authMiddleware, getPetById);

export default petsRouter;
