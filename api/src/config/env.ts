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

const durationMatch = /^([1-9]\d*)(s|m|h|d)$/.exec(jwtExpiresIn);

const units: Record<string, number> = {
  s: 1,
  m: 60,
  h: 3600,
  d: 86400,
};

const durationInSeconds = durationMatch
  ? Number(durationMatch[1]) * units[durationMatch[2]]
  : 0;

if (
  !Number.isSafeInteger(durationInSeconds) ||
  durationInSeconds < 60 ||
  durationInSeconds > 86400
) {
  throw new Error('JWT_EXPIRES_IN must be between 1m and 1d');
}

const jwtSecret = process.env.JWT_SECRET!;

if (Buffer.byteLength(jwtSecret, 'utf8') < 32) {
  throw new Error('JWT_SECRET must contain at least 32 bytes');
}
const parseOrigin = (value: string): string => {
  const url = new URL(value.trim());

  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  ) {
    throw new Error('Invalid frontend or CORS origin');
  }

  return url.origin;
};

const frontendUrl = parseOrigin(process.env.FRONTEND_URL!);

const corsOrigins = [
  ...new Set([
    frontendUrl,
    ...(process.env.CORS_ORIGINS || '')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean)
      .map(parseOrigin),
  ]),
];

if (
  nodeEnv === 'production' &&
  corsOrigins.some((origin) => !origin.startsWith('https://'))
) {
  throw new Error('Production CORS origins must use HTTPS');
}

const readInteger = (
  name: string,
  fallback: number,
  minimum: number,
  maximum: number
): number => {
  const raw = process.env[name]?.trim();
  const value = raw ? Number(raw) : fallback;

  if (
    (raw && !/^\d+$/.test(raw)) ||
    !Number.isInteger(value) ||
    value < minimum ||
    value > maximum
  ) {
    throw new Error(`${name} contains an invalid value`);
  }

  return value;
};

const trustProxy = readInteger('TRUST_PROXY', 0, 0, 10);

const rateLimitApiMax = readInteger('RATE_LIMIT_API_MAX', 300, 1, 10000);

const rateLimitLoginMax = readInteger('RATE_LIMIT_LOGIN_MAX', 10, 1, 10000);

const rateLimitRegisterMax = readInteger(
  'RATE_LIMIT_REGISTER_MAX',
  5,
  1,
  10000
);

const rateLimitForgotMax = readInteger('RATE_LIMIT_FORGOT_MAX', 5, 1, 10000);

const rateLimitResetMax = readInteger('RATE_LIMIT_RESET_MAX', 5, 1, 10000);

export const env = {
  databaseUrl: process.env.DATABASE_URL!,
  port,
  jwtSecret,
  jwtExpiresIn,
  nodeEnv: nodeEnv as 'development' | 'production' | 'test',
  frontendUrl,
  corsOrigins,
  trustProxy,
  rateLimitApiMax,
  rateLimitLoginMax,
  rateLimitRegisterMax,
  rateLimitForgotMax,
  rateLimitResetMax,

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
