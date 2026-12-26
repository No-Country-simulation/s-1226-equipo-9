import dotenv from 'dotenv';

dotenv.config();

const env = process.env.NODE_ENV || 'development';

const validateEnv = () => {
  const requiredEnvVars = ['DATABASE_URL', 'PORT', 'JWT_SECRET'];
  requiredEnvVars.forEach((varName) => {
    if (!process.env[varName]) {
      throw new Error(`La variable de entorno ${varName} no está definida.`);
    }
  });
};

validateEnv();

export { env };


