import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from '../config/env';
import { authMiddleware } from '../middlewares/authMiddleware';
import { petsRouter } from '../routes/petsRouter';

const app = express();
const port = parseInt(process.env.PORT!, 10);

app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/v1/auth', petsRouter);

app.use(authMiddleware);

app.use('/api/v1/pets', petsRouter);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
