import express from 'express';
import cors from 'cors';
import morgan from 'morgan';

import { env } from './config/env.js';

const app = express();

app.use(express.json());

app.use(
  cors({
    origin: env.frontendUrl,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(morgan(env.isProduction ? 'combined' : 'dev'));

app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Pet Health Tracker API is running',
    environment: env.nodeEnv,
  });
});

export default app;
