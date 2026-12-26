import express from 'express';
import { getCalendar } from '../controllers/calendarsController';

const calendarsRouter = express.Router();

calendarsRouter.get('/', getCalendar);

export default calendarsRouter;

