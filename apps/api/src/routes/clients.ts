import type { FastifyInstance } from 'fastify';
import {
  listClients,
  createClient,
  getClient,
  updateClient,
  deleteClient,
  updateClientStage,
  addClientNote,
  getClientNotes,
} from '../services/client.service.js';

export async function clientRoutes(app: FastifyInstance) {
  // GET /clients
  app.get('/', async (request) => {
    const query = request.query as { stage?: string };
    return listClients(app.db, request.userId, query.stage);
  });

  // POST /clients
  app.post('/', async (request, reply) => {
    const body = request.body as Record<string, unknown>;
    const client = await createClient(app.db, request.userId, body);
    return reply.status(201).send(client);
  });

  // GET /clients/:id
  app.get('/:id', async (request) => {
    const { id } = request.params as { id: string };
    return getClient(app.db, request.userId, id);
  });

  // PATCH /clients/:id
  app.patch('/:id', async (request) => {
    const { id } = request.params as { id: string };
    const body = request.body as Record<string, unknown>;
    return updateClient(app.db, request.userId, id, body);
  });

  // DELETE /clients/:id
  app.delete('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    await deleteClient(app.db, request.userId, id);
    return reply.status(204).send();
  });

  // PATCH /clients/:id/stage
  app.patch('/:id/stage', async (request) => {
    const { id } = request.params as { id: string };
    const { stage } = request.body as { stage: string };
    return updateClientStage(app.db, request.userId, id, stage);
  });

  // POST /clients/:id/notes
  app.post('/:id/notes', async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = request.body as { content: string; type?: string };
    const note = await addClientNote(app.db, request.userId, id, body);
    return reply.status(201).send(note);
  });

  // GET /clients/:id/notes
  app.get('/:id/notes', async (request) => {
    const { id } = request.params as { id: string };
    return getClientNotes(app.db, request.userId, id);
  });
}
