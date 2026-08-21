import Fastify from 'fastify';
import { registerCors } from './plugins/cors.js';
import { registerDb } from './plugins/db.js';
import { registerAuth } from './plugins/auth.js';
import { registerErrorHandler } from './plugins/error-handler.js';
import { healthRoutes } from './routes/health.js';
import { authRoutes } from './routes/auth.js';
import { profileRoutes } from './routes/profile.js';
import { clientRoutes } from './routes/clients.js';
import { projectRoutes } from './routes/projects.js';
import { billingRoutes } from './routes/billing.js';
import { dashboardRoutes } from './routes/dashboard.js';
import { proposalRoutes } from './routes/proposals.js';
import { aiRoutes } from './routes/ai.js';

export async function buildApp() {
  const app = Fastify({ logger: true });

  // Plugins
  await registerCors(app);
  await registerDb(app);
  await registerAuth(app);
  registerErrorHandler(app);

  // Routes
  await app.register(healthRoutes);
  await app.register(authRoutes, { prefix: '/auth' });
  await app.register(profileRoutes, { prefix: '/profile' });
  await app.register(clientRoutes, { prefix: '/clients' });
  await app.register(projectRoutes, { prefix: '/projects' });
  await app.register(billingRoutes, { prefix: '/billing' });
  await app.register(dashboardRoutes, { prefix: '/dashboard' });
  await app.register(proposalRoutes, { prefix: '/proposals' });
  await app.register(aiRoutes, { prefix: '/ai' });

  return app;
}
