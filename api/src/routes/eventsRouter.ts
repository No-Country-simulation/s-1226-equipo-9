import express from 'express';
import { getEvents } from '../controllers/eventsController';

const eventsRouter = express.Router();

eventsRouter.get('/', getEvents);

export default eventsRouter;

