import { PrismaNeon } from '@prisma/adapter-neon';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

import { env } from './env.js';

const NEON_HOSTNAME = 'neon.tech';

export const isNeonDatabaseUrl = (connectionString: string): boolean => {
  try {
    const hostname = new URL(connectionString).hostname.toLowerCase();

    return (
      hostname === NEON_HOSTNAME || hostname.endsWith(`.${NEON_HOSTNAME}`)
    );
  } catch {
    return false;
  }
};

const isNeon = isNeonDatabaseUrl(env.databaseUrl);

const adapter = isNeon
  ? new PrismaNeon({ connectionString: env.databaseUrl })
  : new PrismaPg({ connectionString: env.databaseUrl });

export const databaseProvider = isNeon ? 'neon' : 'postgres';

export const prisma = new PrismaClient({ adapter });

export const connectDatabase = async (): Promise<void> => {
  try {
    await prisma.$connect();
    console.log(`Database connected successfully (${databaseProvider})`);
  } catch (error) {
    console.error('Error connecting to the database:', error);
    throw error;
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  await prisma.$disconnect();
  console.log('Database disconnected');
};
