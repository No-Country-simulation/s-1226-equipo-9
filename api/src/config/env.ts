import 'dotenv/config';

const requiredVariables = [
  'DATABASE_URL',
  'PORT',
  'JWT_SECRET',
  'NODE_ENV',
  'FRONTEND_URL',
] as const;

const missingVariables = requiredVariables.filter(
  (variable) => !process.env[variable]?.trim()
);

if (missingVariables.length > 0) {
  throw new Error(
    `Missing required environment variables: ${missingVariables.join(', ')}`
  );
}

const port = Number(process.env.PORT);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid integer between 1 and 65535');
}

const nodeEnv = process.env.NODE_ENV;

if (!['development', 'production', 'test'].includes(nodeEnv!)) {
  throw new Error('NODE_ENV must be development, production or test');
}

export const env = {
  databaseUrl: process.env.DATABASE_URL!,
  port,
  jwtSecret: process.env.JWT_SECRET!,
  nodeEnv: nodeEnv as 'development' | 'production' | 'test',
  frontendUrl: process.env.FRONTEND_URL!,

  isDevelopment: nodeEnv === 'development',
  isProduction: nodeEnv === 'production',
  isTest: nodeEnv === 'test',
};
