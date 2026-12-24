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

const jwtExpiresIn = process.env.JWT_EXPIRES_IN?.trim() || '1d';

if (!/^\d+(?:ms|s|m|h|d|w|y)?$/.test(jwtExpiresIn)) {
  throw new Error(
    'JWT_EXPIRES_IN must be a valid timespan (e.g. 1d, 12h, 3600s)'
  );
}

export const env = {
  databaseUrl: process.env.DATABASE_URL!,
  port,
  jwtSecret: process.env.JWT_SECRET!,
  jwtExpiresIn,
  nodeEnv: nodeEnv as 'development' | 'production' | 'test',
  frontendUrl: process.env.FRONTEND_URL!,

  smtpUser: process.env.SMTP_USER,
  googleClientId: process.env.GOOGLE_CLIENT_ID,
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET,
  googleRefreshToken: process.env.GOOGLE_REFRESH_TOKEN,
  emailFrom: process.env.EMAIL_FROM,

  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME,
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY,
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET,

  isDevelopment: nodeEnv === 'development',
  isProduction: nodeEnv === 'production',
  isTest: nodeEnv === 'test',
};
