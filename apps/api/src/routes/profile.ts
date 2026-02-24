import type { FastifyInstance } from 'fastify';
import { getProfile, updateProfile, getProfileUsage } from '../services/profile.service.js';

export async function profileRoutes(app: FastifyInstance) {
  // GET /profile
  app.get('/', async (request) => {
    return getProfile(app.db, request.userId);
  });

  // PATCH /profile
  app.patch('/', async (request) => {
    const body = request.body as Record<string, unknown>;
    return updateProfile(app.db, request.userId, body);
  });

  // GET /profile/usage
  app.get('/usage', async (request) => {
    return getProfileUsage(app.db, request.userId);
  });
}
