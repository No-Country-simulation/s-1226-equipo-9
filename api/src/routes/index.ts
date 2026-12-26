import express from 'express';
import authRouter from './authRouter';
import petsRouter from './petsRouter';
import eventsRouter from './eventsRouter';
import calendarsRouter from './calendarsRouter';

const router = express.Router();

router.use('/auth', authRouter);
router.use('/pets', petsRouter);
router.use('/events', eventsRouter);
router.use('/calendars', calendarsRouter);

export default router;

