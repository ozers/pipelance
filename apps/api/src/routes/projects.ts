import type { FastifyInstance } from 'fastify';
import { eq, and } from 'drizzle-orm';
import { projects } from '@pipelance/db';

export async function projectRoutes(app: FastifyInstance) {
  // GET /projects
  app.get('/', async (request) => {
    const query = request.query as { clientId?: string };
    const conditions = [eq(projects.userId, request.userId)];
    if (query.clientId) {
      conditions.push(eq(projects.clientId, query.clientId));
    }
    return app.db.select().from(projects).where(and(...conditions));
  });

  // POST /projects
  app.post('/', async (request, reply) => {
    const body = request.body as Record<string, unknown>;
    const [project] = await app.db.insert(projects).values({
      userId: request.userId,
      clientId: body.clientId as string,
      title: body.title as string,
      description: (body.description as string) ?? null,
      status: (body.status as string) ?? 'active',
      value: body.value ? String(body.value) : null,
      currency: (body.currency as string) ?? 'USD',
      pricingType: (body.pricingType as string) ?? 'fixed',
      startDate: body.startDate ? new Date(body.startDate as string).toISOString().split('T')[0] : null,
      endDate: body.endDate ? new Date(body.endDate as string).toISOString().split('T')[0] : null,
    }).returning();
    return reply.status(201).send(project);
  });

  // GET /projects/:id
  app.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const [project] = await app.db.select().from(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, request.userId)));
    if (!project) return reply.status(404).send({ error: 'Project not found' });
    return project;
  });

  // PATCH /projects/:id
  app.patch('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = request.body as Record<string, unknown>;
    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (body.title) updateData.title = body.title;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.status) updateData.status = body.status;
    if (body.value !== undefined) updateData.value = body.value ? String(body.value) : null;
    if (body.pricingType) updateData.pricingType = body.pricingType;

    const [project] = await app.db.update(projects).set(updateData)
      .where(and(eq(projects.id, id), eq(projects.userId, request.userId)))
      .returning();
    if (!project) return reply.status(404).send({ error: 'Project not found' });
    return project;
  });

  // DELETE /projects/:id
  app.delete('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    await app.db.delete(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, request.userId)));
    return reply.status(204).send();
  });
}
