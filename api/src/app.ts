import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import path from 'node:path';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import apiRouter from './routes/index.js';
import { openApiSpec } from './docs/openapi.js';

const app = express();

app.use(express.json());

const allowedOrigins = [
  env.frontendUrl.replace(/\/+$/, ''),
  'http://localhost:5173',
];

app.use(
  cors({
    origin: (origin, callback) => {
      const isAllowed =
        !origin ||
        allowedOrigins.includes(origin) ||
        /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin);

      callback(null, isAllowed);
    },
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

app.get('/api-docs.json', (_req, res) => {
  res.status(200).json(openApiSpec);
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

app.use('/api/v1', apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));
export default app;
