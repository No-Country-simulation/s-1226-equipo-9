import express from 'express';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';

import { env } from './config/env.js';

import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';

import { securityHeaders, corsMiddleware } from './middlewares/security.js';

import { apiLimiter } from './middlewares/rateLimit.js';

import apiRouter from './routes/index.js';
import { openApiSpec } from './docs/openapi.js';

const app = express();

app.disable('x-powered-by');

app.set('trust proxy', env.trustProxy);

// Security
app.use(securityHeaders);
app.use(corsMiddleware);

// HTTP request logging without query strings
morgan.token('safe-url', (req) => {
  return req.url?.split('?')[0] ?? '';
});

app.use(morgan(':method :safe-url :status :response-time ms'));

// API protection
app.use('/api/v1', apiLimiter);

app.use(express.json({ limit: '100kb' }));

// Health check
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Pet Health Tracker API is running',
    environment: env.nodeEnv,
  });
});

// Swagger
app.get('/api-docs.json', (_req, res) => {
  res.status(200).json(openApiSpec);
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

// API routes
app.use('/api/v1', apiRouter);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
