import type { FastifyInstance } from 'fastify';
import { generateFollowUp, generateProposalContent } from '../services/ai.service.js';

function handleAIError(err: unknown): never {
  const error = err as { status?: number; statusCode?: number; message?: string };
  // Surface provider errors (rate limit, auth, balance) with useful messages
  if (error.status === 401 || error.message?.includes('API key')) {
    throw Object.assign(new Error('AI provider API key is invalid. Check your settings.'), { statusCode: 502 });
  }
  if (error.status === 400 && error.message?.includes('credit balance')) {
    throw Object.assign(new Error('AI provider has no credits. Please add billing to your AI provider account.'), { statusCode: 502 });
  }
  if (error.status === 429) {
    throw Object.assign(new Error('AI provider rate limit reached. Please try again in a moment.'), { statusCode: 429 });
  }
  // Re-throw if it already has a statusCode (our own errors like 404, 429 limits)
  if (error.statusCode) throw err;
  throw Object.assign(new Error('AI generation failed. Please try again.'), { statusCode: 500 });
}

export async function aiRoutes(app: FastifyInstance) {
  // POST /ai/followup — generate a follow-up message for a client
  app.post('/followup', async (request) => {
    const { clientId } = request.body as { clientId: string };
    if (!clientId) throw Object.assign(new Error('clientId is required'), { statusCode: 400 });

    try {
      const result = await generateFollowUp(app.db, request.userId, clientId);
      return {
        message: result.message,
        provider: result.response.provider,
        model: result.response.model,
        tokens: {
          prompt: result.response.promptTokens,
          output: result.response.outputTokens,
        },
      };
    } catch (err) {
      handleAIError(err);
    }
  });

  // POST /ai/proposal — generate proposal content
  app.post('/proposal', async (request) => {
    const body = request.body as { clientId: string; title: string; description: string };
    if (!body.clientId || !body.title || !body.description) {
      throw Object.assign(new Error('clientId, title, and description are required'), { statusCode: 400 });
    }

    try {
      const result = await generateProposalContent(app.db, request.userId, body);
      return {
        content: result.content,
        provider: result.response.provider,
        model: result.response.model,
        tokens: {
          prompt: result.response.promptTokens,
          output: result.response.outputTokens,
        },
      };
    } catch (err) {
      handleAIError(err);
    }
  });
}
