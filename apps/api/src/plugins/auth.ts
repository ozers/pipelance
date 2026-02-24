import type { FastifyInstance, FastifyRequest } from 'fastify';
import fp from 'fastify-plugin';
import { verifyToken } from '../lib/jwt.js';

declare module 'fastify' {
  interface FastifyRequest {
    userId: string;
  }
}

async function authPlugin(app: FastifyInstance) {
  app.decorateRequest('userId', '');

  app.addHook('onRequest', async (request: FastifyRequest, reply) => {
    // Skip auth for health, webhook, and auth routes
    if (
      request.url === '/health' ||
      request.url === '/billing/webhook' ||
      request.url.startsWith('/auth/') ||
      request.url.startsWith('/proposals/share/')
    ) {
      return;
    }

    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Missing authorization token' });
    }

    const token = authHeader.slice(7);

    try {
      request.userId = await verifyToken(token);
    } catch {
      return reply.status(401).send({ error: 'Invalid token' });
    }
  });
}

export const registerAuth = fp(authPlugin);
