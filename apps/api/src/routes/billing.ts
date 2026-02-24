import type { FastifyInstance } from 'fastify';
import { createCheckoutSession, createPortalSession, handleWebhook } from '../services/billing.service.js';

export async function billingRoutes(app: FastifyInstance) {
  // POST /billing/checkout
  app.post('/checkout', async (request) => {
    const { priceId } = request.body as { priceId: string };
    return createCheckoutSession(app.db, request.userId, priceId);
  });

  // GET /billing/portal
  app.get('/portal', async (request) => {
    return createPortalSession(app.db, request.userId);
  });

  // POST /billing/webhook
  app.post('/webhook', {
    config: { rawBody: true },
  }, async (request, reply) => {
    const signature = request.headers['stripe-signature'] as string;
    const body = (request as unknown as { rawBody: Buffer }).rawBody;
    await handleWebhook(app.db, body, signature);
    return reply.status(200).send({ received: true });
  });
}
