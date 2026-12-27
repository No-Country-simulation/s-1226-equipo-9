import { Router } from 'express';

import authRouter from '../modules/auth/auth.routes.js';
import petsRouter from '../modules/pets/pets.routes.js';
import nutritionRoutes from '../modules/nutrition/nutrition.routes.js';
import healthRecordsRoutes from '../modules/health-records/health-records.routes.js';
import professionalsRouter from '../modules/professionals/professionals.routes.js';

const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/pets/:petId/nutrition', nutritionRoutes);
apiRouter.use('/pets/:petId/health-records', healthRecordsRoutes);
apiRouter.use('/pets', petsRouter);
apiRouter.use('/professionals', professionalsRouter);

export default apiRouter;
