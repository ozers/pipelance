import type { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';
import { createDb, type Database } from '@pipelance/db';
import { env } from '../config/env.js';

declare module 'fastify' {
  interface FastifyInstance {
    db: Database;
  }
}

async function dbPlugin(app: FastifyInstance) {
  const db = createDb(env.DATABASE_URL);
  app.decorate('db', db);
}

export const registerDb = fp(dbPlugin);
