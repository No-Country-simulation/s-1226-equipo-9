import helmet from 'helmet';
import cors from 'cors';

import { env } from '../config/env.js';

export const securityHeaders = helmet({
  strictTransportSecurity: env.isProduction ? undefined : false,

  contentSecurityPolicy: {
    directives: {
      upgradeInsecureRequests: env.isProduction ? [] : null,
    },
  },
});

export const corsMiddleware = cors({
  origin: (origin, callback) => {
    const isAllowed = !origin || env.corsOrigins.includes(origin);

    callback(null, isAllowed);
  },

  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],

  allowedHeaders: ['Content-Type', 'Authorization'],

  exposedHeaders: ['RateLimit', 'RateLimit-Policy', 'Retry-After'],
});
