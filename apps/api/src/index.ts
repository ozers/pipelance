import { buildApp } from './app.js';
import { env } from './config/env.js';
import { startCounterResetJobs } from './jobs/counter-reset.js';

const start = async () => {
  const app = await buildApp();

  try {
    await app.listen({ port: env.PORT, host: '0.0.0.0' });
    console.log(`Server running on port ${env.PORT}`);
    startCounterResetJobs(app.db);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
