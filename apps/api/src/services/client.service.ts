import { eq, and, desc, count } from 'drizzle-orm';
import { clients, clientNotes, profiles } from '@pipelance/db';
import type { Database } from '@pipelance/db';
import { PLANS } from '@pipelance/shared';

export async function listClients(db: Database, userId: string, stage?: string) {
  const conditions = [eq(clients.userId, userId)];
  if (stage) {
    conditions.push(eq(clients.stage, stage));
  }
  return db.select().from(clients).where(and(...conditions)).orderBy(desc(clients.updatedAt));
}

export async function createClient(db: Database, userId: string, data: Record<string, unknown>) {
  // Check plan client limit
  const [profile] = await db.select({ plan: profiles.plan }).from(profiles).where(eq(profiles.id, userId));
  const planDef = PLANS[(profile?.plan ?? 'trial')];
  const maxClients = planDef?.limits.maxClients;
  if (maxClients !== null && maxClients !== undefined) {
    const [{ total }] = await db.select({ total: count() }).from(clients).where(eq(clients.userId, userId));
    if (total >= maxClients) {
      throw Object.assign(new Error(`Client limit reached (${maxClients}). Upgrade your plan for more.`), { statusCode: 403 });
    }
  }

  const [client] = await db.insert(clients).values({
    userId,
    name: data.name as string,
    email: (data.email as string) ?? null,
    company: (data.company as string) ?? null,
    phone: (data.phone as string) ?? null,
    industry: (data.industry as string) ?? null,
    stage: (data.stage as string) ?? 'lead',
    tone: (data.tone as string) ?? 'professional',
    tags: (data.tags as string[]) ?? [],
  }).returning();
  return client;
}

export async function getClient(db: Database, userId: string, id: string) {
  const [client] = await db.select().from(clients)
    .where(and(eq(clients.id, id), eq(clients.userId, userId)));
  if (!client) throw Object.assign(new Error('Client not found'), { statusCode: 404 });
  return client;
}

export async function updateClient(db: Database, userId: string, id: string, data: Record<string, unknown>) {
  const updateData: Record<string, unknown> = { updatedAt: new Date() };
  const allowed = ['name', 'email', 'company', 'phone', 'industry', 'tone', 'silenceThresholdDays', 'tags'];
  for (const key of allowed) {
    if (data[key] !== undefined) updateData[key] = data[key];
  }

  const [client] = await db.update(clients).set(updateData)
    .where(and(eq(clients.id, id), eq(clients.userId, userId)))
    .returning();
  if (!client) throw Object.assign(new Error('Client not found'), { statusCode: 404 });
  return client;
}

export async function deleteClient(db: Database, userId: string, id: string) {
  await db.delete(clients).where(and(eq(clients.id, id), eq(clients.userId, userId)));
}

export async function updateClientStage(db: Database, userId: string, id: string, stage: string) {
  const [client] = await db.update(clients).set({
    stage,
    stageChangedAt: new Date(),
    updatedAt: new Date(),
  }).where(and(eq(clients.id, id), eq(clients.userId, userId)))
    .returning();
  if (!client) throw Object.assign(new Error('Client not found'), { statusCode: 404 });
  return client;
}

export async function addClientNote(db: Database, userId: string, clientId: string, data: { content: string; type?: string }) {
  const [note] = await db.insert(clientNotes).values({
    clientId,
    userId,
    content: data.content,
    type: data.type ?? 'note',
  }).returning();

  // Increment notes count and update lastContactAt
  const [client] = await db.select({ notesCount: clients.notesCount }).from(clients)
    .where(and(eq(clients.id, clientId), eq(clients.userId, userId)));
  if (client) {
    await db.update(clients).set({
      notesCount: (client.notesCount ?? 0) + 1,
      lastContactAt: new Date(),
      updatedAt: new Date(),
    }).where(eq(clients.id, clientId));
  }

  return note;
}

export async function getClientNotes(db: Database, userId: string, clientId: string) {
  // Verify client belongs to user
  const [client] = await db.select({ id: clients.id }).from(clients)
    .where(and(eq(clients.id, clientId), eq(clients.userId, userId)));
  if (!client) throw Object.assign(new Error('Client not found'), { statusCode: 404 });

  return db.select().from(clientNotes)
    .where(eq(clientNotes.clientId, clientId))
    .orderBy(desc(clientNotes.createdAt));
}
