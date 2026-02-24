import type { FastifyInstance } from 'fastify';
import {
  listProposals,
  createProposal,
  getProposal,
  updateProposal,
  deleteProposal,
  sendProposal,
  getProposalByShareToken,
  respondToProposal,
} from '../services/proposal.service.js';

export async function proposalRoutes(app: FastifyInstance) {
  // GET /proposals
  app.get('/', async (request) => {
    const query = request.query as { status?: string; clientId?: string };
    return listProposals(app.db, request.userId, query);
  });

  // POST /proposals
  app.post('/', async (request, reply) => {
    const body = request.body as Record<string, unknown>;
    const proposal = await createProposal(app.db, request.userId, body);
    return reply.status(201).send(proposal);
  });

  // GET /proposals/share/:token (public — no auth)
  app.get('/share/:token', async (request) => {
    const { token } = request.params as { token: string };
    return getProposalByShareToken(app.db, token);
  });

  // POST /proposals/share/:token/respond (public — no auth)
  app.post('/share/:token/respond', async (request, reply) => {
    const { token } = request.params as { token: string };
    const { response } = request.body as { response: 'accepted' | 'declined' };
    const proposal = await respondToProposal(app.db, token, response);
    return reply.send(proposal);
  });

  // GET /proposals/:id
  app.get('/:id', async (request) => {
    const { id } = request.params as { id: string };
    return getProposal(app.db, request.userId, id);
  });

  // PATCH /proposals/:id
  app.patch('/:id', async (request) => {
    const { id } = request.params as { id: string };
    const body = request.body as Record<string, unknown>;
    return updateProposal(app.db, request.userId, id, body);
  });

  // DELETE /proposals/:id
  app.delete('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    await deleteProposal(app.db, request.userId, id);
    return reply.status(204).send();
  });

  // POST /proposals/:id/send
  app.post('/:id/send', async (request) => {
    const { id } = request.params as { id: string };
    return sendProposal(app.db, request.userId, id);
  });
}
