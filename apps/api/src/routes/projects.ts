import type { FastifyInstance } from 'fastify';
import { eq, and, sum } from 'drizzle-orm';
import { projects, clients } from '@pipelance/db';

async function recalcClientRevenue(app: FastifyInstance, clientId: string | null) {
  if (!clientId) return;
  const [result] = await app.db
    .select({ total: sum(projects.value) })
    .from(projects)
    .where(and(eq(projects.clientId, clientId), eq(projects.status, 'completed')));
  await app.db.update(clients)
    .set({ totalRevenue: String(result?.total ?? 0), updatedAt: new Date() })
    .where(eq(clients.id, clientId));
}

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
    await recalcClientRevenue(app, project.clientId);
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
    await recalcClientRevenue(app, project.clientId);
    return project;
  });

  // DELETE /projects/:id
  app.delete('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    // Get project before deleting to know its clientId
    const [project] = await app.db.select({ clientId: projects.clientId })
      .from(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, request.userId)));
    await app.db.delete(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, request.userId)));
    if (project) await recalcClientRevenue(app, project.clientId);
    return reply.status(204).send();
  });
}
