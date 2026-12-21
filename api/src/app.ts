import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { PrismaClient } from '@prisma/client';

const app = express();

app.use(cors());
app.use(helmet());
app.use(express.json());

// Define routes here

export default app;
