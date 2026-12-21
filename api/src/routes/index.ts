import { Router } from 'express';

import authRouter from './auth.routes.js';
import petsRouter from '../modules/pets/pets.routes.js';
import nutritionRoutes from '../modules/nutrition/nutrition.routes.js';

const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/pets/:petId/nutrition', nutritionRoutes);
apiRouter.use('/pets', petsRouter);                      

export default apiRouter;