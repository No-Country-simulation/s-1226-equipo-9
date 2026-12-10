import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL not set');
  process.exit(1);
}

const pool: Pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

export default pool;

export async function testConnection(): Promise<boolean> {
  try {
    await pool.query('SELECT 1');
    console.log('DB connected');
    return true;
  } catch (error) {
    console.error(`DB connection failed: ${error}`);
    return false;
  }
}

export async function closePool(): Promise<void> {
  await pool.end();
}