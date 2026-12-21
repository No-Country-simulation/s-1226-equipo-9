import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import app from './app';

const PORT = process.env.PORT || 3000;
const prisma = new PrismaClient();

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
