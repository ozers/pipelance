import type { FastifyInstance } from 'fastify';
import { register, login, getMe } from '../services/auth.service.js';
import { verifyToken } from '../lib/jwt.js';

export async function authRoutes(app: FastifyInstance) {
  // POST /auth/register
  app.post('/register', async (request, reply) => {
    const body = request.body as { email: string; password: string; fullName: string };

    if (!body.email || !body.password || !body.fullName) {
      return reply.status(400).send({ error: 'email, password, and fullName are required' });
    }
    if (body.password.length < 6) {
      return reply.status(400).send({ error: 'Password must be at least 6 characters' });
    }

    return register(app.db, body);
  });

  // POST /auth/login
  app.post('/login', async (request, reply) => {
    const body = request.body as { email: string; password: string };

    if (!body.email || !body.password) {
      return reply.status(400).send({ error: 'email and password are required' });
    }

    return login(app.db, body);
  });

  // GET /auth/me
  app.get('/me', async (request, reply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Missing authorization token' });
    }

    try {
      const userId = await verifyToken(authHeader.slice(7));
      return getMe(app.db, userId);
    } catch {
      return reply.status(401).send({ error: 'Invalid token' });
    }
  });
}
