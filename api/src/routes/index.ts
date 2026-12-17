
import { Router } from 'express';

import authRouter from './auth.routes.js';
import petsRouter from '../modules/pets/pets.routes.js';

const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/pets', petsRouter);

export default apiRouter;
