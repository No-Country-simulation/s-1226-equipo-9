import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../lib/httpError';
import { generateEvents } from '../services/eventsService';

export const getCalendar = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      throw new HttpError(400, 'Start date and end date are required');
    }

    const events = await generateEvents();

    const filteredEvents = events.filter(event => {
      const eventDate = new Date(event.date);
      return eventDate >= new Date(String(startDate)) && eventDate <= new Date(String(endDate));
    });

    filteredEvents.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    res.status(200).json(filteredEvents);
  } catch (error) {
    next(error);
  }
};


