import { Router } from 'express';
import petsRouter from '../modules/pets/pets.routes.js';

const apiRouter = Router();

apiRouter.use('/pets', petsRouter);

export default apiRouter;
