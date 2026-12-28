import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../lib/httpError';
import { generateEvents } from '../services/eventsService';

export const getEvents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const events = await generateEvents();

    res.status(200).json(events);
  } catch (error) {
    next(error);
  }
};


