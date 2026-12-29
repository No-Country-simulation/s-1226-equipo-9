import { config } from 'dotenv';

config();

export const env = {
  PORT: process.env.PORT || '3000',
  DATABASE_URL: process.env.DATABASE_URL || 'sqlite:./dev.db',
  JWT_SECRET: process.env.JWT_SECRET || 'default-secret',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
};

