import { env } from './config/env.js';
import { app, logger } from './app.js';

app.listen(env.PORT, () => {
  logger.info(`Observatory API running locally at http://localhost:${env.PORT}`);
});
