import { eq, and, desc } from 'drizzle-orm';
import { proposals } from '@pipelance/db';
import type { Database } from '@pipelance/db';
import crypto from 'crypto';

export async function listProposals(db: Database, userId: string, filters?: { status?: string; clientId?: string }) {
  const conditions = [eq(proposals.userId, userId)];
  if (filters?.status) {
    conditions.push(eq(proposals.status, filters.status));
  }
  if (filters?.clientId) {
    conditions.push(eq(proposals.clientId, filters.clientId));
  }
  return db.select().from(proposals).where(and(...conditions)).orderBy(desc(proposals.updatedAt));
}

export async function createProposal(db: Database, userId: string, data: Record<string, unknown>) {
  const [proposal] = await db.insert(proposals).values({
    userId,
    clientId: (data.clientId as string) ?? null,
    title: data.title as string,
    content: data.content as Record<string, unknown>,
    totalValue: data.totalValue != null ? String(data.totalValue) : null,
    currency: (data.currency as string) ?? 'USD',
    status: 'draft',
  }).returning();
  return proposal;
}

export async function getProposal(db: Database, userId: string, id: string) {
  const [proposal] = await db.select().from(proposals)
    .where(and(eq(proposals.id, id), eq(proposals.userId, userId)));
  if (!proposal) throw Object.assign(new Error('Proposal not found'), { statusCode: 404 });
  return proposal;
}

export async function updateProposal(db: Database, userId: string, id: string, data: Record<string, unknown>) {
  const updateData: Record<string, unknown> = { updatedAt: new Date() };
  const allowed = ['title', 'content', 'totalValue', 'currency', 'clientId'];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      updateData[key] = key === 'totalValue' ? String(data[key]) : data[key];
    }
  }

  const [proposal] = await db.update(proposals).set(updateData)
    .where(and(eq(proposals.id, id), eq(proposals.userId, userId)))
    .returning();
  if (!proposal) throw Object.assign(new Error('Proposal not found'), { statusCode: 404 });
  return proposal;
}

export async function deleteProposal(db: Database, userId: string, id: string) {
  // Only allow deleting draft proposals
  const [proposal] = await db.select().from(proposals)
    .where(and(eq(proposals.id, id), eq(proposals.userId, userId)));
  if (!proposal) throw Object.assign(new Error('Proposal not found'), { statusCode: 404 });
  if (proposal.status !== 'draft') throw Object.assign(new Error('Can only delete draft proposals'), { statusCode: 400 });

  await db.delete(proposals).where(eq(proposals.id, id));
}

export async function sendProposal(db: Database, userId: string, id: string) {
  const shareToken = crypto.randomBytes(32).toString('hex');
  const [proposal] = await db.update(proposals).set({
    status: 'sent',
    shareToken,
    sentAt: new Date(),
    updatedAt: new Date(),
  }).where(and(eq(proposals.id, id), eq(proposals.userId, userId)))
    .returning();
  if (!proposal) throw Object.assign(new Error('Proposal not found'), { statusCode: 404 });
  return proposal;
}

export async function getProposalByShareToken(db: Database, token: string) {
  const [proposal] = await db.select().from(proposals)
    .where(eq(proposals.shareToken, token));
  if (!proposal) throw Object.assign(new Error('Proposal not found'), { statusCode: 404 });

  // Mark as viewed if first view
  if (!proposal.viewedAt) {
    await db.update(proposals).set({ viewedAt: new Date(), status: 'viewed', updatedAt: new Date() })
      .where(eq(proposals.id, proposal.id));
  }

  return proposal;
}

export async function respondToProposal(db: Database, token: string, response: 'accepted' | 'declined') {
  const [proposal] = await db.select().from(proposals)
    .where(eq(proposals.shareToken, token));
  if (!proposal) throw Object.assign(new Error('Proposal not found'), { statusCode: 404 });
  if (proposal.respondedAt) throw Object.assign(new Error('Already responded'), { statusCode: 400 });

  const [updated] = await db.update(proposals).set({
    status: response,
    respondedAt: new Date(),
    updatedAt: new Date(),
  }).where(eq(proposals.id, proposal.id))
    .returning();
  return updated;
}
