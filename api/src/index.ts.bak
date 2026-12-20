import 'dotenv/config';
import { loadEnv, validateVars } from './config/env';
import app from './app';

const PORT = process.env.PORT || 3000;

loadEnv();
validateVars();

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
