import express from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { petsController } from '../controllers/petsController';

const router = express.Router();

router.use(authMiddleware);

router.get('/', petsController.getPets);
router.post('/', petsController.createPet);
router.put('/:id', petsController.updatePet);
router.delete('/:id', petsController.deletePet);

export default router;
