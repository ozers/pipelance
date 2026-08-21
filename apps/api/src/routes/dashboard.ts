import type { FastifyInstance } from 'fastify';
import { eq, and, sql, count, sum } from 'drizzle-orm';
import { clients, projects, actionItems } from '@pipelance/db';
import { getSilentClients } from '../services/silence.service.js';

export async function dashboardRoutes(app: FastifyInstance) {
  app.get('/stats', async (request) => {
    const userId = request.userId;
    const db = app.db;

    const [clientStats, projectStats, actionStats] = await Promise.all([
      db
        .select({
          total: count(),
          totalRevenue: sum(clients.totalRevenue),
          pipelineCount: count(
            sql`CASE WHEN ${clients.stage} IN ('lead', 'contacted', 'proposal') THEN 1 END`
          ),
        })
        .from(clients)
        .where(eq(clients.userId, userId))
        .then((r) => r[0]),

      db
        .select({
          active: count(sql`CASE WHEN ${projects.status} = 'active' THEN 1 END`),
          totalValue: sum(
            sql`CASE WHEN ${projects.status} = 'active' THEN ${projects.value} ELSE 0 END`
          ),
        })
        .from(projects)
        .where(eq(projects.userId, userId))
        .then((r) => r[0]),

      db
        .select({ pending: count() })
        .from(actionItems)
        .where(and(eq(actionItems.userId, userId), eq(actionItems.status, 'pending')))
        .then((r) => r[0]),
    ]);

    return {
      totalRevenue: Number(clientStats?.totalRevenue ?? 0),
      activeProjects: Number(projectStats?.active ?? 0),
      activeProjectsValue: Number(projectStats?.totalValue ?? 0),
      totalClients: Number(clientStats?.total ?? 0),
      pipelineClients: Number(clientStats?.pipelineCount ?? 0),
      pendingActions: Number(actionStats?.pending ?? 0),
    };
  });

  app.get('/silent-clients', async (request) => {
    return getSilentClients(app.db, request.userId);
  });
}
