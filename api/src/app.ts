import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { env } from './config/env';
import { authMiddleware } from './middlewares/authMiddleware';
import petsRouter from './routes/petsRouter';
import eventsRouter from './routes/eventsRouter';
import calendarsRouter from './routes/calendarsRouter';

const app = express();

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => {
  res.status(200).send('Server is healthy');
});


app.use(authMiddleware);

app.use('/api/v1/pets', petsRouter);

app.use('/api/v1/calendars', calendarsRouter);

app.use('/api/v1/events', eventsRouter);

export default app;

